export type ActivityType =
  | 'running'
  | 'walking'
  | 'cycling'
  | 'swimming'
  | 'hiking'
  | 'gym'
  | 'workout'
  | 'other';

export interface GPSPoint {
  lat: number;
  lng: number;
  time?: string;
  altitude?: number;
}

export interface Activity {
  id: string;
  userId: string;
  name: string;
  activityType: ActivityType;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  distanceKm: number;
  steps: number;
  caloriesBurned: number;
  averageSpeedKmh: number;
  notes: string;
  hasGps: boolean;
  coordinates?: GPSPoint[];
  visibility?: 'public' | 'private';
  hideGpsRoute?: boolean;
  sourceWorkoutPlanId?: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  fullName: string;
  passwordHash?: string;
  passwordSalt?: string;
  isEmailVerified?: boolean;
  emailVerifiedAt?: string;
  pendingEmail?: string;
  avatarUrl?: string;
  gender: 'male' | 'female' | 'other';
  birthDate?: string;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  dailySleepGoalHours?: number;
  bio?: string;
  createdAt?: string;
}

export interface EmailVerificationOTP {
  id: string;
  userId: string;
  email: string;
  otpHash: string;
  salt: string;
  createdAt: number; // ms epoch
  expiresAt: number; // ms epoch (createdAt + 5 mins)
  attempts: number;
  maxAttempts: number;
  used: boolean;
  invalidated: boolean;
  purpose: 'registration' | 'email_change';
}

export interface DailyGoal {
  userId: string;
  dailySteps: number;
  dailyCalories: number;
  dailyWorkoutMinutes: number;
  dailyWaterMl: number;
  dailySleepHours?: number;
}

export interface HealthMetric {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  heightCm: number;
  bmi: number;
  restingHeartRate?: number;
  notes?: string;
}

export type SleepQualityLabel = 'Poor' | 'Fair' | 'Good' | 'Excellent';

export interface SleepRecord {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  bedtime: string; // HH:mm
  wakeTime: string; // HH:mm
  durationMinutes: number;
  quality: SleepQualityLabel;
  qualityScore: number; // 1 to 5
  notes: string;
  createdAt: string;
}

export interface BodyMeasurement {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  heightCm: number;
  waistCm?: number;
  chestCm?: number;
  armCm?: number;
  thighCm?: number;
  notes?: string;
  createdAt: string;
}

export interface RecoveryRecord {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  restingHeartRate: number; // bpm
  fatigueLevel: number; // 1 to 5
  muscleSoreness: number; // 1 to 5
  energyLevel: number; // 1 to 5
  recoveryScore: number; // 0 to 100
  statusLabel: 'Optimal' | 'Siap Latihan Ringan' | 'Perlu Istirahat';
  recommendation: string;
  notes: string;
  createdAt: string;
}

export type WorkoutCategory =
  | 'Cardio'
  | 'Strength'
  | 'Running'
  | 'Cycling'
  | 'Flexibility'
  | 'Other';

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  durationMinutes: number;
  restSeconds: number;
  notes?: string;
}

export interface WorkoutPlan {
  id: string;
  userId: string;
  title: string;
  category: WorkoutCategory;
  scheduledDate: string; // YYYY-MM-DD
  dayOfWeek: string;
  estimatedDurationMinutes: number;
  estimatedCalories: number;
  exercises: WorkoutExercise[];
  notes: string;
  completed: boolean;
  completedAt?: string;
  linkedActivityId?: string;
  createdAt: string;
}

export interface PersonalRecordSummary {
  fastest1KmSeconds: number | null;
  fastest1KmPace: string;
  fastest1KmActivity?: Activity;
  fastest5KmSeconds: number | null;
  fastest5KmPace: string;
  fastest5KmActivity?: Activity;
  longestDistanceKm: number;
  longestDistanceActivity?: Activity;
  longestDurationMinutes: number;
  longestDurationActivity?: Activity;
  highestMonthlyDistanceKm: number;
  highestMonthlyLabel: string;
  mostActiveWeekWorkouts: number;
  mostActiveWeekDistanceKm: number;
  mostActiveWeekLabel: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  category: 'workout' | 'distance' | 'streak' | 'duration' | 'sleep';
  unlocked: boolean;
  unlockedAt?: string;
  progressCurrent: number;
  progressTarget: number;
  unit: string;
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  joined: boolean;
  completed: boolean;
  completedAt?: string;
  periodLabel: string;
}

export interface UserFollow {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface ActivityLike {
  id: string;
  activityId: string;
  userId: string;
  username: string;
  createdAt: string;
}

export interface ActivityComment {
  id: string;
  activityId: string;
  userId: string;
  username: string;
  fullName: string;
  content: string;
  createdAt: string;
}

export type NotificationType =
  | 'workout_reminder'
  | 'water_reminder'
  | 'sleep_reminder'
  | 'daily_goal'
  | 'challenge_completed'
  | 'new_follower'
  | 'activity_like'
  | 'activity_comment';

export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPreferences {
  userId: string;
  workoutReminder: boolean;
  waterReminder: boolean;
  sleepReminder: boolean;
  dailyGoalAchievement: boolean;
  challengeCompleted: boolean;
  newFollower: boolean;
  activityLikes: boolean;
  activityComments: boolean;
}

export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodLog {
  id: string;
  userId: string;
  foodName: string;
  mealCategory: MealCategory;
  calories: number;
  quantity: string;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface WaterLog {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  amountMl: number;
  timestamp: string; // ISO string
}

export type ActiveTab =
  | 'dashboard'
  | 'activities'
  | 'gps'
  | 'workout_planner'
  | 'personal_records'
  | 'health'
  | 'body_measurement'
  | 'sleep'
  | 'recovery'
  | 'nutrition'
  | 'calculator'
  | 'reports'
  | 'achievements'
  | 'insights'
  | 'social'
  | 'ai_assistant'
  | 'notifications'
  | 'profile'
  | 'windows11';

export type AuthScreen = 'welcome' | 'login' | 'register' | 'verify_email';
