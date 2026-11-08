/**
 * VitalTrack Authentication, Validation, Security & OTP Verification Logic
 * Pure deterministic functions for password hashing, password strength,
 * 6-digit OTP hashing, expiry/attempt/cooldown validation, and greeting formatting.
 */

export interface PasswordStrength {
  score: number; // 0 to 4
  label: 'Sangat Lemah' | 'Lemah' | 'Sedang' | 'Kuat' | 'Sangat Kuat';
  color: string;
  checks: {
    minLength: boolean;
    hasUpperAndLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

export const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const OTP_RATE_LIMIT_MAX_15_MIN = 5;

/**
 * Deterministic salted hash function (PBKDF2-inspired multi-round SHA-like mixer)
 * Works synchronously in both Node.js unit tests and browser environments.
 */
export function hashPassword(password: string, salt: string = 'vitaltrack_salt_2026'): string {
  const input = `${salt}::${password}::vitaltrack_pepper`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;

  for (let round = 0; round < 1000; round++) {
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i) + round;
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  }

  const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `pbkdf2_vt$1000$${salt}$${hex1}${hex2}`;
}

export function verifyPassword(password: string, storedHash: string, salt: string = 'vitaltrack_salt_2026'): boolean {
  if (!password || !storedHash) return false;
  return hashPassword(password, salt) === storedHash;
}

/**
 * Generate a random 6-digit numeric OTP code (100000 - 999999)
 */
export function generateSixDigitOTP(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return String(num);
}

/**
 * Hash a 6-digit OTP code so plaintext OTP is never stored in DB
 */
export function hashOTP(code: string, salt: string): string {
  return hashPassword(`OTP:${code.trim()}`, `otp_salt_${salt}`);
}

export function verifyOTPHash(code: string, storedHash: string, salt: string): boolean {
  if (!code || !storedHash) return false;
  return hashOTP(code.trim(), salt) === storedHash;
}

export interface OTPValidationInput {
  inputCode: string;
  otpHash: string;
  salt: string;
  expiresAt: number;
  now: number;
  attempts: number;
  maxAttempts?: number;
  used: boolean;
  invalidated: boolean;
}

export interface OTPValidationResult {
  valid: boolean;
  error?: string;
  incrementAttempt: boolean;
  remainingAttempts: number;
}

/**
 * Pure validation of a 6-digit OTP verification attempt
 */
export function validateOTPAttempt(params: OTPValidationInput): OTPValidationResult {
  const maxAttempts = params.maxAttempts ?? OTP_MAX_ATTEMPTS;
  const cleanCode = (params.inputCode || '').trim();

  if (params.used) {
    return {
      valid: false,
      incrementAttempt: false,
      remainingAttempts: 0,
      error: 'Kode OTP ini sudah pernah digunakan (single-use). Silakan minta kode baru.',
    };
  }

  if (params.invalidated) {
    return {
      valid: false,
      incrementAttempt: false,
      remainingAttempts: 0,
      error: 'Kode OTP lama sudah tidak berlaku karena kode baru telah dikirim.',
    };
  }

  if (params.attempts >= maxAttempts) {
    return {
      valid: false,
      incrementAttempt: false,
      remainingAttempts: 0,
      error: `Batas maksimal ${maxAttempts} percobaan telah habis. Silakan klik Kirim Ulang Kode OTP.`,
    };
  }

  if (params.now > params.expiresAt) {
    return {
      valid: false,
      incrementAttempt: false,
      remainingAttempts: Math.max(0, maxAttempts - params.attempts),
      error: 'Kode OTP telah kedaluwarsa (berlaku 5 menit). Silakan kirim ulang kode baru.',
    };
  }

  if (!/^\d{6}$/.test(cleanCode)) {
    return {
      valid: false,
      incrementAttempt: false,
      remainingAttempts: Math.max(0, maxAttempts - params.attempts),
      error: 'Format tidak valid. Masukkan 6 digit angka kode OTP.',
    };
  }

  const isMatch = verifyOTPHash(cleanCode, params.otpHash, params.salt);
  if (!isMatch) {
    const nextAttempts = params.attempts + 1;
    const remaining = Math.max(0, maxAttempts - nextAttempts);
    return {
      valid: false,
      incrementAttempt: true,
      remainingAttempts: remaining,
      error:
        remaining > 0
          ? `Kode OTP salah. Sisa percobaan Anda: ${remaining} kali.`
          : `Kode OTP salah. Batas maksimal ${maxAttempts} percobaan habis, silakan kirim ulang kode baru.`,
    };
  }

  return {
    valid: true,
    incrementAttempt: false,
    remainingAttempts: Math.max(0, maxAttempts - params.attempts),
  };
}

/**
 * Check cooldown (60s) and rate-limiting (max 5 OTP requests within 15 minutes)
 */
export function checkOTPResendEligibility(
  lastCreatedAtMs: number | null,
  nowMs: number,
  recentRequestTimestampsMs: number[] = []
): { allowed: boolean; waitSeconds: number; error?: string } {
  // Rate limit: max 5 requests in last 15 minutes
  const windowStart = nowMs - 15 * 60 * 1000;
  const recentCount = recentRequestTimestampsMs.filter((t) => t >= windowStart).length;
  if (recentCount >= OTP_RATE_LIMIT_MAX_15_MIN) {
    return {
      allowed: false,
      waitSeconds: 60,
      error: 'Terlalu banyak permintaan pengiriman OTP (batas rate-limit 5 kali per 15 menit). Harap tunggu beberapa saat.',
    };
  }

  if (lastCreatedAtMs !== null) {
    const elapsedSeconds = Math.floor((nowMs - lastCreatedAtMs) / 1000);
    if (elapsedSeconds < OTP_RESEND_COOLDOWN_SECONDS) {
      const wait = OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds;
      return {
        allowed: false,
        waitSeconds: wait,
        error: `Harap tunggu ${wait} detik sebelum mengirim ulang kode OTP.`,
      };
    }
  }

  return { allowed: true, waitSeconds: 0 };
}

/**
 * Evaluate password strength
 */
export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    minLength: password.length >= 8,
    hasUpperAndLower: /[a-z]/.test(password) && /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  let score = 0;
  if (password.length >= 6) score += 1;
  if (checks.minLength) score += 1;
  if (checks.hasUpperAndLower && checks.hasNumber) score += 1;
  if (checks.hasSpecial && checks.minLength) score += 1;

  const map: Record<number, { label: PasswordStrength['label']; color: string }> = {
    0: { label: 'Sangat Lemah', color: '#EF4444' },
    1: { label: 'Lemah', color: '#F97316' },
    2: { label: 'Sedang', color: '#F59E0B' },
    3: { label: 'Kuat', color: '#38BDF8' },
    4: { label: 'Sangat Kuat', color: '#22C55E' },
  };

  return {
    score,
    label: map[score].label,
    color: map[score].color,
    checks,
  };
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return re.test(email.trim());
}

/**
 * Validate username format (3-30 chars, alphanumeric, underscore, dot, hyphen)
 */
export function isValidUsername(username: string): boolean {
  const re = /^[a-zA-Z0-9_.-]{3,30}$/;
  return re.test(username.trim());
}

/**
 * Extract first name for friendly personalized greeting
 * Example: "Iky Pratama" -> "Iky"
 */
export function getFirstName(fullName: string, fallbackUsername: string = ''): string {
  const trimmed = (fullName || '').trim();
  if (!trimmed) return fallbackUsername || 'Atlet';
  return trimmed.split(/\s+/)[0];
}
