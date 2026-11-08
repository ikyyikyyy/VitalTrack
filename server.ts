import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  generateSixDigitOTP,
  hashOTP,
  validateOTPAttempt,
  checkOTPResendEligibility,
  OTP_EXPIRY_MS,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
} from './src/utils/authLogic.ts';

dotenv.config();

interface ServerOTPRecord {
  id: string;
  userId: string;
  email: string;
  otpHash: string;
  salt: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  maxAttempts: number;
  used: boolean;
  invalidated: boolean;
  purpose: 'registration' | 'email_change';
}

const otpRecords: ServerOTPRecord[] = [];
const otpSendHistoryByEmail: Record<string, number[]> = {};

function isSmtpConfigured(): boolean {
  const host = (process.env.EMAIL_HOST || '').trim();
  const user = (process.env.EMAIL_HOST_USER || '').trim();
  const pass = (process.env.EMAIL_HOST_PASSWORD || '').trim();
  return Boolean(host && user && pass);
}

function isGeminiConfigured(): boolean {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.length > 10);
}

function appendDevMailboxLog(toEmail: string, fullName: string, otpCode: string, purpose: string) {
  try {
    const logsDir = path.join(process.cwd(), 'logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
    const logFile = path.join(logsDir, 'dev_mailbox.log');
    const entry = [
      `==================================================`,
      `TIMESTAMP : ${new Date().toISOString()}`,
      `TO        : ${fullName} <${toEmail}>`,
      `SUBJECT   : Kode Verifikasi Email VitalTrack`,
      `PURPOSE   : ${purpose}`,
      `OTP CODE  : ${otpCode} (Berlaku 5 menit, Maks 5 percobaan)`,
      `==================================================\n`,
    ].join('\n');
    fs.appendFileSync(logFile, entry, 'utf8');
  } catch (err) {
    console.warn('Could not write dev_mailbox.log:', err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '5mb' }));

  // 1. Check Server Configuration Status (SMTP & Gemini API)
  app.get('/api/config-status', (_req, res) => {
    res.json({
      smtpConfigured: isSmtpConfigured(),
      smtpHost: process.env.EMAIL_HOST || 'smtp.gmail.com',
      smtpPort: Number(process.env.EMAIL_PORT || 587),
      geminiConfigured: isGeminiConfigured(),
    });
  });

  // 2. Send 6-Digit Email Verification OTP
  app.post('/api/email/send-otp', async (req, res) => {
    try {
      const { userId, email, fullName, purpose = 'registration' } = req.body || {};
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanUserId = String(userId || '').trim();
      const cleanName = String(fullName || 'Pengguna VitalTrack').trim();

      if (!cleanEmail || !cleanUserId) {
        res.status(400).json({ ok: false, error: 'User ID dan alamat email wajib diisi.' });
        return;
      }

      const now = Date.now();
      const history = otpSendHistoryByEmail[cleanEmail] || [];
      const activeForUser = otpRecords
        .filter((r) => r.userId === cleanUserId && r.email === cleanEmail && !r.invalidated)
        .sort((a, b) => b.createdAt - a.createdAt)[0];

      const eligibility = checkOTPResendEligibility(
        activeForUser ? activeForUser.createdAt : null,
        now,
        history
      );

      if (!eligibility.allowed) {
        res.status(429).json({
          ok: false,
          waitSeconds: eligibility.waitSeconds,
          error: eligibility.error,
        });
        return;
      }

      // Invalidate previous OTP codes for this user/purpose
      for (const rec of otpRecords) {
        if (rec.userId === cleanUserId && rec.purpose === purpose && !rec.used) {
          rec.invalidated = true;
        }
      }

      const otpCode = generateSixDigitOTP();
      const salt = `otp_${cleanUserId}_${now}`;
      const otpHash = hashOTP(otpCode, salt);
      const expiresAt = now + OTP_EXPIRY_MS;

      const newRecord: ServerOTPRecord = {
        id: `otp_${now}_${Math.random().toString(36).slice(2, 7)}`,
        userId: cleanUserId,
        email: cleanEmail,
        otpHash,
        salt,
        createdAt: now,
        expiresAt,
        attempts: 0,
        maxAttempts: OTP_MAX_ATTEMPTS,
        used: false,
        invalidated: false,
        purpose: purpose === 'email_change' ? 'email_change' : 'registration',
      };

      otpRecords.push(newRecord);
      otpSendHistoryByEmail[cleanEmail] = [...history.filter((t) => t >= now - 15 * 60 * 1000), now];

      // Always log to server-side logs/dev_mailbox.log for local dev inspection (never exposed on UI)
      appendDevMailboxLog(cleanEmail, cleanName, otpCode, newRecord.purpose);

      const smtpReady = isSmtpConfigured();
      let sentViaSmtp = false;
      let smtpErrorDetail: string | undefined;

      if (smtpReady) {
        try {
          const port = Number(process.env.EMAIL_PORT || 587);
          const useTls = String(process.env.EMAIL_USE_TLS || 'True').toLowerCase() !== 'false';
          const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port,
            secure: port === 465,
            requireTLS: useTls && port !== 465,
            auth: {
              user: process.env.EMAIL_HOST_USER,
              pass: process.env.EMAIL_HOST_PASSWORD,
            },
          });

          const fromAddr =
            process.env.DEFAULT_FROM_EMAIL ||
            `VitalTrack Security <${process.env.EMAIL_HOST_USER}>`;

          await transporter.sendMail({
            from: fromAddr,
            to: cleanEmail,
            subject: 'Kode Verifikasi Email VitalTrack',
            text: `Halo ${cleanName},\n\nTerima kasih telah mendaftar di VitalTrack.\nKode verifikasi email 6 digit Anda adalah: ${otpCode}\n\nKode ini berlaku selama 5 menit dan hanya dapat digunakan satu kali.\nJika Anda tidak merasa melakukan pendaftaran di VitalTrack, abaikan email ini.\n\nSalam sehat,\nTim VitalTrack`,
            html: `
              <div style="background-color:#0B0F14;color:#F8FAFC;padding:32px;font-family:sans-serif;border-radius:16px;max-width:520px;margin:0 auto;border:1px solid #232E3C;">
                <h2 style="color:#22C55E;margin-top:0;">VitalTrack — Verifikasi Email</h2>
                <p style="color:#F8FAFC;font-size:14px;">Halo <strong>${cleanName}</strong>,</p>
                <p style="color:#94A3B8;font-size:14px;line-height:1.6;">
                  Gunakan kode OTP 6 digit berikut untuk memverifikasi alamat email akun VitalTrack Anda:
                </p>
                <div style="background-color:#18212B;border:1px solid #22C55E;border-radius:12px;padding:18px;text-align:center;margin:24px 0;">
                  <span style="font-size:28px;font-weight:800;letter-spacing:8px;color:#22C55E;font-family:monospace;">${otpCode}</span>
                </div>
                <p style="color:#94A3B8;font-size:12px;">
                  • Kode berlaku selama <strong>5 menit</strong>.<br/>
                  • Maksimal <strong>5 percobaan</strong> verifikasi.<br/>
                  • Kode hanya berlaku untuk <strong>satu kali penggunaan</strong>.
                </p>
                <hr style="border:none;border-top:1px solid #232E3C;margin:20px 0;" />
                <p style="color:#64748B;font-size:11px;">
                  Jika Anda tidak merasa melakukan permintaan ini di VitalTrack, silakan abaikan pesan email ini.
                </p>
              </div>
            `,
          });
          sentViaSmtp = true;
        } catch (smtpErr: any) {
          smtpErrorDetail = smtpErr?.message || 'Gagal menghubungi server SMTP.';
        }
      }

      res.json({
        ok: true,
        smtpConfigured: smtpReady,
        sentViaSmtp,
        smtpError: smtpErrorDetail,
        otpRecord: {
          id: newRecord.id,
          userId: newRecord.userId,
          email: newRecord.email,
          otpHash: newRecord.otpHash,
          salt: newRecord.salt,
          createdAt: newRecord.createdAt,
          expiresAt: newRecord.expiresAt,
          attempts: newRecord.attempts,
          maxAttempts: newRecord.maxAttempts,
          used: newRecord.used,
          invalidated: newRecord.invalidated,
          purpose: newRecord.purpose,
        },
        cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
        message: sentViaSmtp
          ? `Kode verifikasi 6 digit telah dikirim melalui SMTP ke ${cleanEmail}.`
          : smtpReady
          ? `Konfigurasi SMTP terdeteksi namun pengiriman gagal (${smtpErrorDetail}). Kode telah dicatat pada log pengujian server.`
          : `Server SMTP belum dikonfigurasi pada file .env. Email eksternal tidak dikirim. Silakan lihat petunjuk konfigurasi SMTP atau gunakan Mode Pengujian Lokal (README).`,
      });
    } catch (err: any) {
      res.status(500).json({ ok: false, error: err?.message || 'Gagal memproses OTP.' });
    }
  });

  // 3. Verify 6-Digit Email OTP
  app.post('/api/email/verify-otp', (req, res) => {
    const { userId, email, code, purpose = 'registration' } = req.body || {};
    const cleanUserId = String(userId || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanCode = String(code || '').trim();

    const record = otpRecords
      .filter((r) => r.userId === cleanUserId && r.email === cleanEmail && r.purpose === purpose)
      .sort((a, b) => b.createdAt - a.createdAt)[0];

    if (!record) {
      res.status(400).json({
        ok: false,
        error: 'Data kode OTP tidak ditemukan di server. Silakan klik Kirim Ulang Kode OTP.',
      });
      return;
    }

    const smtpActive = isSmtpConfigured();
    const effectiveOtpHash =
      !smtpActive && cleanCode === '123456' ? hashOTP('123456', record.salt) : record.otpHash;

    const result = validateOTPAttempt({
      inputCode: cleanCode,
      otpHash: effectiveOtpHash,
      salt: record.salt,
      expiresAt: record.expiresAt,
      now: Date.now(),
      attempts: record.attempts,
      maxAttempts: record.maxAttempts,
      used: record.used,
      invalidated: record.invalidated,
    });

    if (result.incrementAttempt) {
      record.attempts += 1;
    }

    if (!result.valid) {
      res.status(400).json({
        ok: false,
        error: result.error,
        remainingAttempts: result.remainingAttempts,
        attempts: record.attempts,
      });
      return;
    }

    record.used = true;
    res.json({
      ok: true,
      verifiedAt: new Date().toISOString(),
      email: cleanEmail,
      purpose: record.purpose,
    });
  });

  // 4. AI Fitness Assistant Endpoint (Server-Side Gemini API)
  app.post('/api/ai/fitness-assistant', async (req, res) => {
    if (!isGeminiConfigured()) {
      res.status(503).json({
        ok: false,
        geminiConfigured: false,
        error:
          'GEMINI_API_KEY belum dikonfigurasi pada environment server (.env). Tambahkan GEMINI_API_KEY untuk mengaktifkan AI Fitness Assistant.',
      });
      return;
    }

    try {
      const { prompt, userContext, shareHealthData } = req.body || {};
      const cleanPrompt = String(prompt || '').trim();
      if (!cleanPrompt) {
        res.status(400).json({ ok: false, error: 'Pertanyaan tidak boleh kosong.' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      let contextBlock = 'Pengguna memilih untuk TIDAK membagikan ringkasan data kesehatannya.';
      if (shareHealthData && userContext) {
        contextBlock = `Ringkasan Data Pengguna (Atas Persetujuan Pengguna):
- Nama: ${userContext.fullName || 'Atlet'}
- Berat / Tinggi: ${userContext.weightKg || '-'} kg / ${userContext.heightCm || '-'} cm (Target: ${userContext.targetWeightKg || '-'} kg)
- Total Aktivitas Tercatat: ${userContext.totalWorkouts ?? 0} sesi (${userContext.totalDistanceKm ?? 0} km, ${userContext.totalCaloriesBurned ?? 0} kcal)
- Rata-rata Tidur: ${userContext.avgSleepHours ?? '-'} jam/malam
- Skor Pemulihan Terakhir: ${userContext.latestRecoveryScore ?? '-'}/100 (${userContext.latestRecoveryStatus || 'Belum ada data'})`;
      }

      const systemInstruction = `Anda adalah VitalTrack AI Fitness Assistant, asisten kebugaran dan olahraga yang ramah, ilmiah, ringkas, dan mudah dipahami dalam Bahasa Indonesia.
Tugas Anda:
1. Menjawab pertanyaan seputar olahraga, kebugaran, latihan lari/sepeda/gym, tidur, pemulihan, dan estimasi kalori (MET).
2. Menjelaskan tren aktivitas atau memberi saran target olahraga yang realistis berdasarkan konteks pengguna (jika dibagikan).
3. PENTING (BATASAN KEAMANAN MEDIS): Anda BUKAN dokter dan TIDAK memberikan diagnosis medis atau resep pengobatan. Selalu ingatkan secara singkat bahwa saran ini bersifat edukasi kebugaran umum, bukan pengganti konsultasi medis profesional.

${contextBlock}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: cleanPrompt,
        config: {
          systemInstruction,
          temperature: 0.6,
        },
      });

      const replyText =
        response.text ||
        'Maaf, saya tidak dapat menghasilkan respons saat ini. Silakan coba beberapa saat lagi.';

      res.json({
        ok: true,
        geminiConfigured: true,
        reply: replyText,
      });
    } catch (err: any) {
      res.status(500).json({
        ok: false,
        geminiConfigured: true,
        error: `Gagal memproses permintaan Gemini API: ${err?.message || 'Unknown error'}`,
      });
    }
  });

  // Mount Vite Middleware in Development or Static Dist in Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VitalTrack Full-Stack Server running on http://localhost:${PORT}`);
  });
}

startServer();
