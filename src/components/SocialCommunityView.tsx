import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Heart,
  MessageSquare,
  Trophy,
  UserPlus,
  UserCheck,
  Shield,
  Send,
  Globe,
  Lock,
} from 'lucide-react';
import { UserProfile, Activity } from '../types/index.ts';
import {
  getPublicUserSummaries,
  getPublicCommunityFeed,
  toggleFollowUser,
  toggleLikeActivity,
  addActivityComment,
} from '../utils/storage.ts';

interface SocialCommunityViewProps {
  currentUser: UserProfile;
  userActivities: Activity[];
  onUpdateActivityPrivacy: (
    act: Activity,
    visibility: 'public' | 'private',
    hideGpsRoute: boolean
  ) => void;
  onRefreshNotifications: () => void;
}

export const SocialCommunityView: React.FC<SocialCommunityViewProps> = ({
  currentUser,
  userActivities,
  onUpdateActivityPrivacy,
  onRefreshNotifications,
}) => {
  const [subTab, setSubTab] = useState<'feed' | 'users' | 'leaderboard' | 'privacy'>('feed');
  const [searchQuery, setSearchQuery] = useState('');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [refreshTick, setRefreshTick] = useState(0);

  const feedItems = useMemo(
    () => getPublicCommunityFeed(currentUser.id),
    [currentUser.id, refreshTick, userActivities]
  );

  const publicUsers = useMemo(
    () => getPublicUserSummaries(currentUser.id),
    [currentUser.id, refreshTick, userActivities]
  );

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return publicUsers;
    return publicUsers.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q)
    );
  }, [publicUsers, searchQuery]);

  const leaderboard = useMemo(() => {
    return [...publicUsers].sort(
      (a, b) =>
        b.publicDistanceKm - a.publicDistanceKm ||
        b.publicWorkoutsCount - a.publicWorkoutsCount
    );
  }, [publicUsers]);

  const handleToggleFollow = (targetUserId: string) => {
    toggleFollowUser(currentUser, targetUserId);
    setRefreshTick((t) => t + 1);
    onRefreshNotifications();
  };

  const handleToggleLike = (activityId: string) => {
    toggleLikeActivity(activityId, currentUser);
    setRefreshTick((t) => t + 1);
    onRefreshNotifications();
  };

  const handleAddComment = (activityId: string) => {
    const text = commentInputs[activityId] || '';
    if (!text.trim()) return;
    addActivityComment(activityId, currentUser, text);
    setCommentInputs((prev) => ({ ...prev, [activityId]: '' }));
    setRefreshTick((t) => t + 1);
    onRefreshNotifications();
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-[#22C55E]" />
            <span>Social Fitness & Community Leaderboard</span>
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Bagikan aktivitas olahraga, ikuti sesama atlet, beri apresiasi, dan pantau peringkat jarak komunitas.
          </p>
        </div>

        {/* Sub-navigation */}
        <div className="flex flex-wrap items-center gap-1 bg-[#18212B] p-1 rounded-xl border border-[#232E3C]">
          {[
            { id: 'feed', label: 'Community Feed' },
            { id: 'users', label: 'Cari Atlet' },
            { id: 'leaderboard', label: 'Leaderboard' },
            { id: 'privacy', label: 'Privasi Aktivitas' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                subTab === t.id
                  ? 'bg-[#22C55E] text-[#0B0F14]'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="p-3 rounded-xl bg-[#121922] border border-[#232E3C] flex items-center gap-2 text-xs text-[#94A3B8]">
        <Shield className="w-4 h-4 text-[#22C55E] shrink-0" />
        <span>
          <strong className="text-white">Perlindungan Privasi:</strong> Alamat email pengguna dan aktivitas berstatus Private tidak pernah ditampilkan ke publik.
        </span>
      </div>

      {/* Tab 1: Community Feed */}
      {subTab === 'feed' && (
        <div className="space-y-4">
          {feedItems.length === 0 ? (
            <div className="bg-[#18212B] p-8 rounded-2xl border border-[#232E3C] text-center space-y-2">
              <Users className="w-8 h-8 text-[#94A3B8] mx-auto" />
              <div className="text-sm font-bold text-white">
                Belum Ada Aktivitas Publik di Komunitas
              </div>
              <p className="text-xs text-[#94A3B8]">
                Catat aktivitas olahraga dengan visibilitas Public untuk membagikannya di feed komunitas.
              </p>
            </div>
          ) : (
            feedItems.map((item) => (
              <div
                key={item.activity.id}
                className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#121922] border border-[#232E3C] flex items-center justify-center text-[#22C55E] font-bold text-xs">
                      {item.author.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">
                        {item.author.fullName}{' '}
                        <span className="text-xs font-normal text-[#94A3B8]">
                          @{item.author.username}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#94A3B8]">
                        {item.activity.date} •{' '}
                        <span className="capitalize text-[#38BDF8]">
                          {item.activity.activityType}
                        </span>
                      </div>
                    </div>
                  </div>

                  {item.activity.hideGpsRoute && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#121922] border border-[#232E3C] text-[#94A3B8]">
                      Rute GPS Disembunyikan
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">{item.activity.name}</h3>
                  {item.activity.notes && (
                    <p className="text-xs text-[#94A3B8] mt-1">{item.activity.notes}</p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#121922] border border-[#232E3C] text-xs">
                  <div>
                    <span className="text-[#94A3B8] block text-[10px]">Jarak</span>
                    <strong className="text-white">{item.activity.distanceKm} km</strong>
                  </div>
                  <div>
                    <span className="text-[#94A3B8] block text-[10px]">Durasi</span>
                    <strong className="text-white">
                      {item.activity.durationMinutes} menit
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#94A3B8] block text-[10px]">Kalori</span>
                    <strong className="text-[#22C55E]">
                      {item.activity.caloriesBurned} kcal
                    </strong>
                  </div>
                </div>

                {/* Likes & Comments Bar */}
                <div className="flex items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => handleToggleLike(item.activity.id)}
                    className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
                      item.isLikedByMe
                        ? 'bg-red-500/15 text-red-400 border-red-500/30'
                        : 'bg-[#121922] text-[#94A3B8] border-[#232E3C] hover:text-white'
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${item.isLikedByMe ? 'fill-current' : ''}`}
                    />
                    <span>{item.likes.length} Suka</span>
                  </button>

                  <span className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{item.comments.length} Komentar</span>
                  </span>
                </div>

                {/* Comments List & Input */}
                {item.comments.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-[#232E3C]">
                    {item.comments.map((c) => (
                      <div
                        key={c.id}
                        className="text-xs bg-[#121922] px-3 py-2 rounded-xl"
                      >
                        <strong className="text-white">{c.fullName}</strong>{' '}
                        <span className="text-[#94A3B8]">(@{c.username}):</span>{' '}
                        <span className="text-white/90">{c.content}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={commentInputs[item.activity.id] || ''}
                    onChange={(e) =>
                      setCommentInputs((prev) => ({
                        ...prev,
                        [item.activity.id]: e.target.value,
                      }))
                    }
                    placeholder="Tulis komentar dukungan..."
                    className="flex-1 bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddComment(item.activity.id)}
                    className="px-3 py-2 rounded-xl bg-[#22C55E] text-[#0B0F14] text-xs font-bold flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Search Users & Follow/Unfollow */}
      {subTab === 'users' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari atlet berdasarkan nama atau @username..."
              className="w-full bg-[#18212B] border border-[#232E3C] text-white text-xs rounded-xl pl-10 pr-4 py-2.5"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C] flex items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold text-white">
                    {u.fullName}{' '}
                    {u.id === currentUser.id && (
                      <span className="text-[10px] text-[#22C55E]">(Anda)</span>
                    )}
                  </div>
                  <div className="text-xs text-[#94A3B8]">@{u.username}</div>
                  <div className="text-[11px] text-[#38BDF8]">
                    {u.publicWorkoutsCount} sesi publik • {u.publicDistanceKm} km •{' '}
                    {u.followersCount} pengikut
                  </div>
                </div>

                {u.id !== currentUser.id && (
                  <button
                    type="button"
                    onClick={() => handleToggleFollow(u.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                      u.isFollowedByMe
                        ? 'bg-[#121922] text-[#22C55E] border border-[#22C55E]/40'
                        : 'bg-[#22C55E] text-[#0B0F14]'
                    }`}
                  >
                    {u.isFollowedByMe ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Mengikuti</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Follow</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Leaderboard */}
      {subTab === 'leaderboard' && (
        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Peringkat Jarak Tempuh Komunitas (Public Leaderboard)</span>
          </h2>

          <div className="space-y-2">
            {leaderboard.map((u, idx) => (
              <div
                key={u.id}
                className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C] flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-lg font-extrabold flex items-center justify-center ${
                      idx === 0
                        ? 'bg-amber-400 text-black'
                        : idx === 1
                        ? 'bg-slate-300 text-black'
                        : idx === 2
                        ? 'bg-amber-700 text-white'
                        : 'bg-[#18212B] text-[#94A3B8]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-white">{u.fullName}</div>
                    <div className="text-[11px] text-[#94A3B8]">@{u.username}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-extrabold text-[#22C55E] text-sm">
                    {u.publicDistanceKm} km
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    {u.publicWorkoutsCount} sesi publik
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Activity Privacy Controls */}
      {subTab === 'privacy' && (
        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-4">
          <h2 className="text-sm font-bold text-white">
            Pengaturan Visibilitas Aktivitas & Rute GPS Anda
          </h2>

          {userActivities.length === 0 ? (
            <p className="text-xs text-[#94A3B8] py-4 text-center">
              Anda belum memiliki aktivitas olahraga untuk diatur privasinya.
            </p>
          ) : (
            <div className="space-y-2.5">
              {userActivities.map((act) => {
                const vis = act.visibility || 'public';
                const hideRoute = Boolean(act.hideGpsRoute);
                return (
                  <div
                    key={act.id}
                    className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">
                        {act.name} ({act.date})
                      </div>
                      <div className="text-[11px] text-[#94A3B8]">
                        {act.distanceKm} km • {act.durationMinutes} menit
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateActivityPrivacy(
                            act,
                            vis === 'public' ? 'private' : 'public',
                            hideRoute
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 ${
                          vis === 'public'
                            ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {vis === 'public' ? (
                          <>
                            <Globe className="w-3.5 h-3.5" />
                            <span>Public</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>Private</span>
                          </>
                        )}
                      </button>

                      <label className="flex items-center gap-1.5 text-[#94A3B8] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hideRoute}
                          onChange={(e) =>
                            onUpdateActivityPrivacy(act, vis, e.target.checked)
                          }
                          className="rounded accent-[#22C55E]"
                        />
                        <span>Sembunyikan Rute GPS</span>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
