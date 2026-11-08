import React, { useState } from 'react';
import {
  Activity as ActivityIcon,
  UserPlus,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { evaluatePasswordStrength, isValidEmail, isValidUsername } from '../utils/authLogic.ts';
import { registerAccount } from '../utils/storage.ts';
import { UserProfile } from '../types/index.ts';

interface RegisterPageProps {
  onBackToWelcome: () => void;
  onGoToLogin: (prefillUsername?: string, registeredMessage?: string) => void;
  onRequireEmailVerification: (user: UserProfile) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onBackToWelcome,
  onGoToLogin,
  onRequireEmailVerification,
}) => {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [weightKg, setWeightKg] = useState<number>(65);
  const [heightCm, setHeightCm] = useState<number>(170);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMessage('Nama lengkap wajib diisi (minimal 2 karakter).');
      return;
    }
    if (!isValidUsername(username)) {
      setErrorMessage(
        'Username harus terdiri dari 3–30 karakter (huruf, angka, titik, garis bawah, atau strip tanpa spasi).'
      );
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMessage('Format alamat email tidak valid (contoh: nama@domain.com).');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password minimal harus terdiri dari 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Password dan konfirmasi password tidak cocok.');
      return;
    }
    if (!agreedTerms) {
      setErrorMessage('Anda harus menyetujui Syarat Penggunaan & Kebijakan Privasi VitalTrack.');
      return;
    }

    const result = registerAccount({
      fullName,
      username,
      email,
      password,
      confirmPassword,
      weightKg: Number(weightKg) || 65,
      heightCm: Number(heightCm) || 170,
    });

    if (!result.ok || !result.user) {
      setErrorMessage(result.error || 'Terjadi kesalahan saat mendaftarkan akun.');
      return;
    }

    onRequireEmailVerification(result.user);
  };

  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#F8FAFC] flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar */}
      <div className="max-w-xl w-full mx-auto flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBackToWelcome}
          className="text-xs text-[#94A3B8] hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121922] border border-[#232E3C]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Beranda</span>
        </button>

        <div className="flex items-center gap-2">
          <ActivityIcon className="w-5 h-5 text-[#22C55E]" />
          <span className="font-bold text-white text-sm">
            Vital<span className="text-[#22C55E]">Track</span>
          </span>
        </div>
      </div>

      {/* Registration Card */}
      <div className="max-w-xl w-full mx-auto my-6 bg-[#18212B] border border-[#232E3C] rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#121922] border border-[#232E3C] flex items-center justify-center text-[#22C55E] mx-auto mb-3">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Buat Akun VitalTrack Baru
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Daftarkan profil Anda untuk mulai memantau kebugaran dan kesehatan secara personal.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Nama Lengkap */}
          <div>
            <label htmlFor="reg-fullname" className="text-xs font-semibold text-[#F8FAFC] block mb-1.5">
              Nama Lengkap <span className="text-red-400">*</span>
            </label>
            <input
              id="reg-fullname"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Iky Pratama"
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
            />
          </div>

          {/* Username & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="reg-username" className="text-xs font-semibold text-[#F8FAFC] block mb-1.5">
                Username <span className="text-red-400">*</span>
              </label>
              <input
                id="reg-username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Contoh: ikypratama"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="text-xs font-semibold text-[#F8FAFC] block mb-1.5">
                Alamat Email <span className="text-red-400">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="iky@email.com"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>
          </div>

          {/* Berat & Tinggi Badan Awal */}
          <div className="grid grid-cols-2 gap-3.5 p-3 rounded-xl bg-[#121922]/70 border border-[#232E3C]">
            <div>
              <label htmlFor="reg-weight" className="text-[11px] font-medium text-[#94A3B8] block mb-1">
                Berat Badan Saat Ini (kg)
              </label>
              <input
                id="reg-weight"
                type="number"
                step="0.1"
                min="25"
                max="250"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full bg-[#0B0F14] border border-[#232E3C] text-white text-xs rounded-lg px-3 py-2 focus:border-[#22C55E] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="reg-height" className="text-[11px] font-medium text-[#94A3B8] block mb-1">
                Tinggi Badan (cm)
              </label>
              <input
                id="reg-height"
                type="number"
                step="0.5"
                min="100"
                max="250"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full bg-[#0B0F14] border border-[#232E3C] text-white text-xs rounded-lg px-3 py-2 focus:border-[#22C55E] focus:outline-none"
              />
            </div>
          </div>

          {/* Password & Konfirmasi Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="reg-password" className="text-xs font-semibold text-[#F8FAFC] block mb-1.5">
                Password <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl pl-3.5 pr-9 py-2.5 focus:border-[#22C55E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-2.5 top-2.5 text-[#94A3B8] hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-confirm-password" className="text-xs font-semibold text-[#F8FAFC] block mb-1.5">
                Konfirmasi Password <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="reg-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password"
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl pl-3.5 pr-9 py-2.5 focus:border-[#22C55E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'}
                  className="absolute right-2.5 top-2.5 text-[#94A3B8] hover:text-white"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Indikator Kekuatan Password */}
          <div className="p-3 rounded-xl bg-[#121922] border border-[#232E3C] space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#94A3B8]">Kekuatan Password:</span>
              <span className="font-bold" style={{ color: strength.color }}>
                {password ? strength.label : 'Belum diisi'}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 h-1.5">
              {[1, 2, 3, 4].map((lvl) => (
                <div
                  key={lvl}
                  className="rounded-full transition-all duration-300"
                  style={{
                    backgroundColor:
                      password && strength.score >= lvl ? strength.color : '#232E3C',
                  }}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1 pt-1 text-[10px] text-[#94A3B8]">
              <span className={strength.checks.minLength ? 'text-[#22C55E]' : ''}>
                • Min. 8 karakter disarankan
              </span>
              <span className={strength.checks.hasUpperAndLower ? 'text-[#22C55E]' : ''}>
                • Huruf besar & kecil
              </span>
              <span className={strength.checks.hasNumber ? 'text-[#22C55E]' : ''}>
                • Mengandung angka
              </span>
              <span className={ password && password === confirmPassword ? 'text-[#22C55E]' : '' }>
                • Konfirmasi cocok
              </span>
            </div>
          </div>

          {/* Checkbox Syarat Penggunaan */}
          <label className="flex items-start gap-2.5 cursor-pointer pt-1">
            <input
              id="reg-terms"
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              className="mt-0.5 rounded accent-[#22C55E]"
            />
            <span className="text-xs text-[#94A3B8] leading-relaxed">
              Saya menyetujui <strong className="text-white">Syarat Penggunaan</strong> &{' '}
              <strong className="text-white">Kebijakan Privasi VitalTrack</strong>, serta memahami bahwa data kesehatan disimpan secara terisolasi pada akun saya.
            </span>
          </label>

          <button
            type="submit"
            className="w-full py-3 rounded-xl text-xs sm:text-sm font-extrabold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] transition-all shadow-lg shadow-[#22C55E]/20"
          >
            Daftar Akun Sekarang
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#232E3C] text-center text-xs text-[#94A3B8]">
          Sudah memiliki akun VitalTrack?{' '}
          <button
            type="button"
            onClick={() => onGoToLogin()}
            className="text-[#22C55E] font-bold hover:underline ml-1"
          >
            Login di sini
          </button>
        </div>
      </div>

      <div className="text-center text-[11px] text-[#94A3B8] pb-2 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" />
        <span>Password Dienkripsi dengan Salted Hashing (PBKDF2-VT)</span>
      </div>
    </div>
  );
};
