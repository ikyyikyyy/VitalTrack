import React, { useMemo } from 'react';
import { 
  Flame, 
  Footprints, 
  Timer, 
  MapPin, 
  Droplet, 
  TrendingUp, 
  Play, 
  Plus, 
  Dumbbell, 
  Calendar, 
  ChevronRight,
  Calculator,
  ArrowUpRight
} from 'lucide-react';
import { UserProfile, DailyGoal, Activity, HealthMetric } from '../types/index.ts';
import { calculateBMI, calculateGoalProgress } from '../utils/fitnessLogic.ts';
import { getFirstName } from '../utils/authLogic.ts';

interface DashboardViewProps {
  currentUser: UserProfile;
  goal: DailyGoal;
  activities: Activity[];
  healthMetrics: HealthMetric[];
  waterAmountToday: number;
  foodCaloriesToday: number;
  onSelectActivity: (activity: Activity) => void;
  onStartGps: () => void;
  onAddActivity: () => void;
  onNavigateTab: (tab: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  goal,
  activities,
  healthMetrics,
  waterAmountToday,
  foodCaloriesToday,
  onSelectActivity,
  onStartGps,
  onAddActivity,
  onNavigateTab,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Filter today's activities
  const todayActivities = useMemo(() => {
    return activities.filter((a) => a.date === todayStr);
  }, [activities, todayStr]);

  const todayCalories = useMemo(() => {
    return Math.round(todayActivities.reduce((acc, curr) => acc + (curr.caloriesBurned || 0), 0));
  }, [todayActivities]);

  const todaySteps = useMemo(() => {
    return todayActivities.reduce((acc, curr) => acc + (curr.steps || 0), 0);
  }, [todayActivities]);

  const todayDuration = useMemo(() => {
    return todayActivities.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
  }, [todayActivities]);

  const todayDistance = useMemo(() => {
    const sum = todayActivities.reduce((acc, curr) => acc + (curr.distanceKm || 0), 0);
    return Math.round(sum * 100) / 100;
  }, [todayActivities]);

  // Goal percentages
  const caloriesPct = calculateGoalProgress(todayCalories, goal.dailyCalories);
  const stepsPct = calculateGoalProgress(todaySteps, goal.dailySteps);
  const durationPct = calculateGoalProgress(todayDuration, goal.dailyWorkoutMinutes);
  const waterPct = calculateGoalProgress(waterAmountToday, goal.dailyWaterMl);

  // Latest Health & BMI
  const latestHealth = healthMetrics[healthMetrics.length - 1];
  const currentWeight = latestHealth?.weightKg || currentUser.currentWeightKg || 68;
  const currentHeight = latestHealth?.heightCm || currentUser.heightCm || 170;
  const bmiAssessment = calculateBMI(currentWeight, currentHeight);

  // Weekly stats for the last 7 days
  const weeklyData = useMemo(() => {
    const days: { label: string; date: string; calories: number; minutes: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const dStr = d.toISOString().split('T')[0];
      const dayName = new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(d);
      const dayActs = activities.filter((a) => a.date === dStr);
      const cal = dayActs.reduce((acc, curr) => acc + curr.caloriesBurned, 0);
      const min = dayActs.reduce((acc, curr) => acc + curr.durationMinutes, 0);
      days.push({ label: dayName, date: dStr, calories: Math.round(cal), minutes: min });
    }
    return days;
  }, [activities]);

  const maxWeeklyCal = Math.max(...weeklyData.map((d) => d.calories), goal.dailyCalories || 500, 100);

  // Recent 5 activities
  const recentActivities = useMemo(() => {
    return [...activities].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  }, [activities]);

  // Activity breakdown (by type)
  const activityDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    activities.forEach((a) => {
      counts[a.activityType] = (counts[a.activityType] || 0) + 1;
    });
    return Object.entries(counts);
  }, [activities]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#18212B] to-[#121922] p-6 rounded-2xl border border-[#232E3C] shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
              {currentUser.fullName || currentUser.username}
            </span>
            <span className="text-xs text-[#94A3B8]">
              {currentUser.currentWeightKg} kg • {currentUser.heightCm} cm • Target: {goal.dailyCalories} kcal/hari
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Selamat datang, {getFirstName(currentUser.fullName, currentUser.username)}!
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Pantau kalori terbakar, rekam lintasan GPS, dan pantau progres target fisik harian Anda.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab('calculator')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#121922] text-white border border-[#232E3C] hover:border-[#38BDF8] hover:text-[#38BDF8] transition-all"
          >
            <Calculator className="w-4 h-4 text-[#38BDF8]" />
            <span>Kalkulator MET</span>
          </button>
          <button
            onClick={onStartGps}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] transition-all font-bold shadow-md"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Rekam GPS</span>
          </button>
        </div>
      </div>

      {/* 4 Main Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Calories Burned */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#94A3B8]">Kalori Terbakar</span>
            <div className="w-8 h-8 rounded-xl bg-[#0B0F14] border border-[#232E3C] flex items-center justify-center text-[#22C55E]">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-white">{todayCalories}</span>
              <span className="text-xs text-[#94A3B8]">kcal</span>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-xs text-[#94A3B8] mb-1">
                <span>Target: {goal.dailyCalories} kcal</span>
                <span className="text-[#22C55E] font-semibold">{caloriesPct}%</span>
              </div>
              <div className="w-full bg-[#121922] rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-[#22C55E] to-[#38BDF8] h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, caloriesPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Steps Today */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#94A3B8]">Langkah Kaki</span>
            <div className="w-8 h-8 rounded-xl bg-[#0B0F14] border border-[#232E3C] flex items-center justify-center text-[#38BDF8]">
              <Footprints className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-white">{todaySteps.toLocaleString('id-ID')}</span>
              <span className="text-xs text-[#94A3B8]">langkah</span>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-xs text-[#94A3B8] mb-1">
                <span>Target: {goal.dailySteps.toLocaleString('id-ID')}</span>
                <span className="text-[#38BDF8] font-semibold">{stepsPct}%</span>
              </div>
              <div className="w-full bg-[#121922] rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-[#38BDF8] h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, stepsPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Workout Duration */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#94A3B8]">Durasi Latihan</span>
            <div className="w-8 h-8 rounded-xl bg-[#0B0F14] border border-[#232E3C] flex items-center justify-center text-amber-400">
              <Timer className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-white">{todayDuration}</span>
              <span className="text-xs text-[#94A3B8]">menit</span>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-xs text-[#94A3B8] mb-1">
                <span>Target: {goal.dailyWorkoutMinutes} mnt</span>
                <span className="text-amber-400 font-semibold">{durationPct}%</span>
              </div>
              <div className="w-full bg-[#121922] rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-amber-400 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, durationPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Distance & Water */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#94A3B8]">Jarak & Hidrasi</span>
            <div className="w-8 h-8 rounded-xl bg-[#0B0F14] border border-[#232E3C] flex items-center justify-center text-cyan-400">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{todayDistance}</span>
              <span className="text-xs text-[#94A3B8]">km</span>
              <span className="text-xs text-[#94A3B8]">• {waterAmountToday} ml air</span>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-xs text-[#94A3B8] mb-1">
                <span>Air: {waterAmountToday} / {goal.dailyWaterMl} ml</span>
                <span className="text-cyan-400 font-semibold">{waterPct}%</span>
              </div>
              <div className="w-full bg-[#121922] rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-cyan-400 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, waterPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Grid: Weekly Activity Chart & Health Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Activity Bar Chart */}
        <div className="lg:col-span-2 bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#22C55E]" />
                <span>Tren Aktivitas 7 Hari Terakhir</span>
              </h2>
              <p className="text-xs text-[#94A3B8]">Kalori terbakar (kcal) harian</p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#121922] text-[#94A3B8] border border-[#232E3C]">
              Real-time DB
            </span>
          </div>

          {/* Interactive Weekly Bar Chart */}
          <div className="h-56 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-[#232E3C]">
            {weeklyData.map((d, idx) => {
              const heightPct = Math.max(8, Math.round((d.calories / maxWeeklyCal) * 100));
              const isToday = d.date === todayStr;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="text-[10px] text-[#94A3B8] opacity-0 group-hover:opacity-100 transition-opacity font-semibold">
                    {d.calories} kcal
                  </div>
                  <div className="w-full max-w-[36px] bg-[#121922] rounded-t-lg h-full flex items-end p-0.5">
                    <div 
                      className={`w-full rounded-t-md transition-all duration-500 ${
                        isToday 
                          ? 'bg-gradient-to-t from-[#22C55E] to-[#38BDF8]' 
                          : d.calories > 0 ? 'bg-[#22C55E]/80 hover:bg-[#22C55E]' : 'bg-[#232E3C]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className={`text-[11px] ${isToday ? 'text-[#22C55E] font-bold' : 'text-[#94A3B8]'}`}>
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-[#94A3B8] pt-3">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]"></span>
                Kalori Latihan
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]"></span>
                Hari Ini
              </span>
            </div>
            <button
              onClick={() => onNavigateTab('activities')}
              className="text-[#22C55E] hover:underline flex items-center gap-1 font-semibold"
            >
              Rincian Aktivitas <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Health & BMI Quick Card */}
        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white">Status Fisik & BMI</h2>
              <button
                onClick={() => onNavigateTab('health')}
                className="text-xs text-[#38BDF8] hover:underline flex items-center gap-1"
              >
                Riwayat <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>

            {/* Current Weight Box */}
            <div className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C] mb-3">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-[#94A3B8]">Berat Badan Saat Ini</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#22C55E]/15 text-[#22C55E]">
                  Target: {currentUser.targetWeightKg} kg
                </span>
              </div>
              <div className="text-2xl font-extrabold text-white">
                {currentWeight} <span className="text-sm font-normal text-[#94A3B8]">kg</span>
              </div>
            </div>

            {/* BMI Box */}
            <div className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C] mb-3">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-[#94A3B8]">Indeks Massa Tubuh (BMI)</span>
                <span 
                  className="text-xs font-bold px-2 py-0.5 rounded-md"
                  style={{ backgroundColor: `${bmiAssessment.color}20`, color: bmiAssessment.color }}
                >
                  {bmiAssessment.category}
                </span>
              </div>
              <div className="text-2xl font-extrabold text-white">
                {bmiAssessment.bmi} <span className="text-sm font-normal text-[#94A3B8]">kg/m²</span>
              </div>
              <p className="text-[11px] text-[#94A3B8] mt-2 line-clamp-2">
                {bmiAssessment.advice}
              </p>
            </div>

            {/* Calorie Intake vs Burn summary */}
            <div className="p-3 rounded-xl bg-[#0B0F14] border border-[#232E3C] text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Kalori Makanan Hari Ini:</span>
                <span className="text-white font-semibold">{foodCaloriesToday} kcal</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Kalori Terbakar Hari Ini:</span>
                <span className="text-[#22C55E] font-semibold">-{todayCalories} kcal</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-[#232E3C] font-bold">
                <span className="text-[#94A3B8]">Net Kalori:</span>
                <span className={foodCaloriesToday - todayCalories > 0 ? 'text-amber-400' : 'text-[#22C55E]'}>
                  {foodCaloriesToday - todayCalories} kcal
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 text-[10px] text-[#94A3B8]">
            *BMI adalah indikator skrining umum WHO, bukan diagnosis medis.
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Activities & Activity Types */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities Table */}
        <div className="lg:col-span-2 bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white">Aktivitas Terakhir</h2>
              <p className="text-xs text-[#94A3B8]">Catatan sesi olahraga yang baru dilakukan</p>
            </div>
            <button
              onClick={() => onNavigateTab('activities')}
              className="text-xs text-[#22C55E] hover:underline font-semibold"
            >
              Lihat Semua &rarr;
            </button>
          </div>

          {recentActivities.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wider text-[#94A3B8] border-b border-[#232E3C]">
                    <th className="pb-2">Aktivitas</th>
                    <th className="pb-2">Tanggal</th>
                    <th className="pb-2">Durasi</th>
                    <th className="pb-2">Jarak</th>
                    <th className="pb-2">Kalori</th>
                    <th className="pb-2 text-right">Rincian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#232E3C]">
                  {recentActivities.map((act) => (
                    <tr 
                      key={act.id} 
                      onClick={() => onSelectActivity(act)}
                      className="hover:bg-[#121922] cursor-pointer transition-colors group"
                    >
                      <td className="py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-[#121922] border border-[#232E3C] flex items-center justify-center text-[#22C55E]">
                            <Dumbbell className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="font-semibold text-white group-hover:text-[#22C55E] transition-colors">
                              {act.name}
                            </div>
                            <div className="text-[11px] text-[#94A3B8] capitalize flex items-center gap-1">
                              <span>{act.activityType}</span>
                              {act.hasGps && (
                                <span className="text-[9px] px-1 py-0.2 rounded bg-sky-500/20 text-sky-400 font-bold">
                                  GPS
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-xs text-[#94A3B8]">{act.date}</td>
                      <td className="py-3 text-xs text-white font-medium">{act.durationMinutes} mnt</td>
                      <td className="py-3 text-xs text-[#38BDF8] font-semibold">{act.distanceKm} km</td>
                      <td className="py-3 text-xs text-[#22C55E] font-bold">{act.caloriesBurned} kcal</td>
                      <td className="py-3 text-right">
                        <button className="text-xs text-[#94A3B8] group-hover:text-white px-2 py-1 rounded bg-[#121922] border border-[#232E3C]">
                          Lihat
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-10">
              <Dumbbell className="w-10 h-10 text-[#94A3B8] mx-auto mb-2 opacity-40" />
              <h3 className="text-sm font-semibold text-white">Belum Ada Sesi Olahraga</h3>
              <p className="text-xs text-[#94A3B8] max-w-sm mx-auto mt-1 mb-4">
                Mulai catat sesi olahraga pertama Anda atau hidupkan GPS Live Tracker untuk merekam lari.
              </p>
              <div className="flex justify-center gap-2">
                <button
                  onClick={onAddActivity}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#22C55E] text-[#0B0F14]"
                >
                  Tambah Aktivitas
                </button>
                <button
                  onClick={onStartGps}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#121922] text-[#38BDF8] border border-[#232E3C]"
                >
                  Live GPS
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Activity Distribution Breakdown */}
        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-white mb-1">Distribusi Olahraga</h2>
            <p className="text-xs text-[#94A3B8] mb-4">Kategori aktivitas yang sering Anda lakukan</p>

            <div className="space-y-2.5">
              {activityDistribution.length > 0 ? (
                activityDistribution.map(([type, count]) => {
                  const pct = Math.round((count / activities.length) * 100);
                  return (
                    <div key={type} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="capitalize text-white font-medium">{type}</span>
                        <span className="text-[#94A3B8]">{count} sesi ({pct}%)</span>
                      </div>
                      <div className="w-full bg-[#121922] h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-[#22C55E] h-full rounded-full" 
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-[#94A3B8] text-center py-6">
                  Belum ada data distribusi aktivitas.
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#232E3C]">
            <button
              onClick={onAddActivity}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#121922] text-white border border-[#232E3C] hover:border-[#22C55E] hover:text-[#22C55E] transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Sesi Baru</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
