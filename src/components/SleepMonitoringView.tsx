import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineElement,
  LineController,
  PointElement,
  Tooltip,
  Filler,
} from 'chart.js';
import {
  Moon,
  Plus,
  Edit3,
  Trash2,
  Target,
  Clock,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { SleepRecord, SleepQualityLabel } from '../types/index.ts';
import {
  calculateSleepDurationMinutes,
  calculateSleepConsistency,
  formatDurationHoursMins,
  calculateGoalProgress,
} from '../utils/fitnessLogic.ts';

Chart.register(
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineElement,
  LineController,
  PointElement,
  Tooltip,
  Filler
);

interface SleepMonitoringViewProps {
  userId: string;
  sleepRecords: SleepRecord[];
  dailySleepGoalHours: number;
  onSaveSleep: (
    rec: Omit<SleepRecord, 'id' | 'createdAt' | 'durationMinutes'> & {
      id?: string;
      durationMinutes?: number;
    }
  ) => void;
  onDeleteSleep: (id: string) => void;
  onUpdateSleepGoal: (hours: number) => void;
}

const QUALITY_MAP: Record<SleepQualityLabel, { score: number; label: string; color: string }> = {
  Poor: { score: 2, label: 'Kurang (Poor)', color: '#EF4444' },
  Fair: { score: 3, label: 'Cukup (Fair)', color: '#F59E0B' },
  Good: { score: 4, label: 'Baik (Good)', color: '#38BDF8' },
  Excellent: { score: 5, label: 'Sangat Baik (Excellent)', color: '#22C55E' },
};

export const SleepMonitoringView: React.FC<SleepMonitoringViewProps> = ({
  userId,
  sleepRecords,
  dailySleepGoalHours,
  onSaveSleep,
  onDeleteSleep,
  onUpdateSleepGoal,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState(todayStr);
  const [bedtime, setBedtime] = useState('22:30');
  const [wakeTime, setWakeTime] = useState('06:30');
  const [quality, setQuality] = useState<SleepQualityLabel>('Good');
  const [notes, setNotes] = useState('');
  const [chartRange, setChartRange] = useState<'weekly' | 'monthly'>('weekly');
  const [goalInput, setGoalInput] = useState(dailySleepGoalHours || 8);

  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  const previewDurationMin = useMemo(
    () => calculateSleepDurationMinutes(bedtime, wakeTime),
    [bedtime, wakeTime]
  );

  const latestSleep = sleepRecords[0];
  const avgDurationMin = useMemo(() => {
    if (sleepRecords.length === 0) return 0;
    return Math.round(
      sleepRecords.reduce((s, r) => s + r.durationMinutes, 0) / sleepRecords.length
    );
  }, [sleepRecords]);

  const consistencyScore = useMemo(
    () => calculateSleepConsistency(sleepRecords.slice(0, 14)),
    [sleepRecords]
  );

  const goalProgress = useMemo(() => {
    const latestMin = latestSleep ? latestSleep.durationMinutes : 0;
    return calculateGoalProgress(latestMin, (dailySleepGoalHours || 8) * 60);
  }, [latestSleep, dailySleepGoalHours]);

  // Render Weekly / Monthly Sleep Chart
  useEffect(() => {
    if (!chartCanvasRef.current) return;
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const sliceCount = chartRange === 'weekly' ? 7 : 30;
    const sortedAsc = [...sleepRecords]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-sliceCount);

    const labels = sortedAsc.length > 0 ? sortedAsc.map((r) => r.date.slice(5)) : ['Belum ada data'];
    const hoursData =
      sortedAsc.length > 0
        ? sortedAsc.map((r) => Math.round((r.durationMinutes / 60) * 10) / 10)
        : [0];

    chartInstanceRef.current = new Chart(chartCanvasRef.current, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Durasi Tidur (Jam)',
            data: hoursData,
            backgroundColor: 'rgba(56, 189, 248, 0.7)',
            borderColor: '#38BDF8',
            borderWidth: 1,
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          x: {
            ticks: { color: '#94A3B8', font: { size: 11 } },
            grid: { display: false },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 10,
            ticks: { color: '#94A3B8', font: { size: 11 } },
            grid: { color: 'rgba(148, 163, 184, 0.1)' },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, [sleepRecords, chartRange]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSleep({
      id: editingId || undefined,
      userId,
      date,
      bedtime,
      wakeTime,
      durationMinutes: previewDurationMin,
      quality,
      qualityScore: QUALITY_MAP[quality].score,
      notes: notes.trim(),
    });
    setEditingId(null);
    setNotes('');
  };

  const handleEdit = (rec: SleepRecord) => {
    setEditingId(rec.id);
    setDate(rec.date);
    setBedtime(rec.bedtime);
    setWakeTime(rec.wakeTime);
    setQuality(rec.quality);
    setNotes(rec.notes || '');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Moon className="w-6 h-6 text-[#38BDF8]" />
            <span>Sleep Monitoring (Pemantauan Tidur)</span>
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Catat jam tidur, waktu bangun, kualitas istirahat, dan pantau konsistensi tidur Anda.
          </p>
        </div>

        {/* Daily Sleep Goal Quick Control */}
        <div className="flex items-center gap-2 bg-[#18212B] px-3.5 py-2 rounded-xl border border-[#232E3C]">
          <Target className="w-4 h-4 text-[#22C55E]" />
          <span className="text-xs text-[#94A3B8]">Target Tidur:</span>
          <input
            type="number"
            min={4}
            max={12}
            step={0.5}
            value={goalInput}
            onChange={(e) => setGoalInput(Number(e.target.value))}
            className="w-14 bg-[#121922] border border-[#232E3C] text-white text-xs rounded-lg px-2 py-1 text-center"
          />
          <span className="text-xs text-[#94A3B8]">jam</span>
          <button
            type="button"
            onClick={() => onUpdateSleepGoal(goalInput)}
            className="px-2.5 py-1 rounded-lg bg-[#22C55E] text-[#0B0F14] text-xs font-bold"
          >
            Simpan
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Tidur Terakhir</div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {latestSleep ? formatDurationHoursMins(latestSleep.durationMinutes) : '0j 0m'}
          </div>
          <div className="text-[11px] text-[#38BDF8] mt-1">
            {latestSleep ? `${latestSleep.date} (${latestSleep.quality})` : 'Belum ada catatan'}
          </div>
        </div>

        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Rata-rata Durasi Tidur</div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {formatDurationHoursMins(avgDurationMin)}
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">
            Dari {sleepRecords.length} malam tercatat
          </div>
        </div>

        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Skor Konsistensi Tidur</div>
          <div className="text-2xl font-extrabold text-[#22C55E] mt-1">{consistencyScore}%</div>
          <div className="text-[11px] text-[#94A3B8] mt-1">Keteraturan durasi istirahat</div>
        </div>

        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Progres Target ({dailySleepGoalHours} Jam)</div>
          <div className="text-2xl font-extrabold text-[#38BDF8] mt-1">{goalProgress}%</div>
          <div className="w-full h-1.5 bg-[#121922] rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-[#38BDF8] rounded-full transition-all"
              style={{ width: `${goalProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Form + Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Input */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#232E3C] pb-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#22C55E]" />
              <span>{editingId ? 'Edit Catatan Tidur' : 'Tambah Catatan Tidur'}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="text-xs text-[#94A3B8] hover:text-white"
              >
                Batal Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Tanggal Tidur</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Kualitas Tidur</label>
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value as SleepQualityLabel)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              >
                <option value="Excellent">Sangat Baik (Excellent)</option>
                <option value="Good">Baik (Good)</option>
                <option value="Fair">Cukup (Fair)</option>
                <option value="Poor">Kurang (Poor)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Waktu Mulai Tidur</label>
              <input
                type="time"
                required
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Waktu Bangun</label>
              <input
                type="time"
                required
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#121922] border border-[#232E3C] flex items-center justify-between text-xs">
            <span className="text-[#94A3B8] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Estimasi Durasi Tidur:</span>
            </span>
            <span className="font-bold text-[#22C55E]">
              {formatDurationHoursMins(previewDurationMin)}
            </span>
          </div>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Catatan Tidur (Opsional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Tidur nyenyak setelah lari sore"
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#22C55E] text-[#0B0F14] font-bold text-xs hover:bg-[#16A34A] transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{editingId ? 'Simpan Perubahan' : 'Simpan Catatan Tidur'}</span>
          </button>

          <div className="flex items-start gap-2 text-[11px] text-[#94A3B8] pt-1">
            <Info className="w-3.5 h-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
            <span>
              Data tidur dihitung dari input manual waktu tidur dan bangun Anda tanpa mengklaim sensor tahapan tidur otomatis.
            </span>
          </div>
        </form>

        {/* Sleep Chart */}
        <div className="lg:col-span-7 bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white">Grafik Durasi Tidur</h2>
              <p className="text-xs text-[#94A3B8]">Perbandingan jam tidur per malam</p>
            </div>
            <div className="flex items-center gap-1 bg-[#121922] p-1 rounded-xl border border-[#232E3C]">
              <button
                type="button"
                onClick={() => setChartRange('weekly')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  chartRange === 'weekly' ? 'bg-[#38BDF8] text-[#0B0F14]' : 'text-[#94A3B8]'
                }`}
              >
                7 Hari
              </button>
              <button
                type="button"
                onClick={() => setChartRange('monthly')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  chartRange === 'monthly' ? 'bg-[#38BDF8] text-[#0B0F14]' : 'text-[#94A3B8]'
                }`}
              >
                30 Hari
              </button>
            </div>
          </div>

          <div className="h-60 w-full">
            <canvas ref={chartCanvasRef} />
          </div>
        </div>
      </div>

      {/* Sleep History Table */}
      <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-4">
        <h2 className="text-sm font-bold text-white">Riwayat Catatan Tidur</h2>

        {sleepRecords.length === 0 ? (
          <p className="text-xs text-[#94A3B8] py-6 text-center">
            Belum ada catatan tidur. Tambahkan jam tidur pertama Anda melalui formulir di atas.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#232E3C] text-[#94A3B8]">
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Jam Tidur - Bangun</th>
                  <th className="py-2.5 px-3">Durasi</th>
                  <th className="py-2.5 px-3">Kualitas</th>
                  <th className="py-2.5 px-3">Catatan</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232E3C]">
                {sleepRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#121922]/60">
                    <td className="py-2.5 px-3 font-semibold text-white">{rec.date}</td>
                    <td className="py-2.5 px-3 text-[#94A3B8]">
                      {rec.bedtime} → {rec.wakeTime}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-[#38BDF8]">
                      {formatDurationHoursMins(rec.durationMinutes)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className="font-semibold"
                        style={{ color: QUALITY_MAP[rec.quality]?.color || '#22C55E' }}
                      >
                        {QUALITY_MAP[rec.quality]?.label || rec.quality}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#94A3B8]">{rec.notes || '-'}</td>
                    <td className="py-2.5 px-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(rec)}
                        className="p-1.5 rounded-lg bg-[#121922] text-[#38BDF8] hover:bg-[#38BDF8]/20"
                        title="Edit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSleep(rec.id)}
                        className="p-1.5 rounded-lg bg-[#121922] text-red-400 hover:bg-red-500/20"
                        title="Hapus"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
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
