import React, { useState } from 'react';
import { User, LogIn, UserPlus, Shield, Check } from 'lucide-react';
import { UserProfile } from '../types/index.ts';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserProfile[];
  currentUserId: string;
  onSelectUser: (userId: string) => void;
  onRegisterUser: (user: Partial<UserProfile> & { username: string; email: string }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  users,
  currentUserId,
  onSelectUser,
  onRegisterUser,
}) => {
  const [tab, setTab] = useState<'switch' | 'register'>('switch');
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newWeight, setNewWeight] = useState(70);
  const [newHeight, setNewHeight] = useState(175);
  const [newTargetWeight, setNewTargetWeight] = useState(68);

  if (!isOpen) return null;

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRegisterUser({
      username: newUsername,
      email: newEmail,
      fullName: newFullName || newUsername,
      currentWeightKg: Number(newWeight),
      heightCm: Number(newHeight),
      targetWeightKg: Number(newTargetWeight),
      gender: 'male',
    });
    setNewUsername('');
    setNewEmail('');
    setNewFullName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-[#18212B] border border-[#232E3C] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#232E3C] pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#22C55E]" />
            <h3 className="text-lg font-bold text-white">Autentikasi Akun VitalTrack</h3>
          </div>
          <button
            onClick={onClose}
            className="text-[#94A3B8] hover:text-white text-xl font-bold"
          >
            &times;
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex bg-[#121922] p-1 rounded-xl border border-[#232E3C]">
          <button
            type="button"
            onClick={() => setTab('switch')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              tab === 'switch' ? 'bg-[#22C55E] text-[#0B0F14]' : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            Ganti Akun ({users.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              tab === 'register' ? 'bg-[#22C55E] text-[#0B0F14]' : 'text-[#94A3B8] hover:text-white'
            }`}
          >
            + Daftar Akun Baru
          </button>
        </div>

        {tab === 'switch' ? (
          <div className="space-y-2 py-2 max-h-72 overflow-y-auto">
            <p className="text-xs text-[#94A3B8] mb-2">
              Setiap akun memiliki riwayat aktivitas, berat badan, dan target harian yang terisolasi secara mandiri.
            </p>
            {users.map((u) => {
              const isSelected = u.id === currentUserId;
              return (
                <button
                  key={u.id}
                  onClick={() => {
                    onSelectUser(u.id);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                    isSelected 
                      ? 'bg-[#22C55E]/15 border-[#22C55E] text-white' 
                      : 'bg-[#121922] border-[#232E3C] text-[#94A3B8] hover:text-white hover:border-[#38BDF8]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#0B0F14] border border-[#232E3C] flex items-center justify-center text-[#22C55E] font-bold text-xs">
                      {u.fullName?.charAt(0) || u.username.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-white text-xs">{u.fullName || u.username}</div>
                      <div className="text-[10px] text-[#94A3B8]">@{u.username} • {u.currentWeightKg} kg</div>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#22C55E]" />}
                </button>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-3 py-1">
            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1">Username Unik</label>
              <input
                type="text"
                required
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="misal: bima_runner"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1">Email</label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="contoh@gmail.com"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={newFullName}
                onChange={(e) => setNewFullName(e.target.value)}
                placeholder="Nama Anda"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-[#94A3B8] block mb-1">Tinggi (cm)</label>
                <input
                  type="number"
                  value={newHeight}
                  onChange={(e) => setNewHeight(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-lg px-2 py-1.5 focus:border-[#22C55E]"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#94A3B8] block mb-1">Berat (kg)</label>
                <input
                  type="number"
                  value={newWeight}
                  onChange={(e) => setNewWeight(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-lg px-2 py-1.5 focus:border-[#22C55E]"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#94A3B8] block mb-1">Target (kg)</label>
                <input
                  type="number"
                  value={newTargetWeight}
                  onChange={(e) => setNewTargetWeight(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-lg px-2 py-1.5 focus:border-[#22C55E]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] mt-3"
            >
              Buat & Aktifkan Akun Baru
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
