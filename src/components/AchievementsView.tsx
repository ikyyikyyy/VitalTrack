import React, { useMemo } from 'react';
import {
  Trophy,
  Award,
  CheckCircle2,
  Lock,
  Flame,
  Target,
} from 'lucide-react';
import {
  Activity,
  SleepRecord,
  DailyGoal,
  ChallengeItem,
} from '../types/index.ts';
import {
  computeUserAchievements,
  calculateActivityStreak,
  calculateGoalProgress,
} from '../utils/fitnessLogic.ts';

interface AchievementsViewProps {
  activities: Activity[];
  sleepRecords: SleepRecord[];
  goal: DailyGoal;
  challenges: ChallengeItem[];
  onToggleJoinChallenge: (challengeId: string) => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  activities,
  sleepRecords,
  goal,
  challenges,
  onToggleJoinChallenge,
}) => {
  const achievements = useMemo(
    () =>
      computeUserAchievements(
        activities,
        sleepRecords,
        goal.dailySleepHours || 8
      ),
    [activities, sleepRecords, goal.dailySleepHours]
  );

  const streakInfo = useMemo(() => calculateActivityStreak(activities), [activities]);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-[#22C55E]" />
            <span>Achievements & Challenges (Gamifikasi)</span>
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Lencana pencapaian terbuka secara otomatis saat syarat latihan atau tidur nyata Anda terpenuhi.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-[#18212B] px-4 py-2.5 rounded-xl border border-[#232E3C] text-xs">
          <div className="flex items-center gap-1.5 text-amber-400 font-bold">
            <Flame className="w-4 h-4" />
            <span>Streak Terpanjang: {streakInfo.longestStreak} Hari</span>
          </div>
          <span className="text-[#232E3C]">|</span>
          <div className="text-[#22C55E] font-bold">
            {unlockedCount} / {achievements.length} Badge Terbuka
          </div>
        </div>
      </div>

      {/* Section 1: Achievements Badges */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-[#22C55E]" />
          <span>1. Lencana Pencapaian (Achievements)</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((ach) => {
            const pct = calculateGoalProgress(ach.progressCurrent, ach.progressTarget);
            return (
              <div
                key={ach.id}
                className={`p-5 rounded-2xl border transition-all space-y-3 ${
                  ach.unlocked
                    ? 'bg-[#18212B] border-[#22C55E]/60 shadow-lg shadow-[#22C55E]/5'
                    : 'bg-[#18212B]/60 border-[#232E3C]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        ach.unlocked
                          ? 'bg-[#22C55E]/20 text-[#22C55E]'
                          : 'bg-[#121922] text-[#94A3B8]'
                      }`}
                    >
                      {ach.unlocked ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{ach.title}</h3>
                      <span
                        className={`text-[10px] font-bold uppercase ${
                          ach.unlocked ? 'text-[#22C55E]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {ach.unlocked ? 'Terbuka (Unlocked)' : 'Terkunci'}
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-bold text-[#38BDF8]">
                    {ach.progressCurrent}/{ach.progressTarget} {ach.unit}
                  </span>
                </div>

                <p className="text-xs text-[#94A3B8] leading-relaxed">{ach.description}</p>

                <div className="w-full h-1.5 bg-[#121922] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      ach.unlocked ? 'bg-[#22C55E]' : 'bg-[#38BDF8]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Active Challenges */}
      <div className="space-y-3 pt-2">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Target className="w-4 h-4 text-[#38BDF8]" />
          <span>2. Tantangan Kebugaran (Challenges)</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {challenges.map((chal) => {
            const pct = calculateGoalProgress(chal.currentValue, chal.targetValue);
            return (
              <div
                key={chal.id}
                className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#38BDF8]/15 text-[#38BDF8]">
                        {chal.periodLabel}
                      </span>
                      {chal.completed && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#22C55E]/20 text-[#22C55E]">
                          Selesai ({chal.completedAt})
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-white mt-1">{chal.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleJoinChallenge(chal.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      chal.joined
                        ? 'bg-[#121922] text-[#22C55E] border border-[#22C55E]/40'
                        : 'bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A]'
                    }`}
                  >
                    {chal.joined ? 'Diikuti ✓' : 'Ikuti Tantangan'}
                  </button>
                </div>

                <p className="text-xs text-[#94A3B8]">{chal.description}</p>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#94A3B8]">Progres Saat Ini</span>
                    <span className="font-bold text-white">
                      {chal.currentValue.toLocaleString('id-ID')} /{' '}
                      {chal.targetValue.toLocaleString('id-ID')} {chal.unit} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#121922] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#22C55E] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
