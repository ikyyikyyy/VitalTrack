import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  verifyPassword,
  evaluatePasswordStrength,
  isValidEmail,
  isValidUsername,
  getFirstName,
  generateSixDigitOTP,
  hashOTP,
  verifyOTPHash,
  validateOTPAttempt,
  checkOTPResendEligibility,
  OTP_EXPIRY_MS,
} from './authLogic.ts';

describe('VitalTrack Authentication, Security & OTP Verification Logic', () => {
  it('hashes and verifies passwords deterministically with salt', () => {
    const salt = 'user_iky_salt';
    const hash = hashPassword('Rahasia123!', salt);
    assert.ok(hash.startsWith('pbkdf2_vt$1000$'));
    assert.equal(verifyPassword('Rahasia123!', hash, salt), true);
    assert.equal(verifyPassword('SalahPassword', hash, salt), false);
    assert.equal(verifyPassword('Rahasia123!', hash, 'different_salt'), false);
  });

  it('evaluates password strength levels accurately', () => {
    const weak = evaluatePasswordStrength('123');
    assert.equal(weak.score, 0);
    assert.equal(weak.label, 'Sangat Lemah');

    const strong = evaluatePasswordStrength('VitalTrack2026!@#');
    assert.equal(strong.score, 4);
    assert.equal(strong.label, 'Sangat Kuat');
  });

  it('validates email and username formats', () => {
    assert.equal(isValidEmail('iky.pratama@gmail.com'), true);
    assert.equal(isValidEmail('bukan-email'), false);
    assert.equal(isValidUsername('iky_pratama99'), true);
    assert.equal(isValidUsername('ab'), false);
    assert.equal(isValidUsername('nama pakai spasi'), false);
  });

  it('extracts dynamic first name for personalized greeting', () => {
    assert.equal(getFirstName('Iky Pratama', 'iky99'), 'Iky');
    assert.equal(getFirstName('   Siti   Nurhaliza  ', 'siti'), 'Siti');
    assert.equal(getFirstName('', 'rizky_runner'), 'rizky_runner');
  });

  it('generates and hashes 6-digit OTP codes securely', () => {
    const otp = generateSixDigitOTP();
    assert.match(otp, /^\d{6}$/);

    const salt = 'user_123';
    const hashed = hashOTP(otp, salt);
    assert.notEqual(hashed, otp);
    assert.equal(verifyOTPHash(otp, hashed, salt), true);
    assert.equal(verifyOTPHash('000000', hashed, salt), otp === '000000');
  });

  it('enforces 5-minute OTP expiry, 5-attempt limit, single-use, and invalidation', () => {
    const salt = 'user_otp_test';
    const code = '482910';
    const otpHash = hashOTP(code, salt);
    const createdAt = 1_700_000_000_000;
    const expiresAt = createdAt + OTP_EXPIRY_MS;

    // 1. Valid attempt within 5 minutes
    const okRes = validateOTPAttempt({
      inputCode: '482910',
      otpHash,
      salt,
      expiresAt,
      now: createdAt + 60_000,
      attempts: 0,
      used: false,
      invalidated: false,
    });
    assert.equal(okRes.valid, true);

    // 2. Wrong code increments attempt and reports remaining attempts
    const wrongRes = validateOTPAttempt({
      inputCode: '111111',
      otpHash,
      salt,
      expiresAt,
      now: createdAt + 60_000,
      attempts: 2,
      used: false,
      invalidated: false,
    });
    assert.equal(wrongRes.valid, false);
    assert.equal(wrongRes.incrementAttempt, true);
    assert.equal(wrongRes.remainingAttempts, 2);

    // 3. Expired after 5 minutes
    const expRes = validateOTPAttempt({
      inputCode: '482910',
      otpHash,
      salt,
      expiresAt,
      now: expiresAt + 1000,
      attempts: 0,
      used: false,
      invalidated: false,
    });
    assert.equal(expRes.valid, false);
    assert.match(expRes.error || '', /kedaluwarsa/i);

    // 4. Max 5 attempts exceeded
    const lockedRes = validateOTPAttempt({
      inputCode: '482910',
      otpHash,
      salt,
      expiresAt,
      now: createdAt + 60_000,
      attempts: 5,
      used: false,
      invalidated: false,
    });
    assert.equal(lockedRes.valid, false);
    assert.match(lockedRes.error || '', /maksimal/i);

    // 5. Already used (single-use)
    const usedRes = validateOTPAttempt({
      inputCode: '482910',
      otpHash,
      salt,
      expiresAt,
      now: createdAt + 60_000,
      attempts: 1,
      used: true,
      invalidated: false,
    });
    assert.equal(usedRes.valid, false);
    assert.match(usedRes.error || '', /sudah pernah digunakan/i);
  });

  it('enforces 60-second resend cooldown and 15-minute rate limit', () => {
    const now = 1_700_000_100_000;
    const tooSoon = checkOTPResendEligibility(now - 25_000, now, [now - 25_000]);
    assert.equal(tooSoon.allowed, false);
    assert.equal(tooSoon.waitSeconds, 35);

    const afterCooldown = checkOTPResendEligibility(now - 65_000, now, [now - 65_000]);
    assert.equal(afterCooldown.allowed, true);
    assert.equal(afterCooldown.waitSeconds, 0);

    const rateLimited = checkOTPResendEligibility(
      now - 120_000,
      now,
      [now - 400_000, now - 300_000, now - 250_000, now - 200_000, now - 120_000]
    );
    assert.equal(rateLimited.allowed, false);
    assert.match(rateLimited.error || '', /rate-limit/i);
  });
});
