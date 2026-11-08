/**
 * VitalTrack Core Fitness, Sleep, Recovery, Personal Records & Gamification Logic
 * Tested with node:test for deterministic health and athletic math.
 */

import {
  Activity,
  SleepRecord,
  HealthMetric,
  PersonalRecordSummary,
  AchievementItem,
} from '../types/index.ts';

export interface BMIAssessment {
  bmi: number;
  category: 'Kurus (Underweight)' | 'Normal' | 'Kelebihan Berat (Overweight)' | 'Obesitas (Obese)';
  color: string;
  advice: string;
}

/**
 * MET Calorie Burn Formula:
 * Calories = (MET * 3.5 * Weight(kg) / 200) * Duration(minutes)
 */
export function calculateMETCalories(met: number, weightKg: number, durationMinutes: number): number {
  if (met <= 0 || weightKg <= 0 || durationMinutes <= 0) {
    return 0;
  }
  const calories = ((met * 3.5 * weightKg) / 200) * durationMinutes;
  return Math.round(calories * 10) / 10;
}

/**
 * Standard MET values for various activity types and intensities
 */
export const MET_VALUES: Record<string, { label: string; met: number; category: string }> = {
  running_light: { label: 'Lari Santai (Jogging ~7 km/h)', met: 7.0, category: 'Running' },
  running_moderate: { label: 'Lari Sedang (Pace 5:30 min/km)', met: 9.8, category: 'Running' },
  running_vigorous: { label: 'Lari Cepat (Pace <4:30 min/km)', met: 12.5, category: 'Running' },
  walking_casual: { label: 'Jalan Santai (~3.5 km/h)', met: 2.8, category: 'Walking' },
  walking_brisk: { label: 'Jalan Cepat (~5.5 km/h)', met: 4.3, category: 'Walking' },
  cycling_leisure: { label: 'Bersepeda Santai (<16 km/h)', met: 4.0, category: 'Cycling' },
  cycling_moderate: { label: 'Bersepeda Sedang (16 - 20 km/h)', met: 6.8, category: 'Cycling' },
  cycling_vigorous: { label: 'Bersepeda Cepat (>22 km/h)', met: 10.0, category: 'Cycling' },
  swimming_leisure: { label: 'Berenang Santai', met: 5.8, category: 'Swimming' },
  swimming_laps: { label: 'Berenang Gaya Bebas Cepat', met: 9.8, category: 'Swimming' },
  hiking_hills: { label: 'Hiking / Mendaki Bukit', met: 7.3, category: 'Hiking' },
  gym_weights: { label: 'Angkat Beban / Gym (Moderate)', met: 5.0, category: 'Gym' },
  gym_hiit: { label: 'HIIT / Circuit Training', met: 8.5, category: 'Workout' },
  workout_yoga: { label: 'Yoga / Peregangan', met: 2.5, category: 'Workout' },
  other_general: { label: 'Aktivitas Umum Lainnya', met: 4.5, category: 'Other' },
};

/**
 * WHO BMI Calculation:
 * BMI = Weight (kg) / (Height (m))^2
 */
export function calculateBMI(weightKg: number, heightCm: number): BMIAssessment {
  if (weightKg <= 0 || heightCm <= 0) {
    return {
      bmi: 0,
      category: 'Normal',
      color: '#94A3B8',
      advice: 'Masukkan tinggi dan berat badan yang valid.',
    };
  }

  const heightM = heightCm / 100;
  const bmiRaw = weightKg / (heightM * heightM);
  const bmi = Math.round(bmiRaw * 10) / 10;

  if (bmi < 18.5) {
    return {
      bmi,
      category: 'Kurus (Underweight)',
      color: '#38BDF8',
      advice: 'Tingkatkan asupan nutrisi seimbang dan lakukan latihan pembentukan massa otot.',
    };
  } else if (bmi <= 24.9) {
    return {
      bmi,
      category: 'Normal',
      color: '#22C55E',
      advice: 'Luar biasa! Pertahankan pola makan bernutrisi dan rutinitas olahraga Anda.',
    };
  } else if (bmi <= 29.9) {
    return {
      bmi,
      category: 'Kelebihan Berat (Overweight)',
      color: '#F59E0B',
      advice: 'Perbanyak aktivitas kardio rutin dan kelola defisit kalori harian secara bertahap.',
    };
  } else {
    return {
      bmi,
      category: 'Obesitas (Obese)',
      color: '#EF4444',
      advice: 'Konsultasikan dengan dokter spesialis atau pelatih untuk rencana penurunan berat badan aman.',
    };
  }
}

