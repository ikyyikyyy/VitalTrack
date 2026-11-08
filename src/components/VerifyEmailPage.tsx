import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity as ActivityIcon,
  MailCheck,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  Clock,
  Server,
  HelpCircle,
} from 'lucide-react';
import { UserProfile } from '../types/index.ts';
import { markUserEmailVerified, saveClientOTPRecord } from '../utils/storage.ts';

interface VerifyEmailPageProps {
  user: UserProfile;
  purpose?: 'registration' | 'email_change';
  targetEmail?: string;
  onBack: () => void;
  onVerificationSuccess: (verifiedUser: UserProfile, message: string) => void;
}

export const VerifyEmailPage: React.FC<VerifyEmailPageProps> = ({
  user,
  purpose = 'registration',
  targetEmail,
  onBack,
  onVerificationSuccess,
}) => {
  const emailToVerify = (targetEmail || user.pendingEmail || user.email || '').trim().toLowerCase();

  const [otpInput, setOtpInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [smtpConfigured, setSmtpConfigured] = useState<boolean | null>(null);
  const [sentViaSmtp, setSentViaSmtp] = useState<boolean>(false);
  const [showSmtpGuide, setShowSmtpGuide] = useState<boolean>(false);

  const [expiresAtMs, setExpiresAtMs] = useState<number>(Date.now() + 5 * 60 * 1000);
  const [expiryRemainingSec, setExpiryRemainingSec] = useState<number>(300);
  const [cooldownSec, setCooldownSec] = useState<number>(60);
  const [remainingAttempts, setRemainingAttempts] = useState<number>(5);

  const sendOtpRequest = useCallback(async () => {
    setIsSending(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/email/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          email: emailToVerify,
          fullName: user.fullName,
          purpose,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        if (data.waitSeconds) {
          setCooldownSec(data.waitSeconds);
        }
        setErrorMsg(data.error || 'Gagal mengirim permintaan kode OTP.');
        return;
      }

      setSmtpConfigured(Boolean(data.smtpConfigured));
      setSentViaSmtp(Boolean(data.sentViaSmtp));
      setStatusNotice(data.message || null);
      setRemainingAttempts(5);
      setCooldownSec(data.cooldownSeconds || 60);

      if (data.otpRecord) {
        setExpiresAtMs(data.otpRecord.expiresAt);
        saveClientOTPRecord(data.otpRecord);
      }
    } catch {
      setErrorMsg('Gagal menghubungi server verifikasi OTP. Pastikan server berjalan.');
    } finally {
      setIsSending(false);
    }
  }, [user.id, user.fullName, emailToVerify, purpose]);

  // Trigger initial OTP generation on mount
  useEffect(() => {
    sendOtpRequest();
  }, [sendOtpRequest]);

  // Countdown timers for 5-minute OTP expiry and 60-second resend cooldown
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const secLeft = Math.max(0, Math.floor((expiresAtMs - now) / 1000));
      setExpiryRemainingSec(secLeft);
      setCooldownSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAtMs]);

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanCode = otpInput.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleanCode)) {
      setErrorMsg('Masukkan 6 digit angka kode OTP.');
      return;
    }

    setIsVerifying(true);
    try {
      const response = await fetch('/api/email/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          email: emailToVerify,
          code: cleanCode,
          purpose,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        if (typeof data.remainingAttempts === 'number') {
          setRemainingAttempts(data.remainingAttempts);
        }
        setErrorMsg(data.error || 'Verifikasi kode OTP gagal.');
        return;
      }

      const updatedUser = markUserEmailVerified(user.id, emailToVerify);
      if (updatedUser) {
        onVerificationSuccess(
          updatedUser,
          purpose === 'email_change'
            ? `Alamat email baru (${emailToVerify}) berhasil diverifikasi!`
            : `Email ${emailToVerify} berhasil diverifikasi! Akun Anda kini aktif, silakan login.`
        );
      }
    } catch {
      setErrorMsg('Terjadi kesalahan jaringan saat memverifikasi kode OTP.');
    } finally {
      setIsVerifying(false);
    }
  };

  const formatCountdown = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#F8FAFC] flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar */}
      <div className="max-w-lg w-full mx-auto flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-[#94A3B8] hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121922] border border-[#232E3C]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali</span>
        </button>

        <div className="flex items-center gap-2">
          <ActivityIcon className="w-5 h-5 text-[#22C55E]" />
          <span className="font-bold text-white text-sm">
            Vital<span className="text-[#22C55E]">Track</span>
          </span>
        </div>
      </div>

      {/* Main OTP Verification Card */}
      <div className="max-w-lg w-full mx-auto my-6 bg-[#18212B] border border-[#232E3C] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#121922] border border-[#232E3C] flex items-center justify-center text-[#22C55E] mx-auto mb-3">
            <MailCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Verifikasi Email (OTP 6 Digit)
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
            Masukkan 6 digit kode verifikasi untuk mengaktifkan email{' '}
            <strong className="text-white">{emailToVerify}</strong>
          </p>
        </div>

        {/* Honest SMTP Delivery Banner */}
        {smtpConfigured !== null && (
          <div
            className={`p-3.5 rounded-xl border text-xs space-y-2 ${
              sentViaSmtp
                ? 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <Server className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">
                <div className="font-bold">
                  {sentViaSmtp
                    ? 'Status SMTP: Aktif — Email Terkirim'
                    : 'Status SMTP: Belum Dikonfigurasi pada .env'}
                </div>
                <p className="text-[11px] opacity-90 mt-0.5">{statusNotice}</p>
              </div>
            </div>

            {!sentViaSmtp && (
              <div className="pt-1 border-t border-amber-500/20 flex items-center justify-between">
                <span className="text-[11px] text-amber-300/90">
                  Butuh panduan konfigurasi Gmail SMTP atau Mode Pengujian README?
                </span>
                <button
                  type="button"
                  onClick={() => setShowSmtpGuide(!showSmtpGuide)}
                  className="text-[11px] font-bold text-[#38BDF8] hover:underline flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showSmtpGuide ? 'Tutup Panduan' : 'Lihat Panduan'}</span>
                </button>
              </div>
            )}

            {showSmtpGuide && !sentViaSmtp && (
              <div className="p-3 rounded-lg bg-[#0B0F14] border border-[#232E3C] text-[11px] text-[#94A3B8] space-y-1.5 mt-2">
                <p className="text-white font-semibold">1. Konfigurasi SMTP Nyata (.env):</p>
                <p>
                  Isi variabel <code className="text-[#22C55E]">EMAIL_HOST=smtp.gmail.com</code>,{' '}
                  <code className="text-[#22C55E]">EMAIL_PORT=587</code>,{' '}
                  <code className="text-[#22C55E]">EMAIL_HOST_USER</code>, dan{' '}
                  <code className="text-[#22C55E]">EMAIL_HOST_PASSWORD</code> (16 digit Google App Password).
                </p>
                <p className="text-white font-semibold pt-1">
                  2. Mode Pengujian Lokal (Sesuai Dokumentasi README.md):
                </p>
                <p>
                  Saat SMTP belum aktif, kode OTP disimpan dalam bentuk hash di database dan pesan email dicatat di server pada file{' '}
                  <code className="text-[#38BDF8]">logs/dev_mailbox.log</code> (atau gunakan kode pengujian lokal README{' '}
                  <code className="text-[#38BDF8]">123456</code> yang hanya aktif ketika SMTP belum dikonfigurasi).
                </p>
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* OTP Expiry & Remaining Attempts Bar */}
        <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#121922] border border-[#232E3C] text-xs">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#38BDF8]" />
            <div>
              <div className="text-[10px] text-[#94A3B8]">Masa Berlaku Kode</div>
              <div
                className={`font-mono font-bold ${
                  expiryRemainingSec > 0 ? 'text-white' : 'text-red-400'
                }`}
              >
                {expiryRemainingSec > 0 ? formatCountdown(expiryRemainingSec) : 'Kedaluwarsa'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
            <div>
              <div className="text-[10px] text-[#94A3B8]">Batas Percobaan</div>
              <div className="font-bold text-white">{remainingAttempts} / 5 Tersisa</div>
            </div>
          </div>
        </div>

        {/* OTP Input Form */}
        <form onSubmit={handleVerifySubmit} className="space-y-4">
          <div>
            <label
              htmlFor="otp-code-input"
              className="text-xs font-semibold text-[#F8FAFC] block mb-2 text-center"
            >
              Masukkan 6 Digit Kode Verifikasi OTP
            </label>
            <input
              id="otp-code-input"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
              placeholder="••••••"
              className="w-full bg-[#121922] border border-[#232E3C] focus:border-[#22C55E] text-center text-2xl font-mono font-extrabold tracking-[0.5em] text-[#22C55E] rounded-xl py-3.5 px-4 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isVerifying || otpInput.length !== 6 || remainingAttempts <= 0}
            className="w-full py-3 rounded-xl text-xs sm:text-sm font-extrabold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] disabled:opacity-50 transition-all shadow-lg shadow-[#22C55E]/20 flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isVerifying ? 'Memverifikasi...' : 'Verifikasi Kode OTP'}</span>
          </button>
        </form>

        {/* Resend OTP with 60s Cooldown */}
        <div className="pt-3 border-t border-[#232E3C] flex items-center justify-between text-xs">
          <span className="text-[#94A3B8]">Belum menerima atau kode kedaluwarsa?</span>
          <button
            type="button"
            disabled={cooldownSec > 0 || isSending}
            onClick={sendOtpRequest}
            className="px-3.5 py-2 rounded-xl font-bold bg-[#121922] border border-[#232E3C] text-[#38BDF8] hover:border-[#38BDF8] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSending ? 'animate-spin' : ''}`} />
            <span>
              {cooldownSec > 0
                ? `Kirim Ulang (${cooldownSec}d)`
                : 'Kirim Ulang Kode OTP'}
            </span>
          </button>
        </div>
      </div>

      <div className="text-center text-[11px] text-[#94A3B8] pb-2 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" />
        <span>Kode OTP Disimpan Terenkripsi (Salted Hash) • Single-Use • Kedaluwarsa 5 Menit</span>
      </div>
    </div>
  );
};
