import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Camera,
  Save,
  KeyRound,
  Target,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Trash2,
} from 'lucide-react';
import { UserProfile, DailyGoal } from '../types/index.ts';
import { evaluatePasswordStrength } from '../utils/authLogic.ts';

interface ProfileViewProps {
  currentUser: UserProfile;
  goal: DailyGoal;
  onUpdateProfile: (updates: {
    fullName: string;
    username: string;
    email: string;
    gender: 'male' | 'female' | 'other';
    heightCm: number;
    currentWeightKg: number;
    targetWeightKg: number;
    bio?: string;
    avatarUrl?: string;
  }) => {
    ok: boolean;
    error?: string;
    emailChangePendingVerification?: boolean;
    pendingEmail?: string;
  };
  onUpdateGoal: (goal: DailyGoal) => void;
  onChangePassword: (currentPassword: string, newPassword: string) => { ok: boolean; error?: string };
  onLogout: () => void;
  onRequestEmailChangeVerification?: (pendingEmail: string) => void;
  onOpenWindowsSetup?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  goal,
  onUpdateProfile,
  onUpdateGoal,
  onChangePassword,
  onLogout,
  onRequestEmailChangeVerification,
  onOpenWindowsSetup,
}) => {
  // Profile fields
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [username, setUsername] = useState(currentUser.username);
  const [email, setEmail] = useState(currentUser.email);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>(currentUser.gender);
  const [heightCm, setHeightCm] = useState(currentUser.heightCm);
  const [currentWeightKg, setCurrentWeightKg] = useState(currentUser.currentWeightKg);
  const [targetWeightKg, setTargetWeightKg] = useState(currentUser.targetWeightKg);
  const [bio, setBio] = useState(currentUser.bio || '');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(currentUser.avatarUrl);

  // Daily Goal fields
  const [dailySteps, setDailySteps] = useState(goal.dailySteps);
  const [dailyCalories, setDailyCalories] = useState(goal.dailyCalories);
  const [dailyWorkoutMinutes, setDailyWorkoutMinutes] = useState(goal.dailyWorkoutMinutes);
  const [dailyWaterMl, setDailyWaterMl] = useState(goal.dailyWaterMl);

  // Password Change fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

  // Feedback banners
  const [profileAlert, setProfileAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [passwordAlert, setPasswordAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setFullName(currentUser.fullName);
    setUsername(currentUser.username);
    setEmail(currentUser.email);
    setGender(currentUser.gender);
    setHeightCm(currentUser.heightCm);
    setCurrentWeightKg(currentUser.currentWeightKg);
    setTargetWeightKg(currentUser.targetWeightKg);
    setBio(currentUser.bio || '');
    setAvatarUrl(currentUser.avatarUrl);
  }, [currentUser]);

  useEffect(() => {
    setDailySteps(goal.dailySteps);
    setDailyCalories(goal.dailyCalories);
    setDailyWorkoutMinutes(goal.dailyWorkoutMinutes);
    setDailyWaterMl(goal.dailyWaterMl);
  }, [goal]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileAlert({ type: 'error', text: 'File yang diunggah harus berupa gambar (JPG, PNG, atau WEBP).' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setProfileAlert({ type: 'error', text: 'Ukuran foto profil maksimal 2 MB.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfileAndGoals = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileAlert(null);

    const res = onUpdateProfile({
      fullName,
      username,
      email,
      gender,
      heightCm: Number(heightCm),
      currentWeightKg: Number(currentWeightKg),
      targetWeightKg: Number(targetWeightKg),
      bio,
      avatarUrl: avatarUrl || '',
    });

    if (!res.ok) {
      setProfileAlert({ type: 'error', text: res.error || 'Gagal menyimpan perubahan profil.' });
      return;
    }

    onUpdateGoal({
      userId: currentUser.id,
      dailySteps: Number(dailySteps),
      dailyCalories: Number(dailyCalories),
      dailyWorkoutMinutes: Number(dailyWorkoutMinutes),
      dailyWaterMl: Number(dailyWaterMl),
      dailySleepHours: goal.dailySleepHours || 8,
    });

    if (res.emailChangePendingVerification && res.pendingEmail && onRequestEmailChangeVerification) {
      onRequestEmailChangeVerification(res.pendingEmail);
      return;
    }

    setProfileAlert({
      type: 'success',
      text: 'Profil pengguna dan target harian berhasil disimpan secara permanen!',
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordAlert(null);

    if (!currentPassword || !newPassword) {
      setPasswordAlert({ type: 'error', text: 'Harap isi password saat ini dan password baru.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordAlert({ type: 'error', text: 'Password baru minimal harus terdiri dari 6 karakter.' });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordAlert({ type: 'error', text: 'Konfirmasi password baru tidak cocok.' });
      return;
    }

    const res = onChangePassword(currentPassword, newPassword);
    if (!res.ok) {
      setPasswordAlert({ type: 'error', text: res.error || 'Gagal mengubah password.' });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setPasswordAlert({ type: 'success', text: 'Password akun Anda berhasil diperbarui!' });
  };

  const pwStrength = evaluatePasswordStrength(newPassword);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <User className="w-6 h-6 text-[#22C55E]" />
            <span>Pengaturan Profil & Akun</span>
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Kelola identitas akun, foto profil, berat & tinggi badan, target harian, serta keamanan password Anda.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25 transition-all flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout dari Akun</span>
        </button>
      </div>

      {profileAlert && (
        <div
          role="alert"
          className={`p-4 rounded-2xl border text-xs flex items-center gap-2.5 ${
            profileAlert.type === 'success'
              ? 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]'
              : 'bg-red-500/15 border-red-500/40 text-red-300'
          }`}
        >
          {profileAlert.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{profileAlert.text}</span>
        </div>
      )}

      {/* Main Profile & Goals Form */}
      <form onSubmit={handleSaveProfileAndGoals} className="space-y-6">
        {/* Card 1: Identitas & Foto Profil */}
        <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C] space-y-5">
          <h2 className="text-base font-bold text-white border-b border-[#232E3C] pb-3">
            1. Identitas & Foto Profil
          </h2>

          {/* Avatar Upload Row */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-[#121922] border-2 border-[#22C55E] flex items-center justify-center overflow-hidden shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-extrabold text-[#22C55E]">
                  {(fullName || username || 'U').charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-sm font-bold text-white">{fullName || username}</div>
              <div className="text-xs text-[#94A3B8]">@{username} • {email}</div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#121922] text-[#38BDF8] border border-[#232E3C] hover:border-[#38BDF8] flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Unggah Foto Profil</span>
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#121922] text-red-400 border border-[#232E3C] hover:border-red-400 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Foto</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label htmlFor="prof-fullname" className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Nama Lengkap
              </label>
              <input
                id="prof-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-username" className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Username Unik
              </label>
              <input
                id="prof-username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Alamat Email
              </label>
              <input
                id="prof-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-bio" className="text-xs font-medium text-[#94A3B8] block mb-1.5">
              Bio / Catatan Kebugaran
            </label>
            <textarea
              id="prof-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ceritakan target olahraga dan gaya hidup sehat Anda..."
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2 focus:border-[#22C55E] focus:outline-none"
            />
          </div>
        </div>

        {/* Card 2: Metrik Fisik & Target Harian */}
        <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C] space-y-5">
          <h2 className="text-base font-bold text-white border-b border-[#232E3C] pb-3 flex items-center gap-2">
            <Target className="w-4 h-4 text-[#38BDF8]" />
            <span>2. Parameter Fisik & Target Harian</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label htmlFor="prof-gender" className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Jenis Kelamin
              </label>
              <select
                id="prof-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none"
              >
                <option value="male">Laki-laki</option>
                <option value="female">Perempuan</option>
                <option value="other">Lainnya</option>
              </select>
            </div>

            <div>
              <label htmlFor="prof-weight" className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Berat Badan (kg)
              </label>
              <input
                id="prof-weight"
                type="number"
                step="0.1"
                required
                value={currentWeightKg}
                onChange={(e) => setCurrentWeightKg(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-height" className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Tinggi Badan (cm)
              </label>
              <input
                id="prof-height"
                type="number"
                step="0.5"
                required
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-target-weight" className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Target Berat Badan (kg)
              </label>
              <input
                id="prof-target-weight"
                type="number"
                step="0.1"
                required
                value={targetWeightKg}
                onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-[#232E3C]">
            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Target Langkah / Hari
              </label>
              <input
                type="number"
                min="1000"
                step="500"
                value={dailySteps}
                onChange={(e) => setDailySteps(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Target Kalori Terbakar (kcal)
              </label>
              <input
                type="number"
                min="100"
                step="50"
                value={dailyCalories}
                onChange={(e) => setDailyCalories(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Target Durasi Latihan (mnt)
              </label>
              <input
                type="number"
                min="10"
                step="5"
                value={dailyWorkoutMinutes}
                onChange={(e) => setDailyWorkoutMinutes(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Target Konsumsi Air (ml)
              </label>
              <input
                type="number"
                min="500"
                step="250"
                value={dailyWaterMl}
                onChange={(e) => setDailyWaterMl(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-xs font-extrabold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] transition-all flex items-center gap-2 shadow-lg shadow-[#22C55E]/15"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan Profil</span>
            </button>
          </div>
        </div>
      </form>

      {/* Card 3: Ubah Password */}
      <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C] space-y-4">
        <h2 className="text-base font-bold text-white border-b border-[#232E3C] pb-3 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-amber-400" />
          <span>3. Keamanan & Ubah Password</span>
        </h2>

        {passwordAlert && (
          <div
            role="alert"
            className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
              passwordAlert.type === 'success'
                ? 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]'
                : 'bg-red-500/15 border-red-500/40 text-red-300'
            }`}
          >
            {passwordAlert.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{passwordAlert.text}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Password Saat Ini
              </label>
              <div className="relative">
                <input
                  type={showCurrentPw ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Password lama"
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl pl-3.5 pr-9 py-2.5 focus:border-[#22C55E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPw(!showCurrentPw)}
                  className="absolute right-2.5 top-2.5 text-[#94A3B8] hover:text-white"
                >
                  {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Password Baru
              </label>
              <div className="relative">
                <input
                  type={showNewPw ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl pl-3.5 pr-9 py-2.5 focus:border-[#22C55E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw(!showNewPw)}
                  className="absolute right-2.5 top-2.5 text-[#94A3B8] hover:text-white"
                >
                  {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {newPassword && (
                <div className="text-[10px] mt-1 font-semibold" style={{ color: pwStrength.color }}>
                  Kekuatan: {pwStrength.label}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                Konfirmasi Password Baru
              </label>
              <input
                type="password"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Ulangi password baru"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#121922] text-amber-400 border border-amber-400/40 hover:bg-amber-400/15 transition-all"
            >
              Perbarui Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
