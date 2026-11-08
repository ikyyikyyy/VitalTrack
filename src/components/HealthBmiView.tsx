import React, { useState } from 'react';
import { 
  HeartPulse, 
  Weight, 
  Ruler, 
  TrendingDown, 
  Plus, 
  Trash2, 
  AlertCircle, 
  Calendar, 
  Info,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { HealthMetric, UserProfile } from '../types/index.ts';
import { calculateBMI } from '../utils/fitnessLogic.ts';

interface HealthBmiViewProps {
  currentUser: UserProfile;
  healthMetrics: HealthMetric[];
  onAddMetric: (metric: Omit<HealthMetric, 'id'>) => void;
  onDeleteMetric: (id: string) => void;
  onUpdateTargetWeight: (newTarget: number) => void;
}

export const HealthBmiView: React.FC<HealthBmiViewProps> = ({
  currentUser,
  healthMetrics,
  onAddMetric,
  onDeleteMetric,
  onUpdateTargetWeight,
}) => {
  const [inputWeight, setInputWeight] = useState<number>(currentUser.currentWeightKg || 68.5);
  const [inputHeight, setInputHeight] = useState<number>(currentUser.heightCm || 170);
  const [inputHeartRate, setInputHeartRate] = useState<number>(65);
  const [inputDate, setInputDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [inputNotes, setInputNotes] = useState<string>('');
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [newTargetInput, setNewTargetInput] = useState<number>(currentUser.targetWeightKg || 65);

  const latestMetric = healthMetrics[healthMetrics.length - 1];
  const currentWeight = latestMetric?.weightKg || currentUser.currentWeightKg || 68.5;
  const currentHeight = latestMetric?.heightCm || currentUser.heightCm || 170;
  const bmiAssessment = calculateBMI(currentWeight, currentHeight);

  // Form submit
  const handleSaveMetric = (e: React.FormEvent) => {
    e.preventDefault();
    const bmiVal = calculateBMI(Number(inputWeight), Number(inputHeight)).bmi;
    onAddMetric({
      userId: currentUser.id,
      date: inputDate,
      weightKg: Number(inputWeight),
      heightCm: Number(inputHeight),
      bmi: bmiVal,
      restingHeartRate: inputHeartRate ? Number(inputHeartRate) : undefined,
      notes: inputNotes || 'Pengukuran rutin',
    });
    setInputNotes('');
  };

  const handleSaveTarget = () => {
    onUpdateTargetWeight(newTargetInput);
    setIsEditingTarget(false);
  };

  // Sort metrics ascending for trend visualization
  const sortedMetrics = [...healthMetrics].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <HeartPulse className="w-6 h-6 text-[#22C55E]" />
            <span>Monitoring Kesehatan & Body Mass Index (BMI)</span>
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Pantau riwayat fluktuasi berat badan, kalkulasi BMI WHO, dan capaian target fisik ideal.
          </p>
        </div>
      </div>

      {/* Medical Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-[#18212B] border border-[#232E3C] flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-[#94A3B8] space-y-1">
          <span className="font-bold text-white block">Pemberitahuan Medis Resmi:</span>
          <p>
            Body Mass Index (BMI) adalah <strong>indikator skrining epidemiologis umum</strong> dari Organisasi Kesehatan Dunia (WHO). BMI tidak membedakan proporsi antara massa otot dan massa lemak tubuh (misalnya atlet berotot padat dapat memiliki skor BMI tinggi namun sangat sehat). Metrik ini <strong>bukan merupakan diagnosis medis klinis</strong>.
          </p>
        </div>
      </div>

      {/* Top 4 Health Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Weight */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-[#94A3B8]">Berat Badan Terkini</span>
            <Weight className="w-4 h-4 text-[#22C55E]" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {currentWeight} <span className="text-xs text-[#94A3B8] font-normal">kg</span>
          </div>
          <div className="text-xs text-[#94A3B8] mt-2">
            Tinggi Tubuh: <strong className="text-white">{currentHeight} cm</strong>
          </div>
        </div>

        {/* Target Weight */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-[#94A3B8]">Target Berat Badan</span>
            <TrendingDown className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <div className="text-3xl font-extrabold text-[#38BDF8]">
            {currentUser.targetWeightKg} <span className="text-xs text-[#94A3B8] font-normal">kg</span>
          </div>
          <div className="text-xs text-[#94A3B8] mt-2 flex items-center justify-between">
            <span>Selisih: {Math.abs(Math.round((currentWeight - currentUser.targetWeightKg) * 10) / 10)} kg</span>
            <button
              onClick={() => setIsEditingTarget(true)}
              className="text-[#38BDF8] hover:underline text-[11px]"
            >
              Ubah
            </button>
          </div>
        </div>

        {/* Current BMI */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-[#94A3B8]">Indeks Massa Tubuh (BMI)</span>
            <span 
              className="text-[10px] font-bold px-2 py-0.5 rounded-md"
              style={{ backgroundColor: `${bmiAssessment.color}20`, color: bmiAssessment.color }}
            >
              {bmiAssessment.category}
            </span>
          </div>
          <div className="text-3xl font-extrabold text-white">
            {bmiAssessment.bmi}
          </div>
          <div className="text-xs text-[#94A3B8] mt-2">
            Standar WHO (kg/m²)
          </div>
        </div>

        {/* Resting Heart Rate */}
        <div className="bg-[#18212B] p-4 rounded-2xl border border-[#232E3C]">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-[#94A3B8]">Detak Jantung Istirahat</span>
            <HeartPulse className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {latestMetric?.restingHeartRate || 62} <span className="text-xs text-[#94A3B8] font-normal">bpm</span>
          </div>
          <div className="text-xs text-[#22C55E] mt-2 font-semibold">
            Status: Kebugaran Optimal
          </div>
        </div>
      </div>

      {/* Target Weight Editor Modal */}
      {isEditingTarget && (
        <div className="p-4 rounded-2xl bg-[#121922] border border-[#38BDF8]/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-white font-medium">Ubah Target Berat Badan (kg):</span>
            <input
              type="number"
              step="0.5"
              value={newTargetInput}
              onChange={(e) => setNewTargetInput(Number(e.target.value))}
              className="w-24 bg-[#0B0F14] border border-[#232E3C] text-white text-xs rounded-lg px-2.5 py-1.5 focus:border-[#38BDF8]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditingTarget(false)}
              className="px-3 py-1.5 rounded-lg text-xs text-[#94A3B8] hover:text-white"
            >
              Batal
            </button>
            <button
              onClick={handleSaveTarget}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#38BDF8] text-[#0B0F14]"
            >
              Simpan Target
            </button>
          </div>
        </div>
      )}

      {/* WHO BMI Scale Visualizer */}
      <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C] space-y-3">
        <h2 className="text-sm font-bold text-white flex items-center justify-between">
          <span>Skala & Klasifikasi Body Mass Index (WHO)</span>
          <span className="text-xs text-[#94A3B8] font-mono">Rumus: Berat (kg) / (Tinggi (m))²</span>
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          {/* Underweight */}
          <div className={`p-3 rounded-xl border transition-all ${
            bmiAssessment.category === 'Kurus (Underweight)' 
              ? 'bg-sky-500/20 border-sky-400 ring-2 ring-sky-400/30' 
              : 'bg-[#121922] border-[#232E3C] opacity-70'
          }`}>
            <div className="text-xs font-bold text-sky-400">&lt; 18.5</div>
            <div className="text-xs font-semibold text-white mt-0.5">Kurus (Underweight)</div>
            <div className="text-[10px] text-[#94A3B8] mt-1">Perlu asupan kalori & nutrisi berimbang.</div>
          </div>

          {/* Normal */}
          <div className={`p-3 rounded-xl border transition-all ${
            bmiAssessment.category === 'Normal' 
              ? 'bg-emerald-500/20 border-emerald-400 ring-2 ring-emerald-400/30' 
              : 'bg-[#121922] border-[#232E3C] opacity-70'
          }`}>
            <div className="text-xs font-bold text-[#22C55E]">18.5 – 24.9</div>
            <div className="text-xs font-semibold text-white mt-0.5">Normal (Ideal)</div>
            <div className="text-[10px] text-[#94A3B8] mt-1">Rentang bobot fisik paling sehat.</div>
          </div>

          {/* Overweight */}
          <div className={`p-3 rounded-xl border transition-all ${
            bmiAssessment.category === 'Kelebihan Berat (Overweight)' 
              ? 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400/30' 
              : 'bg-[#121922] border-[#232E3C] opacity-70'
          }`}>
            <div className="text-xs font-bold text-amber-400">25.0 – 29.9</div>
            <div className="text-xs font-semibold text-white mt-0.5">Kelebihan Berat</div>
            <div className="text-[10px] text-[#94A3B8] mt-1">Tingkatkan kardio & aktivitas rutin.</div>
          </div>

          {/* Obese */}
          <div className={`p-3 rounded-xl border transition-all ${
            bmiAssessment.category === 'Obesitas (Obese)' 
              ? 'bg-red-500/20 border-red-400 ring-2 ring-red-400/30' 
              : 'bg-[#121922] border-[#232E3C] opacity-70'
          }`}>
            <div className="text-xs font-bold text-red-400">&ge; 30.0</div>
            <div className="text-xs font-semibold text-white mt-0.5">Obesitas</div>
            <div className="text-[10px] text-[#94A3B8] mt-1">Konsultasikan panduan gizi medis.</div>
          </div>
        </div>
      </div>

      {/* Weight Progress & Add Metric Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Timeline / Visual */}
        <div className="lg:col-span-2 bg-[#18212B] p-6 rounded-2xl border border-[#232E3C] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white">Tren Perkembangan Berat Badan</h2>
              <span className="text-xs text-[#94A3B8]">Target: {currentUser.targetWeightKg} kg</span>
            </div>

            {/* Visual Bar/Line Graph */}
            <div className="h-56 bg-[#121922] rounded-xl p-4 flex items-end justify-between gap-4 border border-[#232E3C]">
              {sortedMetrics.map((m, idx) => {
                const minScale = Math.min(...sortedMetrics.map(x => x.weightKg), currentUser.targetWeightKg) - 2;
                const maxScale = Math.max(...sortedMetrics.map(x => x.weightKg)) + 2;
                const range = maxScale - minScale || 1;
                const heightPct = Math.max(15, Math.min(100, Math.round(((m.weightKg - minScale) / range) * 100)));

                return (
                  <div key={m.id || idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                    <div className="text-[10px] font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      {m.weightKg} kg
                    </div>
                    <div className="w-full max-w-[40px] bg-[#0B0F14] rounded-t-lg h-full flex items-end p-0.5">
                      <div 
                        className="w-full bg-[#22C55E] rounded-t-md transition-all duration-500" 
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-[#94A3B8]">{m.date.split('-').slice(1).join('/')}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#94A3B8] pt-4 border-t border-[#232E3C] mt-4">
            <span>Status: Berat badan terkontrol dengan baik</span>
            <span className="text-[#22C55E] font-semibold">{sortedMetrics.length} Catatan Riwayat</span>
          </div>
        </div>

        {/* Add Measurement Form */}
        <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C]">
          <h2 className="text-base font-bold text-white mb-1">Catat Berat Badan Baru</h2>
          <p className="text-xs text-[#94A3B8] mb-4">Perbarui catatan timbangan terkini</p>

          <form onSubmit={handleSaveMetric} className="space-y-3.5">
            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1">Tanggal</label>
              <input
                type="date"
                required
                value={inputDate}
                onChange={(e) => setInputDate(e.target.value)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Berat (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={inputWeight}
                  onChange={(e) => setInputWeight(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1">Tinggi (cm)</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={inputHeight}
                  onChange={(e) => setInputHeight(Number(e.target.value))}
                  className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2.5 focus:border-[#22C55E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1">Denyut Nadi (bpm - opsional)</label>
              <input
                type="number"
                value={inputHeartRate}
                onChange={(e) => setInputHeartRate(Number(e.target.value))}
                placeholder="e.g. 62"
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#94A3B8] block mb-1">Catatan</label>
              <input
                type="text"
                value={inputNotes}
                onChange={(e) => setInputNotes(e.target.value)}
                placeholder="Sebelum sarapan, bangun tidur..."
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2 focus:border-[#22C55E] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] transition-all mt-2"
            >
              Simpan Pengukuran
            </button>
          </form>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-[#18212B] rounded-2xl border border-[#232E3C] overflow-hidden">
        <div className="p-4 border-b border-[#232E3C] flex justify-between items-center">
          <h2 className="text-sm font-bold text-white">Riwayat Pengukuran Tersimpan</h2>
          <span className="text-xs text-[#94A3B8]">{healthMetrics.length} total entri</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#121922] text-[11px] uppercase tracking-wider text-[#94A3B8] border-b border-[#232E3C]">
              <tr>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Berat Badan</th>
                <th className="py-3 px-4">Tinggi Badan</th>
                <th className="py-3 px-4">BMI</th>
                <th className="py-3 px-4">Kategori WHO</th>
                <th className="py-3 px-4">Heart Rate</th>
                <th className="py-3 px-4">Catatan</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232E3C]">
              {[...healthMetrics].reverse().map((m) => {
                const bAssessment = calculateBMI(m.weightKg, m.heightCm);
                return (
                  <tr key={m.id} className="hover:bg-[#121922]/60 transition-colors">
                    <td className="py-3 px-4 text-xs text-[#94A3B8]">{m.date}</td>
                    <td className="py-3 px-4 text-xs font-bold text-white">{m.weightKg} kg</td>
                    <td className="py-3 px-4 text-xs text-[#94A3B8]">{m.heightCm} cm</td>
                    <td className="py-3 px-4 text-xs font-bold text-[#38BDF8]">{bAssessment.bmi}</td>
                    <td className="py-3 px-4 text-xs">
                      <span 
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-md"
                        style={{ backgroundColor: `${bAssessment.color}15`, color: bAssessment.color }}
                      >
                        {bAssessment.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#94A3B8]">
                      {m.restingHeartRate ? `${m.restingHeartRate} bpm` : '-'}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#94A3B8]">{m.notes || '-'}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          if (confirm(`Hapus catatan pengukuran tanggal ${m.date}?`)) {
                            onDeleteMetric(m.id);
                          }
                        }}
                        className="p-1.5 text-[#94A3B8] hover:text-red-400 rounded-lg hover:bg-[#121922]"
                        title="Hapus"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
