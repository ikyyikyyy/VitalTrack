import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMETCalories,
  calculateBMI,
  calculateHaversineDistanceKm,
  calculatePace,
  calculateGoalProgress,
  calculateSleepDurationMinutes,
  calculateRecoveryAssessment,
  computePersonalRecords,
  computeUserAchievements,
} from './fitnessLogic.ts';
import { Activity, SleepRecord } from '../types/index.ts';

describe('VitalTrack Core Fitness, Sleep, Recovery & Personal Record Calculations', () => {
  it('calculates MET calories accurately using (MET * 3.5 * Weight / 200) * Duration', () => {
    const burned = calculateMETCalories(9.8, 70, 30);
    assert.equal(burned, 360.2);
    assert.equal(calculateMETCalories(0, 70, 30), 0);
  });

  it('classifies BMI into WHO standard categories', () => {
    assert.equal(calculateBMI(50, 175).category, 'Kurus (Underweight)');
    assert.equal(calculateBMI(68, 172).category, 'Normal');
    assert.equal(calculateBMI(82, 172).category, 'Kelebihan Berat (Overweight)');
    assert.equal(calculateBMI(98, 170).category, 'Obesitas (Obese)');
  });

  it('calculates Haversine GPS distance in km accurately', () => {
    const dist = calculateHaversineDistanceKm(-6.1754, 106.8272, -6.2185, 106.802);
    assert.ok(dist > 5.0 && dist < 6.0);
  });

  it('calculates running pace in mm:ss /km format', () => {
    assert.equal(calculatePace(1500, 5), '5:00');
    assert.equal(calculatePace(100, 0), '--:--');
  });

  it('calculates goal progress capped at 100%', () => {
    assert.equal(calculateGoalProgress(5000, 10000), 50);
    assert.equal(calculateGoalProgress(12000, 10000), 100);
  });

  it('calculates sleep duration across midnight accurately', () => {
    // 22:30 to 06:15 = 7 hours 45 minutes = 465 minutes
    assert.equal(calculateSleepDurationMinutes('22:30', '06:15'), 465);
    // Same-day nap 13:00 to 14:30 = 90 minutes
    assert.equal(calculateSleepDurationMinutes('13:00', '14:30'), 90);
  });

  it('calculates recovery readiness score and non-medical recommendation', () => {
    const optimal = calculateRecoveryAssessment({
      restingHeartRate: 56,
      fatigueLevel: 1,
      muscleSoreness: 1,
      energyLevel: 5,
    });
    assert.ok(optimal.score >= 85);
    assert.equal(optimal.statusLabel, 'Optimal');

    const tired = calculateRecoveryAssessment({
      restingHeartRate: 84,
      fatigueLevel: 5,
      muscleSoreness: 5,
      energyLevel: 1,
    });
    assert.ok(tired.score < 48);
    assert.equal(tired.statusLabel, 'Perlu Istirahat');
  });

  it('computes Personal Records and Achievements strictly from valid user activities', () => {
    const emptyPR = computePersonalRecords([]);
    assert.equal(emptyPR.fastest1KmSeconds, null);
    assert.equal(emptyPR.longestDistanceKm, 0);

    const sampleActs: Activity[] = [
      {
        id: 'a1',
        userId: 'u1',
        name: 'Morning 5K Run',
        activityType: 'running',
        date: '2026-03-10',
        durationMinutes: 25,
        distanceKm: 5.0,
        steps: 6200,
        caloriesBurned: 340,
        averageSpeedKmh: 12,
        notes: '',
        hasGps: false,
        createdAt: '2026-03-10T07:00:00Z',
      },
      {
        id: 'a2',
        userId: 'u1',
        name: 'Sunday Long Run',
        activityType: 'running',
        date: '2026-03-11',
        durationMinutes: 60,
        distanceKm: 10.5,
        steps: 13000,
        caloriesBurned: 700,
        averageSpeedKmh: 10.5,
        notes: '',
        hasGps: false,
        createdAt: '2026-03-11T07:00:00Z',
      },
    ];

    const pr = computePersonalRecords(sampleActs);
    assert.equal(pr.longestDistanceKm, 10.5);
    assert.equal(pr.longestDurationMinutes, 60);
    assert.equal(pr.fastest1KmPace, '5:00');
    assert.equal(pr.fastest5KmPace, '25:00');

    const sleeps: SleepRecord[] = [];
    const achievements = computeUserAchievements(sampleActs, sleeps, 8);
    const firstWorkout = achievements.find((a) => a.id === 'ach_first_workout');
    const first5k = achievements.find((a) => a.id === 'ach_first_5km');
    const hundredKm = achievements.find((a) => a.id === 'ach_100km_total');
    assert.equal(firstWorkout?.unlocked, true);
    assert.equal(first5k?.unlocked, true);
    assert.equal(hundredKm?.unlocked, false);
  });
});
