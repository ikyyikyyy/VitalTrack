import React from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Sliders,
  PlusCircle,
} from 'lucide-react';
import {
  NotificationItem,
  NotificationPreferences,
  NotificationType,
} from '../types/index.ts';

interface NotificationCenterViewProps {
  notifications: NotificationItem[];
  preferences: NotificationPreferences;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDeleteNotification: (id: string) => void;
  onUpdatePreferences: (prefs: NotificationPreferences) => void;
  onTriggerReminder: (type: NotificationType, title: string, message: string) => void;
}

export const NotificationCenterView: React.FC<NotificationCenterViewProps> = ({
  notifications,
  preferences,
  onMarkRead,
  onMarkAllRead,
  onDeleteNotification,
  onUpdatePreferences,
  onTriggerReminder,
}) => {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const togglePref = (key: keyof Omit<NotificationPreferences, 'userId'>) => {
    onUpdatePreferences({
      ...preferences,
      [key]: !preferences[key],
    });
  };

  const prefItems: {
    key: keyof Omit<NotificationPreferences, 'userId'>;
    label: string;
    desc: string;
  }[] = [
    {
      key: 'workoutReminder',
      label: 'Pengingat Olahraga (Workout Reminder)',
      desc: 'Notifikasi jadwal latihan harian Anda',
    },
    {
      key: 'waterReminder',
      label: 'Pengingat Hidrasi (Water Reminder)',
      desc: 'Pengingat minum air secara berkala',
    },
    {
      key: 'sleepReminder',
      label: 'Pengingat Waktu Tidur (Sleep Reminder)',
      desc: 'Pengingat istirahat malam sesuai target jam tidur',
    },
    {
      key: 'dailyGoalAchievement',
      label: 'Pencapaian Target Harian (Daily Goal)',
      desc: 'Notifikasi saat target kalori atau tidur harian tercapai',
    },
    {
      key: 'challengeCompleted',
      label: 'Penyelesaian Tantangan (Challenge Completed)',
      desc: 'Notifikasi saat challenge kebugaran selesai',
    },
    {
      key: 'newFollower',
      label: 'Pengikut Baru (New Follower)',
      desc: 'Notifikasi saat atlet lain mengikuti profil Anda',
    },
    {
      key: 'activityLikes',
      label: 'Suka Aktivitas (Activity Likes)',
      desc: 'Notifikasi saat aktivitas publik Anda disukai',
    },
    {
      key: 'activityComments',
      label: 'Komentar Aktivitas (Comments)',
      desc: 'Notifikasi saat ada komentar baru pada aktivitas Anda',
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-[#22C55E]" />
            <span>Notification Center (Pusat Notifikasi)</span>
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Kelola pemberitahuan pengingat olahraga, hidrasi, tidur, pencapaian target, dan interaksi komunitas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMarkAllRead}
            disabled={unreadCount === 0}
            className="px-3.5 py-2 rounded-xl bg-[#18212B] border border-[#232E3C] text-xs font-bold text-[#38BDF8] hover:border-[#38BDF8] disabled:opacity-40 flex items-center gap-1.5"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Tandai Semua Dibaca ({unreadCount})</span>
          </button>
        </div>
      </div>

      {/* Quick Reminder Triggers */}
      <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C] flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-[#94A3B8] font-medium">
          Kirim Pengingat Cepat (Sesuai Preferensi Aktif):
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              onTriggerReminder(
                'workout_reminder',
                'Pengingat Latihan Harian',
                'Waktunya menyelesaikan sesi olahraga harian Anda hari ini!'
              )
            }
            className="px-3 py-1.5 rounded-xl bg-[#121922] border border-[#232E3C] hover:border-[#22C55E] text-white font-semibold flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[#22C55E]" />
            <span>Pengingat Workout</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onTriggerReminder(
                'water_reminder',
                'Pengingat Hidrasi Air',
                'Jangan lupa minum 250 ml air untuk menjaga hidrasi tubuh Anda.'
              )
            }
            className="px-3 py-1.5 rounded-xl bg-[#121922] border border-[#232E3C] hover:border-[#38BDF8] text-white font-semibold flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>Pengingat Air Minum</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onTriggerReminder(
                'sleep_reminder',
                'Pengingat Waktu Tidur',
                'Persiapkan istirahat malam Anda agar target tidur 8 jam terpenuhi.'
              )
            }
            className="px-3 py-1.5 rounded-xl bg-[#121922] border border-[#232E3C] hover:border-amber-400 text-white font-semibold flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>Pengingat Tidur</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Notifications List */}
        <div className="lg:col-span-7 bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-3">
          <h2 className="text-sm font-bold text-white border-b border-[#232E3C] pb-2.5">
            Daftar Notifikasi ({notifications.length})
          </h2>

          {notifications.length === 0 ? (
            <p className="text-xs text-[#94A3B8] py-8 text-center">
              Belum ada notifikasi masuk.
            </p>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                    n.isRead
                      ? 'bg-[#121922]/60 border-[#232E3C]'
                      : 'bg-[#121922] border-[#22C55E]/50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                      )}
                      <span className="text-xs font-bold text-white">{n.title}</span>
                    </div>
                    <p className="text-xs text-[#94A3B8] leading-relaxed">{n.message}</p>
                    <div className="text-[10px] text-[#94A3B8]/70">
                      {new Date(n.createdAt).toLocaleString('id-ID')}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() => onMarkRead(n.id)}
                        className="p-1.5 rounded-lg bg-[#18212B] text-[#22C55E] hover:bg-[#22C55E]/20"
                        title="Tandai dibaca"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteNotification(n.id)}
                      className="p-1.5 rounded-lg bg-[#18212B] text-red-400 hover:bg-red-500/20"
                      title="Hapus notifikasi"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notification Preferences */}
        <div className="lg:col-span-5 bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-3">
          <h2 className="text-sm font-bold text-white border-b border-[#232E3C] pb-2.5 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#38BDF8]" />
            <span>Preferensi Notifikasi</span>
          </h2>
          <p className="text-[11px] text-[#94A3B8]">
            Hanya jenis notifikasi yang diaktifkan di bawah ini yang akan dibuat untuk akun Anda.
          </p>

          <div className="space-y-2.5 pt-1">
            {prefItems.map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-3 p-3 rounded-xl bg-[#121922] border border-[#232E3C] cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-white">{item.label}</div>
                  <div className="text-[11px] text-[#94A3B8]">{item.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(preferences[item.key])}
                  onChange={() => togglePref(item.key)}
                  className="mt-1 rounded accent-[#22C55E]"
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
