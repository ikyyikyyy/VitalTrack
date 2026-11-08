import React, { useState, useEffect } from 'react';
import {
  Activity as ActivityIcon,
  LogIn,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { loginAccount, resetForgottenPassword } from '../utils/storage.ts';
import { UserProfile } from '../types/index.ts';

interface LoginPageProps {
  initialIdentifier?: string;
  successNotice?: string | null;
  onBackToWelcome: () => void;
  onGoToRegister: () => void;
  onLoginSuccess: (user: UserProfile) => void;
  onRequireEmailVerification?: (user: UserProfile) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  initialIdentifier = '',
  successNotice = null,
  onBackToWelcome,
  onGoToRegister,
  onLoginSuccess,
  onRequireEmailVerification,
}) => {
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(successNotice);

  // Forgot password modal state
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [fpUsername, setFpUsername] = useState('');
  const [fpEmail, setFpEmail] = useState('');
  const [fpNewPassword, setFpNewPassword] = useState('');
  const [fpError, setFpError] = useState<string | null>(null);

  useEffect(() => {
    if (initialIdentifier) setIdentifier(initialIdentifier);
  }, [initialIdentifier]);

  useEffect(() => {
    if (successNotice) setNoticeMsg(successNotice);
  }, [successNotice]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const res = loginAccount(identifier, password, rememberMe);
    if (!res.ok) {
      if (res.requiresEmailVerification && res.unverifiedUser && onRequireEmailVerification) {
        onRequireEmailVerification(res.unverifiedUser);
        return;
      }
      setErrorMsg(res.error || 'Login gagal. Periksa kembali kredensial Anda.');
      return;
    }

    if (res.user) {
      onLoginSuccess(res.user);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFpError(null);
    const res = resetForgottenPassword(fpUsername, fpEmail, fpNewPassword);
    if (!res.ok) {
      setFpError(res.error || 'Gagal mengatur ulang password.');
      return;
    }
    setIsForgotOpen(false);
    setIdentifier(fpUsername);
    setNoticeMsg('Password berhasil diatur ulang! Silakan login dengan password baru Anda.');
    setFpUsername('');
    setFpEmail('');
    setFpNewPassword('');
  };

  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#F8FAFC] flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between pt-2">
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

      {/* Login Card */}
      <div className="max-w-md w-full mx-auto my-8 bg-[#18212B] border border-[#232E3C] rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#121922] border border-[#232E3C] flex items-center justify-center text-[#22C55E] mx-auto mb-3">
            <LogIn className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Login ke VitalTrack
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Masuk menggunakan username atau alamat email akun Anda.
          </p>
        </div>

        {noticeMsg && (
          <div
            role="status"
            className="mb-4 p-3.5 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/40 text-xs text-[#22C55E] flex items-start gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{noticeMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-identifier" className="text-xs font-semibold text-[#F8FAFC] block mb-1.5">
              Email atau Username
            </label>
            <input
              id="login-identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Masukkan username atau email"
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold text-[#F8FAFC]">
                Password
              </label>
              <button
                type="button"
                onClick={() => setIsForgotOpen(true)}
                className="text-[11px] text-[#38BDF8] hover:underline"
              >
                Lupa Password?
              </button>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password Anda"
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

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-[#94A3B8]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded accent-[#22C55E]"
              />
              <span>Remember me (Ingat sesi saya)</span>
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl text-xs sm:text-sm font-extrabold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] transition-all shadow-lg shadow-[#22C55E]/20"
          >
            Login
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#232E3C] text-center text-xs text-[#94A3B8]">
          Belum memiliki akun VitalTrack?{' '}
          <button
            type="button"
            onClick={onGoToRegister}
            className="text-[#22C55E] font-bold hover:underline ml-1"
          >
            Daftar Akun Baru
          </button>
        </div>
      </div>

      <div className="text-center text-[11px] text-[#94A3B8] pb-2 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" />
        <span>Sesi Autentikasi Terlindungi & Data Pribadi Terisolasi</span>
      </div>

      {/* Forgot Password Modal */}
      {isForgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-[#18212B] border border-[#232E3C] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#232E3C] pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#38BDF8]" />
                <h3 className="text-base font-bold text-white">Reset Password Akun</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsForgotOpen(false)}
                className="text-[#94A3B8] hover:text-white text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <p className="text-xs text-[#94A3B8]">
              Verifikasi kombinasi username dan email yang terdaftar untuk mengatur password baru.
            </p>

            {fpError && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
                {fpError}
              </div>
            )}

            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Username Terdaftar</label>
                <input
                  type="text"
                  required
                  value={fpUsername}
                  onChange={(e) => setFpUsername(e.target.value)}
                  placeholder="Username Anda"
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Email Terdaftar</label>
                <input
                  type="email"
                  required
                  value={fpEmail}
                  onChange={(e) => setFpEmail(e.target.value)}
                  placeholder="email@domain.com"
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Password Baru</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={fpNewPassword}
                  onChange={(e) => setFpNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsForgotOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#94A3B8] hover:text-white bg-[#121922]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#38BDF8] text-[#0B0F14]"
                >
                  Simpan Password Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
