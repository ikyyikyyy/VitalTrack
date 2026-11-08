import React, { useState } from 'react';
import { 
  Calculator, 
  Flame, 
  AlertCircle, 
  Dumbbell, 
  CheckCircle2, 
  Plus, 
  Info,
  Clock,
  Weight
} from 'lucide-react';
import { UserProfile, Activity } from '../types/index.ts';
import { calculateMETCalories, MET_VALUES } from '../utils/fitnessLogic.ts';

interface CalorieCalculatorViewProps {
  currentUser: UserProfile;
  onSaveAsActivity: (act: Omit<Activity, 'id' | 'createdAt'>) => void;
}

export const CalorieCalculatorView: React.FC<CalorieCalculatorViewProps> = ({
  currentUser,
  onSaveAsActivity,
}) => {
  const [selectedKey, setSelectedKey] = useState<string>('running_moderate');
  const [weightKg, setWeightKg] = useState<number>(currentUser.currentWeightKg || 68.5);
  const [durationMin, setDurationMin] = useState<number>(30);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const selectedActivity = MET_VALUES[selectedKey] || MET_VALUES['running_moderate'];
  const met = selectedActivity.met;

  // Formula: (MET * 3.5 * Weight) / 200 * Duration
  const caloriesBurned = calculateMETCalories(met, weightKg, durationMin);

  const handleSaveDirectly = () => {
    onSaveAsActivity({
      userId: currentUser.id,
      name: `${selectedActivity.label}`,
      activityType: (selectedActivity.category.toLowerCase() as any) || 'workout',
      date: new Date().toISOString().split('T')[0],
      durationMinutes: durationMin,
      distanceKm: selectedActivity.category === 'Running' ? Math.round((durationMin / 6) * 10) / 10 : 0,
      steps: selectedActivity.category === 'Running' ? durationMin * 150 : 0,
      caloriesBurned: caloriesBurned,
      averageSpeedKmh: 0,
      notes: `Dihitung menggunakan Kalkulator MET VitalTrack (${met} MET, ${weightKg} kg, ${durationMin} menit).`,
      hasGps: false,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Calculator className="w-6 h-6 text-[#22C55E]" />
          <span>Kalkulator Estimasi Kalori Terbakar (MET)</span>
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">
          Gunakan standar ilmiah <em>Metabolic Equivalent of Task</em> untuk memprediksi pengeluaran energi tubuh secara presisi.
        </p>
      </div>

      {/* Medical Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-[#18212B] border border-[#232E3C] flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-[#94A3B8] space-y-1">
          <span className="font-bold text-white block">Catatan Medis & Estimasi Ilmiah:</span>
          <p>
            Hasil perhitungan ini adalah <strong>estimasi matematis berbasis koefisien MET</strong> (Compendium of Physical Activities). Hasil ini <strong>bukan merupakan pengukuran laboratorium atau diagnosis medis</strong>. Kalori nyata yang dibakar bervariasi bergantung pada denyut jantung, rasio massa otot, genetika metabolisme, dan tingkat kebugaran individual.
          </p>
        </div>
      </div>

      {/* Calculator Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Parameters Card */}
        <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C] space-y-5">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-[#22C55E]" />
            <span>Parameter Latihan Fisik</span>
          </h2>

          {/* Activity Selector */}
          <div>
            <label className="text-xs font-semibold text-[#94A3B8] block mb-1.5">
              Jenis Olahraga & Intensitas
            </label>
            <select
              value={selectedKey}
              onChange={(e) => setSelectedKey(e.target.value)}
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3.5 py-3 focus:border-[#22C55E] focus:outline-none"
            >
              {Object.entries(MET_VALUES).map(([k, item]) => (
                <option key={k} value={k}>
                  {item.label} (MET: {item.met})
                </option>
              ))}
            </select>
            <div className="flex justify-between items-center text-[11px] text-[#94A3B8] mt-1.5 px-1">
              <span>Kategori: <strong className="text-white">{selectedActivity.category}</strong></span>
              <span className="text-[#38BDF8] font-mono">Koefisien MET: {met}</span>
            </div>
          </div>

          {/* Body Weight Input */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-[#94A3B8] flex items-center gap-1.5">
                <Weight className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Berat Badan (kg)</span>
              </label>
              <button
                type="button"
                onClick={() => setWeightKg(currentUser.currentWeightKg || 68.5)}
                className="text-[10px] text-[#22C55E] hover:underline"
              >
                Gunakan Profil ({currentUser.currentWeightKg} kg)
              </button>
            </div>
            <input
              type="number"
              step="0.1"
              min="30"
              max="250"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-sm font-semibold rounded-xl px-3.5 py-2.5 focus:border-[#22C55E] focus:outline-none"
            />
          </div>

          {/* Duration Slider / Input */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-[#94A3B8] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Durasi Olahraga (menit)</span>
              </label>
              <span className="text-xs font-bold text-white">{durationMin} menit</span>
            </div>
            <input
              type="range"
              min="5"
              max="180"
              step="5"
              value={durationMin}
              onChange={(e) => setDurationMin(Number(e.target.value))}
              className="w-full accent-[#22C55E] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#94A3B8] mt-1">
              <span>5 mnt</span>
              <span>30 mnt</span>
              <span>60 mnt</span>
              <span>120 mnt</span>
              <span>180 mnt</span>
            </div>
          </div>
        </div>

        {/* Output & Formula Breakdown Card */}
        <div className="bg-[#18212B] p-6 rounded-2xl border border-[#232E3C] flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs uppercase font-bold text-[#22C55E] tracking-wider">
              Estimasi Pengeluaran Energi
            </span>

            {/* Big Calorie Box */}
            <div className="p-6 rounded-2xl bg-[#0B0F14] border border-[#232E3C] text-center my-4">
              <div className="flex items-center justify-center gap-1 text-[#22C55E] mb-1">
                <Flame className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Total Kalori Terbakar</span>
              </div>
              <div className="text-5xl font-black text-white tracking-tight">
                {caloriesBurned}
              </div>
              <div className="text-xs text-[#94A3B8] mt-1">Kilokalori (kcal)</div>
            </div>

            {/* Breakdown Table */}
            <div className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C] text-xs space-y-2">
              <div className="flex justify-between text-[#94A3B8]">
                <span>Aktivitas Terpilih:</span>
                <span className="text-white font-medium">{selectedActivity.label}</span>
              </div>
              <div className="flex justify-between text-[#94A3B8]">
                <span>Intensitas MET:</span>
                <span className="text-[#38BDF8] font-semibold">{met} MET</span>
              </div>
              <div className="flex justify-between text-[#94A3B8]">
                <span>Berat Digunakan:</span>
                <span className="text-white font-medium">{weightKg} kg</span>
              </div>
              <div className="flex justify-between text-[#94A3B8]">
                <span>Durasi:</span>
                <span className="text-white font-medium">{durationMin} menit</span>
              </div>
            </div>

            {/* Formula Detail */}
            <div className="p-3 rounded-xl bg-[#0B0F14] border border-[#232E3C] text-[11px] text-[#94A3B8] mt-3">
              <div className="font-semibold text-white mb-1">Rincian Perhitungan Rumus:</div>
              <code className="text-[#22C55E] block font-mono text-xs">
                ({met} × 3.5 × {weightKg} kg / 200) × {durationMin} mnt = {caloriesBurned} kcal
              </code>
            </div>
          </div>

          {/* Action button: Save as Activity */}
          <div>
            {saveSuccess ? (
              <div className="w-full py-3 rounded-xl text-xs font-bold bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/40 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Berhasil Disimpan ke Riwayat Aktivitas!</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSaveDirectly}
                className="w-full py-3 rounded-xl text-xs font-bold bg-[#22C55E] text-[#0B0F14] hover:bg-[#16A34A] transition-all flex items-center justify-center gap-2 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan Langsung ke Aktivitas Saya</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
