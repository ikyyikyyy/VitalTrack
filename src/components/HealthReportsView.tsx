import React, { useState, useMemo } from 'react';
import {
  FileBarChart2,
  Printer,
  Calendar,
  Flame,
  Route,
  Clock,
  Footprints,
  Droplets,
  Moon,
  CheckCircle2,
} from 'lucide-react';
import {
  UserProfile,
  Activity,
  FoodLog,
  WaterLog,
  SleepRecord,
  HealthMetric,
  WorkoutPlan,
} from '../types/index.ts';
import { formatDurationHoursMins } from '../utils/fitnessLogic.ts';

interface HealthReportsViewProps {
  currentUser: UserProfile;
  activities: Activity[];
  foodLogs: FoodLog[];
  waterLogs: WaterLog[];
  sleepRecords: SleepRecord[];
  healthMetrics: HealthMetric[];
  workoutPlans: WorkoutPlan[];
}

export const HealthReportsView: React.FC<HealthReportsViewProps> = ({
  currentUser,
  activities,
  foodLogs,
  waterLogs,
  sleepRecords,
  healthMetrics,
  workoutPlans,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const sevenDaysAgoStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().split('T')[0];
  }, []);
  const thirtyDaysAgoStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 29);
    return d.toISOString().split('T')[0];
  }, []);

  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'custom'>('weekly');
  const [startDate, setStartDate] = useState(sevenDaysAgoStr);
  const [endDate, setEndDate] = useState(todayStr);

  const handleSelectPreset = (preset: 'daily' | 'weekly' | 'monthly') => {
    setReportPeriod(preset);
    if (preset === 'daily') {
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === 'weekly') {
      setStartDate(sevenDaysAgoStr);
      setEndDate(todayStr);
    } else {
      setStartDate(thirtyDaysAgoStr);
      setEndDate(todayStr);
    }
  };

  // Filtered datasets strictly from real user records
  const summary = useMemo(() => {
    const acts = activities.filter((a) => a.date >= startDate && a.date <= endDate);
    const foods = foodLogs.filter((f) => f.date >= startDate && f.date <= endDate);
    const waters = waterLogs.filter((w) => w.date >= startDate && w.date <= endDate);
    const sleeps = sleepRecords.filter((s) => s.date >= startDate && s.date <= endDate);
    const plans = workoutPlans.filter(
      (p) => p.scheduledDate >= startDate && p.scheduledDate <= endDate
    );

    const caloriesBurned = Math.round(acts.reduce((s, a) => s + a.caloriesBurned, 0));
    const caloriesConsumed = Math.round(foods.reduce((s, f) => s + f.calories, 0));
    const totalDistanceKm = Math.round(acts.reduce((s, a) => s + a.distanceKm, 0) * 100) / 100;
    const totalDurationMinutes = acts.reduce((s, a) => s + a.durationMinutes, 0);
    const totalSteps = acts.reduce((s, a) => s + a.steps, 0);
    const totalWaterMl = waters.reduce((s, w) => s + w.amountMl, 0);
    const totalSleepMinutes = sleeps.reduce((s, r) => s + r.durationMinutes, 0);
    const avgSleepMinutes = sleeps.length > 0 ? Math.round(totalSleepMinutes / sleeps.length) : 0;

    const latestWeight =
      healthMetrics.length > 0
        ? healthMetrics[healthMetrics.length - 1].weightKg
        : currentUser.currentWeightKg;

    const completedPlans = plans.filter((p) => p.completed).length;

    return {
      acts,
      caloriesBurned,
      caloriesConsumed,
      totalDistanceKm,
      totalDurationMinutes,
      totalSteps,
      totalWaterMl,
      avgSleepMinutes,
      latestWeight,
      completedPlans,
      totalPlans: plans.length,
    };
  }, [
    activities,
    foodLogs,
    waterLogs,
    sleepRecords,
    healthMetrics,
    workoutPlans,
    startDate,
    endDate,
    currentUser.currentWeightKg,
  ]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header & Print / PDF Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <FileBarChart2 className="w-6 h-6 text-[#22C55E]" />
            <span>Health & Fitness Reports (Laporan Kesehatan)</span>
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Ringkasan komprehensif aktivitas, kalori, jarak, tidur, hidrasi, dan progres berat badan Anda.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2.5 rounded-xl bg-[#22C55E] text-[#0B0F14] font-bold text-xs hover:bg-[#16A34A] flex items-center gap-2 shadow-lg shadow-[#22C55E]/15"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Laporan / Ekspor PDF</span>
        </button>
      </div>

      {/* Period & Date Range Filter */}
      <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C] flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-1.5 bg-[#121922] p-1 rounded-xl border border-[#232E3C]">
          {(['daily', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleSelectPreset(p)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                reportPeriod === p
                  ? 'bg-[#22C55E] text-[#0B0F14]'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              {p === 'daily' ? 'Harian' : p === 'weekly' ? 'Mingguan' : 'Bulanan'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Calendar className="w-4 h-4 text-[#38BDF8]" />
          <span className="text-[#94A3B8]">Rentang Tanggal:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setReportPeriod('custom');
              setStartDate(e.target.value);
            }}
            className="bg-[#121922] border border-[#232E3C] text-white rounded-lg px-2.5 py-1.5"
          />
          <span className="text-[#94A3B8]">s/d</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setReportPeriod('custom');
              setEndDate(e.target.value);
            }}
            className="bg-[#121922] border border-[#232E3C] text-white rounded-lg px-2.5 py-1.5"
          />
        </div>
      </div>

      {/* Printable Header Info */}
      <div className="bg-[#18212B] print-card p-5 rounded-2xl border border-[#232E3C] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-[#22C55E] uppercase tracking-wider">
            VitalTrack Official Health Report
          </div>
          <h2 className="text-lg font-extrabold text-white mt-0.5">
            {currentUser.fullName} (@{currentUser.username})
          </h2>
        </div>
        <div className="text-xs text-[#94A3B8]">
          Periode Laporan: <strong className="text-white">{startDate}</strong> s/d{' '}
          <strong className="text-white">{endDate}</strong>
        </div>
      </div>

      {/* 8 Aggregated Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#18212B] print-card p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8] flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-[#22C55E]" />
            <span>Kalori Terbakar</span>
          </div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {summary.caloriesBurned} <span className="text-xs font-normal">kcal</span>
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">
            Asupan Makanan: {summary.caloriesConsumed} kcal
          </div>
        </div>

        <div className="bg-[#18212B] print-card p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8] flex items-center gap-1.5">
            <Route className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>Total Jarak Tempuh</span>
          </div>
          <div className="text-2xl font-extrabold text-[#38BDF8] mt-1">
            {summary.totalDistanceKm} <span className="text-xs font-normal">km</span>
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">{summary.acts.length} sesi olahraga</div>
        </div>

        <div className="bg-[#18212B] print-card p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Total Durasi Olahraga</span>
          </div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {summary.totalDurationMinutes} <span className="text-xs font-normal">menit</span>
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">
            {formatDurationHoursMins(summary.totalDurationMinutes)}
          </div>
        </div>

        <div className="bg-[#18212B] print-card p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8] flex items-center gap-1.5">
            <Footprints className="w-3.5 h-3.5 text-[#22C55E]" />
            <span>Total Langkah</span>
          </div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {summary.totalSteps.toLocaleString('id-ID')}
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">Akumulasi langkah</div>
        </div>

        <div className="bg-[#18212B] print-card p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8] flex items-center gap-1.5">
            <Moon className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>Rata-rata Durasi Tidur</span>
          </div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {formatDurationHoursMins(summary.avgSleepMinutes)}
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">Target: {currentUser.dailySleepGoalHours || 8} jam</div>
        </div>

        <div className="bg-[#18212B] print-card p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8] flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>Total Hidrasi Air</span>
          </div>
          <div className="text-2xl font-extrabold text-[#38BDF8] mt-1">
            {summary.totalWaterMl.toLocaleString('id-ID')} <span className="text-xs">ml</span>
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">Konsumsi air minum</div>
        </div>

        <div className="bg-[#18212B] print-card p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Progres Berat Badan</div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {summary.latestWeight} <span className="text-xs">kg</span>
          </div>
          <div className="text-[11px] text-[#22C55E] mt-1">
            Target: {currentUser.targetWeightKg} kg
          </div>
        </div>

        <div className="bg-[#18212B] print-card p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8] flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
            <span>Penyelesaian Workout Plan</span>
          </div>
          <div className="text-2xl font-extrabold text-[#22C55E] mt-1">
            {summary.completedPlans} / {summary.totalPlans}
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">Jadwal selesai</div>
        </div>
      </div>

      {/* Detailed Activity Breakdown Table */}
      <div className="bg-[#18212B] print-card p-5 rounded-2xl border border-[#232E3C] space-y-3">
        <h3 className="text-sm font-bold text-white">
          Rincian Aktivitas pada Periode ({startDate} s/d {endDate})
        </h3>
        {summary.acts.length === 0 ? (
          <p className="text-xs text-[#94A3B8] py-4 text-center">
            Tidak ada aktivitas olahraga yang tercatat pada rentang tanggal ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#232E3C] text-[#94A3B8]">
                  <th className="py-2 px-3">Tanggal</th>
                  <th className="py-2 px-3">Nama Aktivitas</th>
                  <th className="py-2 px-3">Jenis</th>
                  <th className="py-2 px-3">Durasi</th>
                  <th className="py-2 px-3">Jarak</th>
                  <th className="py-2 px-3">Kalori</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232E3C]">
                {summary.acts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2 px-3 text-white font-semibold">{a.date}</td>
                    <td className="py-2 px-3 text-white">{a.name}</td>
                    <td className="py-2 px-3 text-[#38BDF8] capitalize">{a.activityType}</td>
                    <td className="py-2 px-3 text-[#94A3B8]">{a.durationMinutes} mnt</td>
                    <td className="py-2 px-3 text-white">{a.distanceKm} km</td>
                    <td className="py-2 px-3 text-[#22C55E] font-bold">{a.caloriesBurned} kcal</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