/**
 * Haversine formula for calculating distance in kilometers between two GPS coordinates
 */
export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 1000) / 1000;
}

/**
 * Calculate pace: mm:ss /km
 */
export function calculatePace(durationSeconds: number, distanceKm: number): string {
  if (distanceKm <= 0.05 || durationSeconds <= 0) {
    return '--:--';
  }
  const paceSecondsPerKm = durationSeconds / distanceKm;
  if (paceSecondsPerKm > 3600) return '>60:00';
  const mins = Math.floor(paceSecondsPerKm / 60);
  const secs = Math.floor(paceSecondsPerKm % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Calculate goal percentage
 */
export function calculateGoalProgress(current: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}

/**
 * Calculate sleep duration in minutes from HH:mm bedtime and wakeTime (handles crossing midnight)
 */
export function calculateSleepDurationMinutes(bedtime: string, wakeTime: string): number {
  const [bedH, bedM] = (bedtime || '22:00').split(':').map(Number);
  const [wakeH, wakeM] = (wakeTime || '06:00').split(':').map(Number);
  if (isNaN(bedH) || isNaN(bedM) || isNaN(wakeH) || isNaN(wakeM)) return 480;

  const bedTotal = bedH * 60 + bedM;
  let wakeTotal = wakeH * 60 + wakeM;
  if (wakeTotal <= bedTotal) {
    wakeTotal += 24 * 60; // crossed midnight
  }
  return wakeTotal - bedTotal;
}

export function formatDurationHoursMins(totalMinutes: number): string {
  if (!totalMinutes || totalMinutes <= 0) return '0j 0m';
  const hrs = Math.floor(totalMinutes / 60);
  const mins = Math.round(totalMinutes % 60);
  return `${hrs}j ${mins}m`;
}

/**
 * Calculate sleep consistency score (0 - 100) based on regularity of duration
 */
export function calculateSleepConsistency(records: { durationMinutes: number }[]): number {
  if (!records || records.length === 0) return 0;
  if (records.length === 1) return 85;
  const avg = records.reduce((s, r) => s + r.durationMinutes, 0) / records.length;
  const avgDeviation =
    records.reduce((s, r) => s + Math.abs(r.durationMinutes - avg), 0) / records.length;
  const score = Math.max(0, Math.min(100, Math.round(100 - avgDeviation / 3)));
  return score;
}

/**
 * Calculate non-medical recovery readiness score (0 - 100) and suggestion
 */
export function calculateRecoveryAssessment(params: {
  restingHeartRate: number;
  fatigueLevel: number; // 1 (fresh) to 5 (exhausted)
  muscleSoreness: number; // 1 (none) to 5 (severe)
  energyLevel: number; // 1 (very low) to 5 (very high)
}): {
  score: number;
  statusLabel: 'Optimal' | 'Siap Latihan Ringan' | 'Perlu Istirahat';
  recommendation: string;
} {
  const fatiguePts = Math.max(1, Math.min(5, params.fatigueLevel));
  const sorenessPts = Math.max(1, Math.min(5, params.muscleSoreness));
  const energyPts = Math.max(1, Math.min(5, params.energyLevel));
  const rhr = Math.max(35, Math.min(130, params.restingHeartRate || 65));

  // Score components:
  // Energy: up to 35 pts
  const energyComponent = ((energyPts - 1) / 4) * 35;
  // Low Fatigue: up to 25 pts
  const fatigueComponent = ((5 - fatiguePts) / 4) * 25;
  // Low Soreness: up to 25 pts
  const sorenessComponent = ((5 - sorenessPts) / 4) * 25;
  // RHR: <= 60 gets 15 pts, >= 90 gets 3 pts
  const rhrComponent = Math.max(3, Math.min(15, 15 - Math.max(0, rhr - 58) * 0.4));

  const score = Math.round(energyComponent + fatigueComponent + sorenessComponent + rhrComponent);

  if (score >= 75) {
    return {
      score,
      statusLabel: 'Optimal',
      recommendation:
        'Tubuh berada dalam kesiapan fisik yang baik. Anda dapat menjalankan jadwal latihan utama sesuai rencana.',
    };
  } else if (score >= 48) {
    return {
      score,
      statusLabel: 'Siap Latihan Ringan',
      recommendation:
        'Pertimbangkan latihan intensitas ringan-sedang, peregangan mobilitas, atau jalan santai sambil menjaga hidrasi.',
    };
  } else {
    return {
      score,
      statusLabel: 'Perlu Istirahat',
      recommendation:
        'Tingkat kelelahan atau nyeri otot cukup tinggi. Disarankan mengambil hari istirahat aktif (rest day) dan tidur cukup.',
    };
  }
}

/**
 * Compute Personal Records (PRs) strictly from valid real user activities
 */
export function computePersonalRecords(activities: Activity[]): PersonalRecordSummary {
  const valid = (activities || []).filter(
    (a) => a && a.durationMinutes > 0 && a.distanceKm >= 0 && !isNaN(a.durationMinutes)
  );

  let fastest1KmSeconds: number | null = null;
  let fastest1KmActivity: Activity | undefined;

  let fastest5KmSeconds: number | null = null;
  let fastest5KmActivity: Activity | undefined;

  let longestDistanceKm = 0;
  let longestDistanceActivity: Activity | undefined;

  let longestDurationMinutes = 0;
  let longestDurationActivity: Activity | undefined;

  const monthlyTotals: Record<string, number> = {};
  const weeklyTotals: Record<string, { workouts: number; distanceKm: number }> = {};

  for (const act of valid) {
    const totalSeconds = act.durationMinutes * 60;

    if (act.distanceKm >= 1.0 && totalSeconds > 0) {
      const secPerKm = totalSeconds / act.distanceKm;
      if (secPerKm >= 120 && (fastest1KmSeconds === null || secPerKm < fastest1KmSeconds)) {
        fastest1KmSeconds = Math.round(secPerKm);
        fastest1KmActivity = act;
      }
    }

    if (act.distanceKm >= 5.0 && totalSeconds > 0) {
      const secFor5Km = (totalSeconds / act.distanceKm) * 5;
      if (secFor5Km >= 600 && (fastest5KmSeconds === null || secFor5Km < fastest5KmSeconds)) {
        fastest5KmSeconds = Math.round(secFor5Km);
        fastest5KmActivity = act;
      }
    }

    if (act.distanceKm > longestDistanceKm) {
      longestDistanceKm = act.distanceKm;
      longestDistanceActivity = act;
    }

    if (act.durationMinutes > longestDurationMinutes) {
      longestDurationMinutes = act.durationMinutes;
      longestDurationActivity = act;
    }

    const monthKey = (act.date || '').slice(0, 7);
    if (monthKey) {
      monthlyTotals[monthKey] = (monthlyTotals[monthKey] || 0) + act.distanceKm;
    }

    // Group by 7-day week bucket starting Monday
    if (act.date) {
      const d = new Date(`${act.date}T00:00:00`);
      if (!isNaN(d.getTime())) {
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(d);
        monday.setDate(diff);
        const weekKey = monday.toISOString().split('T')[0];
        if (!weeklyTotals[weekKey]) {
          weeklyTotals[weekKey] = { workouts: 0, distanceKm: 0 };
        }
        weeklyTotals[weekKey].workouts += 1;
        weeklyTotals[weekKey].distanceKm =
          Math.round((weeklyTotals[weekKey].distanceKm + act.distanceKm) * 100) / 100;
      }
    }
  }

  let highestMonthlyDistanceKm = 0;
  let highestMonthlyLabel = '-';
  for (const [mKey, dist] of Object.entries(monthlyTotals)) {
    if (dist > highestMonthlyDistanceKm) {
      highestMonthlyDistanceKm = Math.round(dist * 100) / 100;
      highestMonthlyLabel = mKey;
    }
  }

  let mostActiveWeekWorkouts = 0;
  let mostActiveWeekDistanceKm = 0;
  let mostActiveWeekLabel = '-';
  for (const [wKey, data] of Object.entries(weeklyTotals)) {
    if (
      data.workouts > mostActiveWeekWorkouts ||
      (data.workouts === mostActiveWeekWorkouts && data.distanceKm > mostActiveWeekDistanceKm)
    ) {
      mostActiveWeekWorkouts = data.workouts;
      mostActiveWeekDistanceKm = data.distanceKm;
      mostActiveWeekLabel = `Minggu ${wKey}`;
    }
  }

  const formatSplit = (secs: number | null) => {
    if (secs === null) return '--:--';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return {
    fastest1KmSeconds,
    fastest1KmPace: formatSplit(fastest1KmSeconds),
    fastest1KmActivity,
    fastest5KmSeconds,
    fastest5KmPace: formatSplit(fastest5KmSeconds),
    fastest5KmActivity,
    longestDistanceKm: Math.round(longestDistanceKm * 100) / 100,
    longestDistanceActivity,
    longestDurationMinutes,
    longestDurationActivity,
    highestMonthlyDistanceKm,
    highestMonthlyLabel,
    mostActiveWeekWorkouts,
    mostActiveWeekDistanceKm,
    mostActiveWeekLabel,
  };
}

/**
 * Calculate consecutive day streak from activity dates
 */
export function calculateActivityStreak(activities: { date: string }[]): {
  currentStreak: number;
  longestStreak: number;
} {
  const uniqueDates = Array.from(
    new Set((activities || []).map((a) => a.date).filter(Boolean))
  ).sort();
  if (uniqueDates.length === 0) return { currentStreak: 0, longestStreak: 0 };

  let longest = 1;
  let currentRun = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(`${uniqueDates[i - 1]}T00:00:00`);
    const curr = new Date(`${uniqueDates[i]}T00:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      currentRun += 1;
      if (currentRun > longest) longest = currentRun;
    } else if (diffDays > 1) {
      currentRun = 1;
    }
  }

  return {
    currentStreak: currentRun,
    longestStreak: longest,
  };
}

/**
 * Compute Achievements based strictly on real user data
 */
export function computeUserAchievements(
  activities: Activity[],
  sleepRecords: SleepRecord[],
  dailySleepGoalHours: number = 8
): AchievementItem[] {
  const totalWorkouts = activities.length;
  const maxSingleDist = activities.reduce((m, a) => Math.max(m, a.distanceKm || 0), 0);
  const totalDistanceKm =
    Math.round(activities.reduce((s, a) => s + (a.distanceKm || 0), 0) * 10) / 10;
  const totalHours =
    Math.round((activities.reduce((s, a) => s + (a.durationMinutes || 0), 0) / 60) * 10) / 10;
  const { longestStreak } = calculateActivityStreak(activities);
  const sleepGoalMinutes = (dailySleepGoalHours || 8) * 60;
  const sleepGoalMetDays = sleepRecords.filter((s) => s.durationMinutes >= sleepGoalMinutes).length;

  return [
    {
      id: 'ach_first_workout',
      title: 'First Workout',
      description: 'Menyelesaikan dan mencatat sesi olahraga pertama Anda di VitalTrack.',
      category: 'workout',
      unlocked: totalWorkouts >= 1,
      unlockedAt: totalWorkouts >= 1 ? activities[activities.length - 1]?.date : undefined,
      progressCurrent: Math.min(1, totalWorkouts),
      progressTarget: 1,
      unit: 'sesi',
    },
    {
      id: 'ach_first_5km',
      title: 'First 5 KM',
      description: 'Menempuh jarak minimal 5 km dalam satu sesi aktivitas olahraga.',
      category: 'distance',
      unlocked: maxSingleDist >= 5,
      progressCurrent: Math.min(5, Math.round(maxSingleDist * 10) / 10),
      progressTarget: 5,
      unit: 'km',
    },
    {
      id: 'ach_7day_streak',
      title: '7-Day Streak',
      description: 'Berolahraga secara konsisten selama 7 hari berturut-turut.',
      category: 'streak',
      unlocked: longestStreak >= 7,
      progressCurrent: Math.min(7, longestStreak),
      progressTarget: 7,
      unit: 'hari',
    },
    {
      id: 'ach_30day_streak',
      title: '30-Day Streak',
      description: 'Dedikasi tinggi: aktif berolahraga selama 30 hari berturut-turut.',
      category: 'streak',
      unlocked: longestStreak >= 30,
      progressCurrent: Math.min(30, longestStreak),
      progressTarget: 30,
      unit: 'hari',
    },
    {
      id: 'ach_100km_total',
      title: '100 KM Total Distance',
      description: 'Mengumpulkan akumulasi jarak tempuh 100 km dari seluruh aktivitas.',
      category: 'distance',
      unlocked: totalDistanceKm >= 100,
      progressCurrent: Math.min(100, totalDistanceKm),
      progressTarget: 100,
      unit: 'km',
    },
    {
      id: 'ach_10hours_workout',
      title: '10 Hours Workout',
      description: 'Mencapai total durasi latihan 10 jam (600 menit).',
      category: 'duration',
      unlocked: totalHours >= 10,
      progressCurrent: Math.min(10, totalHours),
      progressTarget: 10,
      unit: 'jam',
    },
    {
      id: 'ach_sleep_goal',
      title: 'Sleep Goal Achievement',
      description: `Mencapai target tidur harian (${dailySleepGoalHours} jam) minimal 3 malam.`,
      category: 'sleep',
      unlocked: sleepGoalMetDays >= 3,
      progressCurrent: Math.min(3, sleepGoalMetDays),
      progressTarget: 3,
      unit: 'malam',
    },
  ];
}

/**
 * Generate data-driven Activity Insights only when sufficient real data exists
 */
export function generateDataDrivenInsights(
  activities: Activity[],
  sleepRecords: SleepRecord[],
  healthMetrics: HealthMetric[]
): {
  hasEnoughData: boolean;
  insights: { title: string; detail: string; type: 'positive' | 'neutral' | 'attention' }[];
} {
  if (activities.length === 0 && sleepRecords.length === 0) {
    return {
      hasEnoughData: false,
      insights: [],
    };
  }

  const insights: { title: string; detail: string; type: 'positive' | 'neutral' | 'attention' }[] = [];

  if (activities.length > 0) {
    const totalBurned = activities.reduce((s, a) => s + a.caloriesBurned, 0);
    const totalDist = Math.round(activities.reduce((s, a) => s + a.distanceKm, 0) * 10) / 10;
    const avgDuration = Math.round(
      activities.reduce((s, a) => s + a.durationMinutes, 0) / activities.length
    );

    insights.push({
      title: 'Konsistensi & Durasi Latihan',
      detail: `Dari ${activities.length} sesi tercatat, rata-rata durasi latihan Anda adalah ${avgDuration} menit per sesi dengan total jarak ${totalDist} km dan ${Math.round(totalBurned)} kcal terbakar.`,
      type: avgDuration >= 30 ? 'positive' : 'neutral',
    });
  }

  if (sleepRecords.length > 0) {
    const avgSleepMin = Math.round(
      sleepRecords.reduce((s, r) => s + r.durationMinutes, 0) / sleepRecords.length
    );
    const hrs = (avgSleepMin / 60).toFixed(1);
    insights.push({
      title: 'Kualitas & Durasi Istirahat',
      detail:
        avgSleepMin >= 420
          ? `Rata-rata tidur Anda adalah ${hrs} jam/malam (${sleepRecords.length} catatan), mendukung pemulihan otot yang optimal.`
          : `Rata-rata tidur Anda tercatat ${hrs} jam/malam. Usahakan tidur 7–8 jam untuk menjaga pemulihan sistem saraf dan otot.`,
      type: avgSleepMin >= 420 ? 'positive' : 'attention',
    });
  }

  if (healthMetrics.length >= 2) {
    const first = healthMetrics[0];
    const latest = healthMetrics[healthMetrics.length - 1];
    const diff = Math.round((latest.weightKg - first.weightKg) * 10) / 10;
    insights.push({
      title: 'Tren Perubahan Berat Badan',
      detail:
        diff === 0
          ? `Berat badan Anda stabil di angka ${latest.weightKg} kg sejak pencatatan awal.`
          : `Berat badan berubah sebesar ${diff > 0 ? `+${diff}` : diff} kg (dari ${first.weightKg} kg menjadi ${latest.weightKg} kg).`,
      type: 'neutral',
    });
  }

  return {
    hasEnoughData: insights.length > 0,
    insights,
  };
}
