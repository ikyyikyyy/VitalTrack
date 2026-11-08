import React from 'react';
import { Menu, Play, Plus, Calendar, Shield, Bell, Bot } from 'lucide-react';
import { UserProfile } from '../types/index.ts';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  currentUser: UserProfile;
  unreadNotificationsCount?: number;
  onStartGps: () => void;
  onAddActivity: () => void;
  onOpenNotifications: () => void;
  onOpenAiAssistant: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  currentUser,
  unreadNotificationsCount = 0,
  onStartGps,
  onAddActivity,
  onOpenNotifications,
  onOpenAiAssistant,
}) => {
  const todayStr = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="sticky top-0 z-30 bg-[#121922]/90 backdrop-blur-md border-b border-[#232E3C] px-4 py-3">
      <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
        {/* Left: Mobile Toggle & Date */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 text-[#94A3B8] hover:text-white rounded-lg hover:bg-[#18212B]"
            aria-label="Buka Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#18212B] border border-[#232E3C] text-xs text-[#94A3B8]">
            <Calendar className="w-3.5 h-3.5 text-[#22C55E]" />
            <span>{todayStr}</span>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18212B] border border-[#232E3C] text-xs text-[#22C55E]">
            <Shield className="w-3.5 h-3.5" />
            <span>
              Profil:{' '}
              <strong className="text-white">
                {currentUser.fullName || currentUser.username}
              </strong>{' '}
              (@{currentUser.username})
            </span>
          </div>
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAiAssistant}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#18212B] text-[#F8FAFC] border border-[#232E3C] hover:border-[#22C55E] transition-all"
            title="AI Fitness Assistant"
          >
            <Bot className="w-3.5 h-3.5 text-[#22C55E]" />
            <span>AI Coach</span>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notifikasi"
            className="relative p-2 rounded-xl bg-[#18212B] border border-[#232E3C] text-[#94A3B8] hover:text-white transition-all"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#22C55E] text-[#0B0F14] text-[10px] font-extrabold flex items-center justify-center">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          <button
            onClick={onStartGps}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30 hover:bg-[#38BDF8]/25 transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Live GPS Run</span>
          </button>

          <button
            onClick={onAddActivity}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Catat Sesi</span>
          </button>
        </div>
      </div>
    </header>
  );
};
