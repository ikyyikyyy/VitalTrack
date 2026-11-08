import React, { useState } from 'react';
import { User, Target, Save, X, ShieldCheck } from 'lucide-react';
import { UserProfile, DailyGoal } from '../types/index.ts';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  goal: DailyGoal;
  onUpdateProfile: (profile: UserProfile) => void;
  onUpdateGoal: (goal: DailyGoal) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  goal,
  onUpdateProfile,
  onUpdateGoal,
}) => {
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [gender, setGender] = useState(currentUser.gender);
  const [heightCm, setHeightCm] = useState(currentUser.heightCm);
  const [currentWeightKg, setCurrentWeightKg] = useState(currentUser.currentWeightKg);
  const [targetWeightKg, setTargetWeightKg] = useState(currentUser.targetWeightKg);
  const [bio, setBio] = useState(currentUser.bio || '');

  const [dailySteps, setDailySteps] = useState(goal.dailySteps);
  const [dailyCalories, setDailyCalories] = useState(goal.dailyCalories);
  const [dailyWorkoutMinutes, setDailyWorkoutMinutes] = useState(goal.dailyWorkoutMinutes);
  const [dailyWaterMl, setDailyWaterMl] = useState(goal.dailyWaterMl);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...currentUser,
      fullName,
      gender,
      heightCm: Number(heightCm),
      currentWeightKg: Number(currentWeightKg),
      targetWeightKg: Number(targetWeightKg),
      bio,
    });
    onUpdateGoal({
      ...goal,
      dailySteps: Number(dailySteps),
      dailyCalories: Number(dailyCalories),
      dailyWorkoutMinutes: Number(dailyWorkoutMinutes),
      dailyWaterMl: Number(dailyWaterMl),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-[#18212B] border border-[#232E3C] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#232E3C] pb-3">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#22C55E]" />
            <h3 className="text-lg font-bold text-white">Profil & Target Kebugaran</h3>
          </div>
          <button
            onClick={onClose}
            className="text-[#94A3B8] hover:text-white text-xl font-bold"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Section 1: Physical Profile */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-[#22C55E] uppercase tracking-wider block">
              1. Parameter Fisik Pengguna
            </span>

            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1">Nama Lengkap</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Jenis Kelamin</label>
                <select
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
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Tinggi Badan (cm)</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Berat Terkini (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={currentWeightKg}
                  onChange={(e) => setCurrentWeightKg(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Target Berat (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1">Bio / Catatan Pribadi</label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Target maraton, pola makan..."
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
              />
            </div>
          </div>

          {/* Section 2: Daily Goals */}
          <div className="space-y-3 pt-3 border-t border-[#232E3C]">
            <span className="text-xs font-bold text-[#38BDF8] uppercase tracking-wider block">
              2. Target Harian (Daily Goals)
            </span>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Target Langkah</label>
                <input
                  type="number"
                  min="1000"
                  step="500"
                  value={dailySteps}
                  onChange={(e) => setDailySteps(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Target Kalori (kcal)</label>
                <input
                  type="number"
                  min="100"
                  step="50"
                  value={dailyCalories}
                  onChange={(e) => setDailyCalories(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Durasi Latihan (menit)</label>
                <input
                  type="number"
                  min="10"
                  step="5"
                  value={dailyWorkoutMinutes}
                  onChange={(e) => setDailyWorkoutMinutes(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Konsumsi Air (ml)</label>
                <input
                  type="number"
                  min="500"
                  step="250"
                  value={dailyWaterMl}
                  onChange={(e) => setDailyWaterMl(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#232E3C]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#94A3B8] hover:text-white bg-[#121922]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Profil & Target</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
