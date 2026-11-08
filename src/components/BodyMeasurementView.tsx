import React, { useState, useEffect, useRef } from 'react';
import {
  Chart,
  CategoryScale,
  LinearScale,
  LineElement,
  LineController,
  PointElement,
  Tooltip,
  Filler,
} from 'chart.js';
import { Ruler, Plus, Trash2, Edit3, CheckCircle2, ArrowRight } from 'lucide-react';
import { BodyMeasurement, UserProfile } from '../types/index.ts';

Chart.register(
  CategoryScale,
  LinearScale,
  LineElement,
  LineController,
  PointElement,
  Tooltip,
  Filler
);

interface BodyMeasurementViewProps {
  currentUser: UserProfile;
  measurements: BodyMeasurement[];
  onSaveMeasurement: (m: Omit<BodyMeasurement, 'id' | 'createdAt'> & { id?: string }) => void;
  onDeleteMeasurement: (id: string) => void;
}

export const BodyMeasurementView: React.FC<BodyMeasurementViewProps> = ({
  currentUser,
  measurements,
  onSaveMeasurement,
  onDeleteMeasurement,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState(todayStr);
  const [weightKg, setWeightKg] = useState<number>(currentUser.currentWeightKg || 65);
  const [heightCm, setHeightCm] = useState<number>(currentUser.heightCm || 170);
  const [waistCm, setWaistCm] = useState<string>('');
  const [chestCm, setChestCm] = useState<string>('');
  const [armCm, setArmCm] = useState<string>('');
  const [thighCm, setThighCm] = useState<string>('');
  const [notes, setNotes] = useState('');

  const chartRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstRef = useRef<Chart | null>(null);

  const firstRecord = measurements[0];
  const latestRecord = measurements[measurements.length - 1];

  useEffect(() => {
    if (!chartRef.current) return;
    if (chartInstRef.current) chartInstRef.current.destroy();

    const labels =
      measurements.length > 0 ? measurements.map((m) => m.date.slice(5)) : ['Awal'];
    const weights =
      measurements.length > 0
        ? measurements.map((m) => m.weightKg)
        : [currentUser.currentWeightKg];
    const waists =
      measurements.length > 0 ? measurements.map((m) => m.waistCm ?? null) : [null];

    chartInstRef.current = new Chart(chartRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Berat Badan (kg)',
            data: weights,
            borderColor: '#22C55E',
            backgroundColor: 'rgba(34, 197, 94, 0.15)',
            tension: 0.35,
            fill: true,
          },
          {
            label: 'Lingkar Pinggang (cm)',
            data: waists,
            borderColor: '#38BDF8',
            backgroundColor: 'transparent',
            tension: 0.35,
            spanGaps: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: { color: '#94A3B8', font: { size: 11 } },
            grid: { display: false },
          },
          y: {
            ticks: { color: '#94A3B8', font: { size: 11 } },
            grid: { color: 'rgba(148, 163, 184, 0.1)' },
          },
        },
      },
    });

    return () => {
      if (chartInstRef.current) chartInstRef.current.destroy();
    };
  }, [measurements, currentUser.currentWeightKg]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveMeasurement({
      id: editingId || undefined,
      userId: currentUser.id,
      date,
      weightKg: Number(weightKg) || currentUser.currentWeightKg,
      heightCm: Number(heightCm) || currentUser.heightCm,
      waistCm: waistCm ? Number(waistCm) : undefined,
      chestCm: chestCm ? Number(chestCm) : undefined,
      armCm: armCm ? Number(armCm) : undefined,
      thighCm: thighCm ? Number(thighCm) : undefined,
      notes: notes.trim() || undefined,
    });
    setEditingId(null);
    setNotes('');
  };

  const handleEdit = (m: BodyMeasurement) => {
    setEditingId(m.id);
    setDate(m.date);
    setWeightKg(m.weightKg);
    setHeightCm(m.heightCm);
    setWaistCm(m.waistCm ? String(m.waistCm) : '');
    setChestCm(m.chestCm ? String(m.chestCm) : '');
    setArmCm(m.armCm ? String(m.armCm) : '');
    setThighCm(m.thighCm ? String(m.thighCm) : '');
    setNotes(m.notes || '');
  };

  const formatDelta = (initial?: number, latest?: number, unit = 'cm') => {
    if (initial === undefined || latest === undefined) return '-';
    const diff = Math.round((latest - initial) * 10) / 10;
    if (diff === 0) return `0 ${unit} (Stabil)`;
    return `${diff > 0 ? `+${diff}` : diff} ${unit}`;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Ruler className="w-6 h-6 text-[#22C55E]" />
          <span>Body Measurement (Pengukuran Tubuh)</span>
        </h1>
        <p className="text-xs text-[#94A3B8] mt-1">
          Pantau perkembangan berat badan, tinggi, lingkar pinggang, dada, lengan, dan paha dalam satuan metrik (kg & cm).
        </p>
      </div>

      {/* Comparison Cards Over Time */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Berat Badan vs Target</div>
          <div className="text-xl font-extrabold text-white mt-1">
            {latestRecord?.weightKg ?? currentUser.currentWeightKg} kg
          </div>
          <div className="text-[11px] text-[#22C55E] mt-1">
            Target: {currentUser.targetWeightKg} kg (Δ{' '}
            {formatDelta(firstRecord?.weightKg, latestRecord?.weightKg, 'kg')})
          </div>
        </div>

        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Lingkar Pinggang</div>
          <div className="text-xl font-extrabold text-[#38BDF8] mt-1">
            {latestRecord?.waistCm ? `${latestRecord.waistCm} cm` : '-'}
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">
            Perubahan: {formatDelta(firstRecord?.waistCm, latestRecord?.waistCm)}
          </div>
        </div>

        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Lingkar Dada & Lengan</div>
          <div className="text-xl font-extrabold text-white mt-1">
            {latestRecord?.chestCm ? `${latestRecord.chestCm} cm` : '-'} /{' '}
            {latestRecord?.armCm ? `${latestRecord.armCm} cm` : '-'}
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">Dada / Lengan Terakhir</div>
        </div>

        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Lingkar Paha</div>
          <div className="text-xl font-extrabold text-white mt-1">
            {latestRecord?.thighCm ? `${latestRecord.thighCm} cm` : '-'}
          </div>
          <div className="text-[11px] text-[#94A3B8] mt-1">
            Perubahan: {formatDelta(firstRecord?.thighCm, latestRecord?.thighCm)}
          </div>
        </div>
      </div>

      {/* Form + Progress Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-3.5"
        >
          <div className="flex items-center justify-between border-b border-[#232E3C] pb-2.5">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#22C55E]" />
              <span>{editingId ? 'Edit Pengukuran Tubuh' : 'Catat Pengukuran Baru'}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="text-xs text-[#94A3B8] hover:text-white"
              >
                Batal
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-[11px] text-[#94A3B8] block mb-1">Tanggal</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-2.5 py-2"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#94A3B8] block mb-1">Berat (kg)</label>
              <input
                type="number"
                step="0.1"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-2.5 py-2"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#94A3B8] block mb-1">Tinggi (cm)</label>
              <input
                type="number"
                step="0.5"
                required
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-2.5 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-[#94A3B8] block mb-1">Lingkar Pinggang (cm)</label>
              <input
                type="number"
                step="0.5"
                value={waistCm}
                onChange={(e) => setWaistCm(e.target.value)}
                placeholder="Contoh: 78"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#94A3B8] block mb-1">Lingkar Dada (cm)</label>
              <input
                type="number"
                step="0.5"
                value={chestCm}
                onChange={(e) => setChestCm(e.target.value)}
                placeholder="Contoh: 96"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#94A3B8] block mb-1">Lingkar Lengan (cm)</label>
              <input
                type="number"
                step="0.5"
                value={armCm}
                onChange={(e) => setArmCm(e.target.value)}
                placeholder="Contoh: 33"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#94A3B8] block mb-1">Lingkar Paha (cm)</label>
              <input
                type="number"
                step="0.5"
                value={thighCm}
                onChange={(e) => setThighCm(e.target.value)}
                placeholder="Contoh: 54"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] text-[#94A3B8] block mb-1">Catatan</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Pengukuran pagi hari"
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#22C55E] text-[#0B0F14] font-bold text-xs hover:bg-[#16A34A] flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{editingId ? 'Simpan Perubahan' : 'Simpan Pengukuran'}</span>
          </button>
        </form>

        <div className="lg:col-span-7 bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">Grafik Progres Berat & Lingkar Pinggang</h2>
            <p className="text-xs text-[#94A3B8]">Tren perubahan komposisi tubuh dari waktu ke waktu</p>
          </div>
          <div className="h-64 w-full mt-4">
            <canvas ref={chartRef} />
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-4">
        <h2 className="text-sm font-bold text-white">Riwayat Pengukuran Tubuh</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#232E3C] text-[#94A3B8]">
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Berat / Tinggi</th>
                <th className="py-2.5 px-3">Pinggang</th>
                <th className="py-2.5 px-3">Dada</th>
                <th className="py-2.5 px-3">Lengan</th>
                <th className="py-2.5 px-3">Paha</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232E3C]">
              {[...measurements].reverse().map((m) => (
                <tr key={m.id} className="hover:bg-[#121922]/60">
                  <td className="py-2.5 px-3 font-semibold text-white">{m.date}</td>
                  <td className="py-2.5 px-3 text-[#22C55E] font-bold">
                    {m.weightKg} kg • {m.heightCm} cm
                  </td>
                  <td className="py-2.5 px-3 text-white">{m.waistCm ? `${m.waistCm} cm` : '-'}</td>
                  <td className="py-2.5 px-3 text-white">{m.chestCm ? `${m.chestCm} cm` : '-'}</td>
                  <td className="py-2.5 px-3 text-white">{m.armCm ? `${m.armCm} cm` : '-'}</td>
                  <td className="py-2.5 px-3 text-white">{m.thighCm ? `${m.thighCm} cm` : '-'}</td>
                  <td className="py-2.5 px-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(m)}
                      className="p-1.5 rounded-lg bg-[#121922] text-[#38BDF8]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMeasurement(m.id)}
                      className="p-1.5 rounded-lg bg-[#121922] text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
