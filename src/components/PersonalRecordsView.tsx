import React, { useMemo } from 'react';
import { Medal, Zap, Route, Timer, Calendar, Flame, Info } from 'lucide-react';
import { Activity } from '../types/index.ts';
import { computePersonalRecords } from '../utils/fitnessLogic.ts';

interface PersonalRecordsViewProps {
  activities: Activity[];
}

export const PersonalRecordsView: React.FC<PersonalRecordsViewProps> = ({ activities }) => {
  const pr = useMemo(() => computePersonalRecords(activities), [activities]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Medal className="w-6 h-6 text-[#22C55E]" />
          <span>Personal Records (Rekor Pribadi Atletik)</span>
        </h1>
        <p className="text-xs text-[#94A3B8] mt-1">
          Dihitung secara otomatis dan akurat dari seluruh aktivitas olahraga nyata yang Anda catat di VitalTrack.
        </p>
      </div>

      {activities.length === 0 ? (
        <div className="bg-[#18212B] p-8 rounded-2xl border border-[#232E3C] text-center space-y-2">
          <Medal className="w-10 h-10 text-[#94A3B8] mx-auto" />
          <div className="text-base font-bold text-white">Belum Ada Rekor Pribadi Tercatat</div>
          <p className="text-xs text-[#94A3B8] max-w-md mx-auto">
            VitalTrack tidak menampilkan rekor palsu. Catat sesi olahraga pertama Anda di menu Activities atau Live GPS untuk membuka pencapaian Personal Record!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* 1. Fastest 1 KM */}
          <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#94A3B8]">Fastest 1 KM Pace</span>
              <Zap className="w-4 h-4 text-[#22C55E]" />
            </div>
            <div className="text-3xl font-extrabold text-white font-mono">
              {pr.fastest1KmPace}{' '}
              <span className="text-xs font-normal text-[#94A3B8]">/km</span>
            </div>
            <div className="text-[11px] text-[#22C55E]">
              {pr.fastest1KmActivity
                ? `${pr.fastest1KmActivity.name} (${pr.fastest1KmActivity.date})`
                : 'Butuh aktivitas dengan jarak ≥ 1 km'}
            </div>
          </div>

          {/* 2. Fastest 5 KM */}
          <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#94A3B8]">Fastest 5 KM Est.</span>
              <Zap className="w-4 h-4 text-[#38BDF8]" />
            </div>
            <div className="text-3xl font-extrabold text-white font-mono">
              {pr.fastest5KmPace}
            </div>
            <div className="text-[11px] text-[#38BDF8]">
              {pr.fastest5KmActivity
                ? `${pr.fastest5KmActivity.name} (${pr.fastest5KmActivity.date})`
                : 'Butuh aktivitas dengan jarak ≥ 5 km'}
            </div>
          </div>

          {/* 3. Longest Distance */}
          <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#94A3B8]">Longest Distance</span>
              <Route className="w-4 h-4 text-[#22C55E]" />
            </div>
            <div className="text-3xl font-extrabold text-[#22C55E]">
              {pr.longestDistanceKm}{' '}
              <span className="text-xs font-normal text-[#94A3B8]">km</span>
            </div>
            <div className="text-[11px] text-[#94A3B8]">
              {pr.longestDistanceActivity
                ? `${pr.longestDistanceActivity.name} (${pr.longestDistanceActivity.date})`
                : '-'}
            </div>
          </div>

          {/* 4. Longest Workout Duration */}
          <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#94A3B8]">Longest Workout Duration</span>
              <Timer className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-3xl font-extrabold text-white">
              {pr.longestDurationMinutes}{' '}
              <span className="text-xs font-normal text-[#94A3B8]">menit</span>
            </div>
            <div className="text-[11px] text-[#94A3B8]">
              {pr.longestDurationActivity
                ? `${pr.longestDurationActivity.name} (${pr.longestDurationActivity.date})`
                : '-'}
            </div>
          </div>

          {/* 5. Highest Monthly Distance */}
          <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#94A3B8]">Highest Monthly Distance</span>
              <Calendar className="w-4 h-4 text-[#38BDF8]" />
            </div>
            <div className="text-3xl font-extrabold text-[#38BDF8]">
              {pr.highestMonthlyDistanceKm}{' '}
              <span className="text-xs font-normal text-[#94A3B8]">km</span>
            </div>
            <div className="text-[11px] text-[#94A3B8]">Periode Bulan: {pr.highestMonthlyLabel}</div>
          </div>

          {/* 6. Most Active Week */}
          <div className="bg-[#18212B] p-5 rounded-2xl border border-[#232E3C] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#94A3B8]">Most Active Week</span>
              <Flame className="w-4 h-4 text-[#22C55E]" />
            </div>
            <div className="text-3xl font-extrabold text-white">
              {pr.mostActiveWeekWorkouts}{' '}
              <span className="text-xs font-normal text-[#94A3B8]">sesi</span>
            </div>
            <div className="text-[11px] text-[#22C55E]">
              {pr.mostActiveWeekLabel} ({pr.mostActiveWeekDistanceKm} km)
            </div>
          </div>
        </div>
      )}

      <div className="p-3.5 rounded-xl bg-[#121922] border border-[#232E3C] flex items-center gap-2 text-xs text-[#94A3B8]">
        <Info className="w-4 h-4 text-[#38BDF8] shrink-0" />
        <span>
          Seluruh metrik di atas diperbarui otomatis setiap kali Anda menyimpan, mengedit, atau menghapus aktivitas olahraga.
        </span>
      </div>
    </div>
  );
};
