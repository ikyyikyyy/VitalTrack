import React, { useState, useEffect } from 'react';
import {
  Activity as ActivityIcon,
  LayoutDashboard,
  Dumbbell,
  Navigation,
  CalendarCheck,
  Medal,
  HeartPulse,
  Ruler,
  Moon,
  BatteryCharging,
  Utensils,
  Calculator,
  FileBarChart2,
  Trophy,
  Sparkles,
  Users,
  Bot,
  Bell,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { ActiveTab, UserProfile } from '../types/index.ts';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  currentUser: UserProfile;
  unreadNotificationsCount?: number;
  onOpenProfile: () => void;
  onLogout: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

interface NavGroup {
  id: string;
  label: string;
  items: {
    id: ActiveTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string | number;
    badgeColor?: string;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  currentUser,
  unreadNotificationsCount = 0,
  onOpenProfile,
  onLogout,
  isOpenMobile,
  onCloseMobile,
}) => {
  const navGroups: NavGroup[] = [
    {
      id: 'overview',
      label: 'OVERVIEW',
      items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      id: 'activity',
      label: 'ACTIVITY',
      items: [
        { id: 'activities', label: 'Activities', icon: Dumbbell },
        {
          id: 'gps',
          label: 'Live GPS',
          icon: Navigation,
          badge: 'LIVE',
          badgeColor: 'bg-sky-500/20 text-sky-400 border border-sky-500/30',
        },
        { id: 'workout_planner', label: 'Workout Planner', icon: CalendarCheck },
        { id: 'personal_records', label: 'Personal Records', icon: Medal },
      ],
    },
    {
      id: 'health',
      label: 'HEALTH',
      items: [
        { id: 'health', label: 'Health Monitoring', icon: HeartPulse },
        { id: 'body_measurement', label: 'Body Measurement', icon: Ruler },
        { id: 'sleep', label: 'Sleep', icon: Moon },
        { id: 'recovery', label: 'Recovery', icon: BatteryCharging },
        { id: 'nutrition', label: 'Nutrition & Hydration', icon: Utensils },
        { id: 'calculator', label: 'Kalkulator MET', icon: Calculator },
      ],
    },
    {
      id: 'insights',
      label: 'INSIGHTS',
      items: [
        { id: 'reports', label: 'Reports', icon: FileBarChart2 },
        { id: 'achievements', label: 'Achievements', icon: Trophy },
        { id: 'insights', label: 'Activity Insights', icon: Sparkles },
      ],
    },
    {
      id: 'social',
      label: 'SOCIAL',
      items: [{ id: 'social', label: 'Community & Leaderboard', icon: Users }],
    },
    {
      id: 'other',
      label: 'OTHER',
      items: [
        { id: 'ai_assistant', label: 'AI Assistant', icon: Bot },
        {
          id: 'notifications',
          label: 'Notifications',
          icon: Bell,
          badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
          badgeColor: 'bg-[#22C55E] text-[#0B0F14]',
        },
        { id: 'profile', label: 'Profile & Settings', icon: UserIcon },
      ],
    },
  ];

  // Keep OVERVIEW, ACTIVITY, HEALTH open by default so the sidebar is clean and scannable
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    overview: true,
    activity: true,
    health: true,
    insights: false,
    social: false,
    other: true,
  });

  // Automatically expand the group containing the active tab
  useEffect(() => {
    for (const grp of navGroups) {
      if (grp.items.some((it) => it.id === activeTab)) {
        setExpandedGroups((prev) => ({ ...prev, [grp.id]: true }));
        break;
      }
    }
  }, [activeTab]);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-40 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`
          fixed md:sticky top-0 left-0 z-50 h-screen w-64 bg-[#121922] border-r border-[#232E3C] flex flex-col justify-between p-4 transition-transform duration-300 ease-in-out
          ${isOpenMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Top Logo + Scrollable Grouped Nav */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center gap-3 px-2 py-2.5 mb-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#18212B] border border-[#232E3C] flex items-center justify-center text-[#22C55E] shadow-sm">
              <ActivityIcon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">
                Vital<span className="text-[#22C55E]">Track</span>
              </span>
              <p className="text-[10px] tracking-widest uppercase font-semibold text-[#94A3B8]">
                Fitness & Health OS
              </p>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto pr-1 space-y-2.5">
            {navGroups.map((group) => {
              const isExpanded = Boolean(expandedGroups[group.id]);
              return (
                <div key={group.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-extrabold tracking-wider text-[#94A3B8] hover:text-white uppercase transition-colors"
                  >
                    <span>{group.label}</span>
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              onSelectTab(item.id);
                              onCloseMobile();
                            }}
                            className={`
                              w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium text-xs transition-all
                              ${
                                isActive
                                  ? 'bg-[#22C55E]/15 text-white border-l-4 border-[#22C55E] font-semibold'
                                  : 'text-[#94A3B8] hover:text-white hover:bg-[#18212B]'
                              }
                            `}
                          >
                            <div className="flex items-center gap-2.5 truncate">
                              <Icon
                                className={`w-4 h-4 shrink-0 ${
                                  isActive ? 'text-[#22C55E]' : 'text-[#94A3B8]'
                                }`}
                              />
                              <span className="truncate">{item.label}</span>
                            </div>
                            {item.badge !== undefined && (
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0 ${item.badgeColor}`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* User Profile Card & Logout */}
        <div className="pt-3 mt-2 border-t border-[#232E3C] space-y-2 shrink-0">
          <div className="flex items-center gap-1.5 px-2 text-[10px] text-[#22C55E]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Terverifikasi: @{currentUser.username}</span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#18212B] border border-[#232E3C] space-y-2">
            <button
              type="button"
              onClick={() => {
                onOpenProfile();
                onCloseMobile();
              }}
              className="w-full flex items-center gap-2.5 text-left overflow-hidden group"
            >
              <div className="w-8 h-8 rounded-full bg-[#121922] border border-[#232E3C] flex items-center justify-center text-[#22C55E] font-bold text-xs shrink-0 overflow-hidden group-hover:border-[#22C55E] transition-colors">
                {currentUser.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (currentUser.fullName || currentUser.username || 'U')
                    .charAt(0)
                    .toUpperCase()
                )}
              </div>
              <div className="overflow-hidden flex-1">
                <div className="text-xs font-semibold text-white truncate group-hover:text-[#22C55E] transition-colors">
                  {currentUser.fullName || currentUser.username}
                </div>
                <div className="text-[11px] text-[#94A3B8] truncate">
                  {currentUser.currentWeightKg} kg • {currentUser.heightCm} cm
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="w-full py-1.5 px-2.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
