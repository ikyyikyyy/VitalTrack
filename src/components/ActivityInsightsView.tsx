import React, { useMemo } from 'react';
import {
  Sparkles,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Activity as ActivityIcon,
} from 'lucide-react';
import {
  Activity,
  SleepRecord,
  HealthMetric,
  DailyGoal,
} from '../types/index.ts';
import {
  generateDataDrivenInsights,
  calculateGoalProgress,
} from '../utils/fitnessLogic.ts';

interface ActivityInsightsViewProps {
  activities: Activity[];
  sleepRecords: SleepRecord[];
  healthMetrics: HealthMetric[];
  goal: DailyGoal;
}

export const ActivityInsightsView: React.FC<ActivityInsightsViewProps> = ({
  activities,
  sleepRecords,
  healthMetrics,
  goal,
}) => {
  const insightReport = useMemo(
    () => generateDataDrivenInsights(activities, sleepRecords, healthMetrics),
    [activities, sleepRecords, healthMetrics]
  );

  // Weekly vs Previous Week comparison
  const comparison = useMemo(() => {
    const now = new Date();
    const d7 = new Date(now);
    d7.setDate(now.getDate() - 7);
    const d14 = new Date(now);
    d14.setDate(now.getDate() - 14);

    const str7 = d7.toISOString().split('T')[0];
    const str14 = d14.toISOString().split('T')[0];

    const thisWeekActs = activities.filter((a) => a.date >= str7);
    const prevWeekActs = activities.filter((a) => a.date >= str14 && a.date < str7);

    const thisWeekDist = Math.round(
      thisWeekActs.reduce((s, a) => s + a.distanceKm, 0) * 10
    ) / 10;
    const prevWeekDist = Math.round(
      prevWeekActs.reduce((s, a) => s + a.distanceKm, 0) * 10
    ) / 10;

    const thisWeekCalories = Math.round(
      thisWeekActs.reduce((s, a) => s + a.caloriesBurned, 0)
    );
    const prevWeekCalories = Math.round(
      prevWeekActs.reduce((s, a) => s + a.caloriesBurned, 0)
    );

    const todayStr = now.toISOString().split('T')[0];
    const todayCalories = activities
      .filter((a) => a.date === todayStr)
      .reduce((s, a) => s + a.caloriesBurned, 0);
    const goalRate = calculateGoalProgress(todayCalories, goal.dailyCalories || 500);

    return {
      thisWeekWorkouts: thisWeekActs.length,
      prevWeekWorkouts: prevWeekActs.length,
      thisWeekDist,
      prevWeekDist,
      thisWeekCalories,
      prevWeekCalories,
      goalRate,
    };
  }, [activities, goal.dailyCalories]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Sparkles className="w-6 h-6 text-[#22C55E]" />
          <span>Activity Insights (Analisis Tren Kebugaran)</span>
        </h1>
        <p className="text-xs text-[#94A3B8] mt-1">
          Perbandingan aktivitas mingguan, tingkat penyelesaian target, dan insight berbasis data nyata Anda.
        </p>
      </div>

      {/* Comparison Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Frekuensi Latihan (7 Hari)</div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {comparison.thisWeekWorkouts} sesi
          </div>
          <div className="text-[11px] text-[#38BDF8] mt-1">
            Minggu lalu: {comparison.prevWeekWorkouts} sesi
          </div>
        </div>

        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Tren Jarak Mingguan</div>
          <div className="text-2xl font-extrabold text-[#22C55E] mt-1">
            {comparison.thisWeekDist} km
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">
            Minggu lalu: {comparison.prevWeekDist} km
          </div>
        </div>

        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Tren Kalori Terbakar (7 Hari)</div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {comparison.thisWeekCalories} kcal
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">
            Minggu lalu: {comparison.prevWeekCalories} kcal
          </div>
        </div>

        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Pencapaian Target Hari Ini</div>
          <div className="text-2xl font-extrabold text-[#38BDF8] mt-1">
            {comparison.goalRate}%
          </div>
          <div className="w-full h-1.5 bg-[#121922] rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-[#38BDF8] rounded-full"
              style={{ width: `${comparison.goalRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Data-Driven Insights */}
      <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C] space-y-4">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#22C55E]" />
          <span>Kesimpulan & Insight Berbasis Data</span>
        </h2>

        {!insightReport.hasEnoughData ? (
          <div className="p-6 rounded-xl bg-[#121922] border border-[#232E3C] text-center space-y-2">
            <ActivityIcon className="w-8 h-8 text-[#94A3B8] mx-auto" />
            <div className="text-sm font-bold text-white">
              Belum Cukup Data untuk Analisis Tren
            </div>
            <p className="text-xs text-[#94A3B8] max-w-md mx-auto">
              VitalTrack tidak membuat kesimpulan spekulatif ketika data masih kosong. Catat minimal 1 aktivitas olahraga atau catatan tidur untuk melihat analisis otomatis.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {insightReport.insights.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#121922] border border-[#232E3C] flex items-start gap-3"
              >
                {item.type === 'positive' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#22C55E] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-[#38BDF8] shrink-0 mt-0.5" />
                )}
                <div>
                  <h3 className="text-xs font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
