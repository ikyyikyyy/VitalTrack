import React, { useState, useMemo } from 'react';
import {
  BatteryCharging,
  Heart,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { RecoveryRecord } from '../types/index.ts';
import { calculateRecoveryAssessment } from '../utils/fitnessLogic.ts';

interface RecoveryMonitoringViewProps {
  userId: string;
  recoveryRecords: RecoveryRecord[];
  onSaveRecovery: (
    rec: Omit<
      RecoveryRecord,
      'id' | 'createdAt' | 'recoveryScore' | 'statusLabel' | 'recommendation'
    >
  ) => void;
  onDeleteRecovery: (id: string) => void;
}

export const RecoveryMonitoringView: React.FC<RecoveryMonitoringViewProps> = ({
  userId,
  recoveryRecords,
  onSaveRecovery,
  onDeleteRecovery,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [date, setDate] = useState(todayStr);
  const [restingHeartRate, setRestingHeartRate] = useState<number>(62);
  const [fatigueLevel, setFatigueLevel] = useState<number>(2);
  const [muscleSoreness, setMuscleSoreness] = useState<number>(2);
  const [energyLevel, setEnergyLevel] = useState<number>(4);
  const [notes, setNotes] = useState('');

  const liveAssessment = useMemo(
    () =>
      calculateRecoveryAssessment({
        restingHeartRate,
        fatigueLevel,
        muscleSoreness,
        energyLevel,
      }),
    [restingHeartRate, fatigueLevel, muscleSoreness, energyLevel]
  );

  const latestRecord = recoveryRecords[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveRecovery({
      userId,
      date,
      restingHeartRate: Number(restingHeartRate) || 65,
      fatigueLevel,
      muscleSoreness,
      energyLevel,
      notes: notes.trim(),
    });
    setNotes('');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <BatteryCharging className="w-6 h-6 text-[#22C55E]" />
          <span>Recovery Monitoring (Pemulihan & Kesiapan Tubuh)</span>
        </h1>
        <p className="text-xs text-[#94A3B8] mt-1">
          Evaluasi kesiapan fisik harian berdasarkan detak jantung istirahat, tingkat kelelahan, nyeri otot, dan energi.
        </p>
      </div>

      {/* Non-Medical Disclaimer Banner */}
      <div className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C] flex items-start gap-2.5 text-xs text-[#94A3B8]">
        <AlertCircle className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
        <span>
          <strong className="text-white">Catatan Non-Medis:</strong> Skor pemulihan dan saran istirahat di halaman ini bersifat panduan kebugaran umum berdasarkan input subjektif Anda, bukan diagnosis medis.
        </span>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Skor Pemulihan Terakhir</div>
          <div className="text-3xl font-extrabold text-[#22C55E] mt-1">
            {latestRecord ? `${latestRecord.recoveryScore}/100` : `${liveAssessment.score}/100`}
          </div>
          <div className="text-xs font-semibold text-white mt-1">
            Status: {latestRecord ? latestRecord.statusLabel : liveAssessment.statusLabel}
          </div>
        </div>

        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8] flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-red-400" />
            <span>Resting Heart Rate (RHR)</span>
          </div>
          <div className="text-3xl font-extrabold text-white mt-1">
            {latestRecord ? latestRecord.restingHeartRate : restingHeartRate}{' '}
            <span className="text-sm font-normal text-[#94A3B8]">bpm</span>
          </div>
          <div className="text-xs text-[#94A3B8] mt-1">Detak jantung saat istirahat</div>
        </div>

        <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C]">
          <div className="text-xs text-[#94A3B8]">Saran Kesiapan Hari Ini</div>
          <p className="text-xs text-white leading-relaxed mt-2">
            {latestRecord ? latestRecord.recommendation : liveAssessment.recommendation}
          </p>
        </div>
      </div>

      {/* Form & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-4"
        >
          <h2 className="text-sm font-bold text-white border-b border-[#232E3C] pb-2.5 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#22C55E]" />
            <span>Input Kondisi Pemulihan Harian</span>
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Tanggal</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs text-[#94A3B8] block mb-1">Resting HR (bpm)</label>
              <input
                type="number"
                min={35}
                max={130}
                required
                value={restingHeartRate}
                onChange={(e) => setRestingHeartRate(Number(e.target.value))}
                className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
              />
            </div>
          </div>

          {/* Sliders 1 to 5 */}
          <div className="space-y-3 pt-1">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#94A3B8]">Tingkat Kelelahan (Fatigue 1–5)</span>
                <span className="font-bold text-white">{fatigueLevel} / 5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={fatigueLevel}
                onChange={(e) => setFatigueLevel(Number(e.target.value))}
                className="w-full accent-[#22C55E]"
              />
              <div className="flex justify-between text-[10px] text-[#94A3B8]">
                <span>1: Sangat Segar</span>
                <span>5: Sangat Lelah</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#94A3B8]">Nyeri Otot / DOMS (Soreness 1–5)</span>
                <span className="font-bold text-white">{muscleSoreness} / 5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={muscleSoreness}
                onChange={(e) => setMuscleSoreness(Number(e.target.value))}
                className="w-full accent-[#38BDF8]"
              />
              <div className="flex justify-between text-[10px] text-[#94A3B8]">
                <span>1: Tidak Nyeri</span>
                <span>5: Sangat Nyeri</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#94A3B8]">Tingkat Energi (Energy 1–5)</span>
                <span className="font-bold text-white">{energyLevel} / 5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={energyLevel}
                onChange={(e) => setEnergyLevel(Number(e.target.value))}
                className="w-full accent-[#22C55E]"
              />
              <div className="flex justify-between text-[10px] text-[#94A3B8]">
                <span>1: Sangat Rendah</span>
                <span>5: Sangat Berenergi</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#121922] border border-[#232E3C] text-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[#94A3B8]">Estimasi Skor Kesiapan:</span>
              <span className="font-extrabold text-[#22C55E]">
                {liveAssessment.score}/100 ({liveAssessment.statusLabel})
              </span>
            </div>
            <p className="text-[11px] text-[#94A3B8]">{liveAssessment.recommendation}</p>
          </div>

          <div>
            <label className="text-xs text-[#94A3B8] block mb-1">Catatan Pemulihan</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Foam rolling 15 menit setelah leg day"
              className="w-full bg-[#121922] border border-[#232E3C] text-white text-xs rounded-xl px-3 py-2"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#22C55E] text-[#0B0F14] font-bold text-xs hover:bg-[#16A34A] flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Simpan Evaluasi Pemulihan</span>
          </button>
        </form>

        {/* Recovery History */}
        <div className="lg:col-span-7 bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-4">
          <h2 className="text-sm font-bold text-white">Riwayat Pemulihan Tubuh</h2>
          {recoveryRecords.length === 0 ? (
            <p className="text-xs text-[#94A3B8] py-8 text-center">
              Belum ada catatan pemulihan. Gunakan formulir di samping untuk mencatat kondisi tubuh hari ini.
            </p>
          ) : (
            <div className="space-y-3">
              {recoveryRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 rounded-xl bg-[#121922] border border-[#232E3C] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{rec.date}</span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#22C55E]/15 text-[#22C55E]">
                        Skor {rec.recoveryScore}/100 • {rec.statusLabel}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#94A3B8]">
                      RHR: {rec.restingHeartRate} bpm • Fatigue: {rec.fatigueLevel}/5 • Soreness:{' '}
                      {rec.muscleSoreness}/5 • Energy: {rec.energyLevel}/5
                    </div>
                    <p className="text-xs text-white/90">{rec.recommendation}</p>
                    {rec.notes && (
                      <p className="text-[11px] text-[#38BDF8]">Catatan: {rec.notes}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteRecovery(rec.id)}
                    className="self-end sm:self-center p-2 rounded-lg bg-[#18212B] text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
