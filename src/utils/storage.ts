import {
  UserProfile,
  DailyGoal,
  Activity,
  HealthMetric,
  FoodLog,
  WaterLog,
  EmailVerificationOTP,
  SleepRecord,
  BodyMeasurement,
  RecoveryRecord,
  WorkoutPlan,
  ChallengeItem,
  UserFollow,
  ActivityLike,
  ActivityComment,
  NotificationItem,
  NotificationPreferences,
  NotificationType,
} from '../types/index.ts';
import {
  calculateBMI,
  calculateSleepDurationMinutes,
  calculateRecoveryAssessment,
  calculateMETCalories,
} from './fitnessLogic.ts';
import { hashPassword, verifyPassword, isValidEmail, isValidUsername } from './authLogic.ts';

const STORAGE_KEY_USERS = 'vitaltrack_users_v2';
const STORAGE_KEY_SESSION = 'vitaltrack_active_session_v2';
const STORAGE_KEY_REMEMBER = 'vitaltrack_remember_session_v2';
const STORAGE_KEY_ACTIVITIES = 'vitaltrack_activities';
const STORAGE_KEY_GOALS = 'vitaltrack_goals';
const STORAGE_KEY_HEALTH = 'vitaltrack_health';
const STORAGE_KEY_FOOD = 'vitaltrack_food';
const STORAGE_KEY_WATER = 'vitaltrack_water';
const STORAGE_KEY_OTP = 'vitaltrack_otp_records_v1';
const STORAGE_KEY_SLEEP = 'vitaltrack_sleep_v1';
const STORAGE_KEY_BODY_MEASUREMENT = 'vitaltrack_body_measurements_v1';
const STORAGE_KEY_RECOVERY = 'vitaltrack_recovery_v1';
const STORAGE_KEY_WORKOUT_PLANS = 'vitaltrack_workout_plans_v1';
const STORAGE_KEY_CHALLENGES = 'vitaltrack_user_challenges_v1';
const STORAGE_KEY_FOLLOWS = 'vitaltrack_follows_v1';
const STORAGE_KEY_LIKES = 'vitaltrack_activity_likes_v1';
const STORAGE_KEY_COMMENTS = 'vitaltrack_activity_comments_v1';
const STORAGE_KEY_NOTIFICATIONS = 'vitaltrack_notifications_v1';
const STORAGE_KEY_NOTIF_PREFS = 'vitaltrack_notif_prefs_v1';

export function initLocalStorage(): void {
  const keys = [
    STORAGE_KEY_USERS,
    STORAGE_KEY_GOALS,
    STORAGE_KEY_ACTIVITIES,
    STORAGE_KEY_HEALTH,
    STORAGE_KEY_FOOD,
    STORAGE_KEY_WATER,
    STORAGE_KEY_OTP,
    STORAGE_KEY_SLEEP,
    STORAGE_KEY_BODY_MEASUREMENT,
    STORAGE_KEY_RECOVERY,
    STORAGE_KEY_WORKOUT_PLANS,
    STORAGE_KEY_CHALLENGES,
    STORAGE_KEY_FOLLOWS,
    STORAGE_KEY_LIKES,
    STORAGE_KEY_COMMENTS,
    STORAGE_KEY_NOTIFICATIONS,
    STORAGE_KEY_NOTIF_PREFS,
  ];
  for (const key of keys) {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify([]));
    }
  }
}

function readJsonList<T>(key: string): T[] {
  initLocalStorage();
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeJsonList<T>(key: string, list: T[]): void {
  localStorage.setItem(key, JSON.stringify(list));
}

// Users list
export function getUsers(): UserProfile[] {
  return readJsonList<UserProfile>(STORAGE_KEY_USERS);
}

function saveUsersList(users: UserProfile[]): void {
  writeJsonList(STORAGE_KEY_USERS, users);
}

/**
 * Returns the currently authenticated AND verified user, or null if not logged in.
 */
export function getAuthenticatedUser(): UserProfile | null {
  initLocalStorage();
  const sessionUserId =
    sessionStorage.getItem(STORAGE_KEY_SESSION) ||
    localStorage.getItem(STORAGE_KEY_REMEMBER);
  if (!sessionUserId) return null;

  const users = getUsers();
  const found = users.find((u) => u.id === sessionUserId);
  if (!found) return null;
  // Unverified accounts are never treated as authenticated into the dashboard
  if (found.isEmailVerified === false) return null;
  return found;
}

export function setActiveSession(userId: string, rememberMe: boolean = false): void {
  sessionStorage.setItem(STORAGE_KEY_SESSION, userId);
  if (rememberMe) {
    localStorage.setItem(STORAGE_KEY_REMEMBER, userId);
  } else {
    localStorage.removeItem(STORAGE_KEY_REMEMBER);
  }
}

export function logoutAccount(): void {
  sessionStorage.removeItem(STORAGE_KEY_SESSION);
  localStorage.removeItem(STORAGE_KEY_REMEMBER);
  if (typeof window !== 'undefined' && window.history) {
    window.history.replaceState({ loggedOut: true }, '', window.location.pathname);
  }
}

export interface RegisterAccountInput {
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword?: string;
  weightKg?: number;
  heightCm?: number;
  targetWeightKg?: number;
  gender?: 'male' | 'female' | 'other';
}

export function registerAccount(input: RegisterAccountInput): {
  ok: boolean;
  error?: string;
  field?: string;
  user?: UserProfile;
} {
  initLocalStorage();
  const fullName = input.fullName.trim();
  const username = input.username.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!fullName || fullName.length < 2) {
    return { ok: false, field: 'fullName', error: 'Nama lengkap wajib diisi (minimal 2 karakter).' };
  }
  if (!isValidUsername(username)) {
    return {
      ok: false,
      field: 'username',
      error: 'Username harus 3–30 karakter dan hanya boleh berisi huruf, angka, titik, garis bawah, atau strip.',
    };
  }
  if (!isValidEmail(email)) {
    return { ok: false, field: 'email', error: 'Format alamat email tidak valid.' };
  }
  if (!password || password.length < 6) {
    return { ok: false, field: 'password', error: 'Password minimal harus terdiri dari 6 karakter.' };
  }
  if (input.confirmPassword !== undefined && password !== input.confirmPassword) {
    return { ok: false, field: 'confirmPassword', error: 'Password dan konfirmasi password tidak cocok.' };
  }

  const users = getUsers();
  const usernameTaken = users.some((u) => u.username.toLowerCase() === username.toLowerCase());
  if (usernameTaken) {
    return { ok: false, field: 'username', error: `Username "${username}" sudah digunakan oleh pengguna lain.` };
  }

  const emailTaken = users.some((u) => u.email.toLowerCase() === email);
  if (emailTaken) {
    return { ok: false, field: 'email', error: `Email "${email}" sudah terdaftar pada akun lain.` };
  }

  const userId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const salt = `salt_${userId}`;
  const passwordHash = hashPassword(password, salt);

  const weightKg = Number(input.weightKg) > 0 ? Number(input.weightKg) : 65;
  const heightCm = Number(input.heightCm) > 0 ? Number(input.heightCm) : 170;
  const targetWeightKg = Number(input.targetWeightKg) > 0 ? Number(input.targetWeightKg) : Math.max(50, weightKg - 3);

  const newUser: UserProfile = {
    id: userId,
    username,
    email,
    fullName,
    passwordHash,
    passwordSalt: salt,
    isEmailVerified: false, // Must complete 6-digit OTP verification first
    gender: input.gender || 'male',
    birthDate: '2000-01-01',
    heightCm,
    currentWeightKg: weightKg,
    targetWeightKg,
    dailySleepGoalHours: 8,
    bio: '',
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveUsersList(users);

  // Create isolated DailyGoal for this user
  const goals = getAllGoals();
  goals.push({
    userId: newUser.id,
    dailySteps: 10000,
    dailyCalories: 500,
    dailyWorkoutMinutes: 45,
    dailyWaterMl: 2500,
    dailySleepHours: 8,
  });
  writeJsonList(STORAGE_KEY_GOALS, goals);

  // Create initial HealthMetric & BodyMeasurement for this user
  const todayStr = new Date().toISOString().split('T')[0];
  const healthList = getAllHealthMetrics();
  const bmiCalc = calculateBMI(newUser.currentWeightKg, newUser.heightCm);
  healthList.push({
    id: `hm_${Date.now()}`,
    userId: newUser.id,
    date: todayStr,
    weightKg: newUser.currentWeightKg,
    heightCm: newUser.heightCm,
    bmi: bmiCalc.bmi,
    notes: 'Data awal saat pendaftaran akun',
  });
  writeJsonList(STORAGE_KEY_HEALTH, healthList);

  const measurements = readJsonList<BodyMeasurement>(STORAGE_KEY_BODY_MEASUREMENT);
  measurements.push({
    id: `bm_${Date.now()}`,
    userId: newUser.id,
    date: todayStr,
    weightKg: newUser.currentWeightKg,
    heightCm: newUser.heightCm,
    notes: 'Pengukuran awal saat registrasi',
    createdAt: new Date().toISOString(),
  });
  writeJsonList(STORAGE_KEY_BODY_MEASUREMENT, measurements);

  return { ok: true, user: newUser };
}

export function markUserEmailVerified(
  userId: string,
  verifiedEmail?: string
): UserProfile | null {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;

  const targetEmail = verifiedEmail ? verifiedEmail.trim().toLowerCase() : users[idx].email;
  users[idx] = {
    ...users[idx],
    email: targetEmail,
    pendingEmail: undefined,
    isEmailVerified: true,
    emailVerifiedAt: new Date().toISOString(),
  };
  saveUsersList(users);
  return users[idx];
}

export function saveClientOTPRecord(record: EmailVerificationOTP): void {
  const list = readJsonList<EmailVerificationOTP>(STORAGE_KEY_OTP);
  // Invalidate older unused records for same userId & purpose
  for (const r of list) {
    if (r.userId === record.userId && r.purpose === record.purpose && !r.used) {
      r.invalidated = true;
    }
  }
  list.push(record);
  writeJsonList(STORAGE_KEY_OTP, list);
}

export function getLatestClientOTPRecord(
  userId: string,
  purpose: 'registration' | 'email_change' = 'registration'
): EmailVerificationOTP | null {
  const list = readJsonList<EmailVerificationOTP>(STORAGE_KEY_OTP);
  const filtered = list
    .filter((r) => r.userId === userId && r.purpose === purpose)
    .sort((a, b) => b.createdAt - a.createdAt);
  return filtered[0] || null;
}

export function loginAccount(
  identifier: string,
  password: string,
  rememberMe: boolean = false
): {
  ok: boolean;
  error?: string;
  user?: UserProfile;
  requiresEmailVerification?: boolean;
  unverifiedUser?: UserProfile;
} {
  initLocalStorage();
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId || !password) {
    return { ok: false, error: 'Masukkan username/email dan password Anda.' };
  }

  const users = getUsers();
  const user = users.find(
    (u) => u.username.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId
  );

  if (!user) {
    return { ok: false, error: 'Akun tidak ditemukan. Periksa kembali username atau email Anda.' };
  }

  const salt = user.passwordSalt || `salt_${user.id}`;
  if (!user.passwordHash || !verifyPassword(password, user.passwordHash, salt)) {
    return { ok: false, error: 'Password yang Anda masukkan salah. Silakan coba lagi.' };
  }

  if (user.isEmailVerified === false) {
    return {
      ok: false,
      requiresEmailVerification: true,
      unverifiedUser: user,
      error: 'Email akun Anda belum diverifikasi. Silakan verifikasi kode OTP 6 digit terlebih dahulu.',
    };
  }

  setActiveSession(user.id, rememberMe);
  return { ok: true, user };
}

export function updateAccountProfile(
  userId: string,
  updates: {
    fullName: string;
    username: string;
    email: string;
    gender: 'male' | 'female' | 'other';
    heightCm: number;
    currentWeightKg: number;
    targetWeightKg: number;
    dailySleepGoalHours?: number;
    bio?: string;
    avatarUrl?: string;
  }
): {
  ok: boolean;
  error?: string;
  user?: UserProfile;
  emailChangePendingVerification?: boolean;
  pendingEmail?: string;
} {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { ok: false, error: 'Pengguna tidak ditemukan.' };
  }

  const fullName = updates.fullName.trim();
  const username = updates.username.trim();
  const newEmail = updates.email.trim().toLowerCase();

  if (!fullName || fullName.length < 2) {
    return { ok: false, error: 'Nama lengkap minimal harus 2 karakter.' };
  }
  if (!isValidUsername(username)) {
    return { ok: false, error: 'Format username tidak valid (3–30 karakter huruf/angka/_).' };
  }
  if (!isValidEmail(newEmail)) {
    return { ok: false, error: 'Format email tidak valid.' };
  }

  const usernameConflict = users.some(
    (u) => u.id !== userId && u.username.toLowerCase() === username.toLowerCase()
  );
  if (usernameConflict) {
    return { ok: false, error: `Username "${username}" sudah dipakai akun lain.` };
  }

  const emailConflict = users.some(
    (u) => u.id !== userId && u.email.toLowerCase() === newEmail
  );
  if (emailConflict) {
    return { ok: false, error: `Email "${newEmail}" sudah dipakai akun lain.` };
  }

  const prevWeight = users[idx].currentWeightKg;
  const prevHeight = users[idx].heightCm;
  const currentEmail = users[idx].email.toLowerCase();
  const isEmailChanged = newEmail !== currentEmail;

  const updatedUser: UserProfile = {
    ...users[idx],
    fullName,
    username,
    // Keep existing verified email active until OTP is verified for newEmail
    email: currentEmail,
    pendingEmail: isEmailChanged ? newEmail : users[idx].pendingEmail,
    gender: updates.gender,
    heightCm: Number(updates.heightCm) || 170,
    currentWeightKg: Number(updates.currentWeightKg) || 65,
    targetWeightKg: Number(updates.targetWeightKg) || 62,
    dailySleepGoalHours: Number(updates.dailySleepGoalHours) || users[idx].dailySleepGoalHours || 8,
    bio: updates.bio ?? users[idx].bio,
    avatarUrl: updates.avatarUrl !== undefined ? updates.avatarUrl : users[idx].avatarUrl,
  };

  users[idx] = updatedUser;
  saveUsersList(users);

  // Record a new HealthMetric entry if weight or height changed
  if (
    updatedUser.currentWeightKg !== prevWeight ||
    updatedUser.heightCm !== prevHeight
  ) {
    const allHealth = getAllHealthMetrics();
    const bmiCalc = calculateBMI(updatedUser.currentWeightKg, updatedUser.heightCm);
    allHealth.push({
      id: `hm_${Date.now()}`,
      userId,
      date: new Date().toISOString().split('T')[0],
      weightKg: updatedUser.currentWeightKg,
      heightCm: updatedUser.heightCm,
      bmi: bmiCalc.bmi,
      notes: 'Diperbarui dari Pengaturan Profil',
    });
    writeJsonList(STORAGE_KEY_HEALTH, allHealth);
  }

  return {
    ok: true,
    user: updatedUser,
    emailChangePendingVerification: isEmailChanged,
    pendingEmail: isEmailChanged ? newEmail : undefined,
  };
}

export function changeAccountPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): { ok: boolean; error?: string } {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return { ok: false, error: 'Akun tidak ditemukan.' };

  const user = users[idx];
  const salt = user.passwordSalt || `salt_${user.id}`;
  if (!user.passwordHash || !verifyPassword(currentPassword, user.passwordHash, salt)) {
    return { ok: false, error: 'Password saat ini salah.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: 'Password baru minimal harus 6 karakter.' };
  }

  users[idx] = {
    ...user,
    passwordSalt: salt,
    passwordHash: hashPassword(newPassword, salt),
  };
  saveUsersList(users);
  return { ok: true };
}

export function resetForgottenPassword(
  username: string,
  email: string,
  newPassword: string
): { ok: boolean; error?: string } {
  const users = getUsers();
  const idx = users.findIndex(
    (u) =>
      u.username.toLowerCase() === username.trim().toLowerCase() &&
      u.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (idx === -1) {
    return { ok: false, error: 'Kombinasi username dan email tidak ditemukan.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: 'Password baru minimal harus 6 karakter.' };
  }

  const user = users[idx];
  const salt = user.passwordSalt || `salt_${user.id}`;
  users[idx] = {
    ...user,
    passwordSalt: salt,
    passwordHash: hashPassword(newPassword, salt),
  };
  saveUsersList(users);
  return { ok: true };
}

// Goals (Strictly isolated by userId)
export function getAllGoals(): DailyGoal[] {
  return readJsonList<DailyGoal>(STORAGE_KEY_GOALS);
}

export function getUserGoal(userId: string): DailyGoal {
  const goals = getAllGoals();
  return (
    goals.find((g) => g.userId === userId) || {
      userId,
      dailySteps: 10000,
      dailyCalories: 500,
      dailyWorkoutMinutes: 45,
      dailyWaterMl: 2500,
      dailySleepHours: 8,
    }
  );
}

export function updateUserGoal(goal: DailyGoal): void {
  const goals = getAllGoals();
  const idx = goals.findIndex((g) => g.userId === goal.userId);
  if (idx !== -1) {
    goals[idx] = goal;
  } else {
    goals.push(goal);
  }
  writeJsonList(STORAGE_KEY_GOALS, goals);
}

// Activities (Strictly isolated by userId)
export function getUserActivities(userId: string): Activity[] {
  if (!userId) return [];
  const all = readJsonList<Activity>(STORAGE_KEY_ACTIVITIES);
  return all.filter((a) => a.userId === userId);
}

export function saveActivity(act: Omit<Activity, 'id' | 'createdAt'> & { id?: string }): Activity {
  const all = readJsonList<Activity>(STORAGE_KEY_ACTIVITIES);

  if (act.id) {
    const idx = all.findIndex((a) => a.id === act.id && a.userId === act.userId);
    if (idx !== -1) {
      all[idx] = {
        ...all[idx],
        ...act,
        visibility: act.visibility || all[idx].visibility || 'public',
        hideGpsRoute: act.hideGpsRoute ?? all[idx].hideGpsRoute ?? false,
      };
      writeJsonList(STORAGE_KEY_ACTIVITIES, all);
      return all[idx];
    }
  }

  const newActivity: Activity = {
    ...act,
    visibility: act.visibility || 'public',
    hideGpsRoute: act.hideGpsRoute ?? false,
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  all.unshift(newActivity);
  writeJsonList(STORAGE_KEY_ACTIVITIES, all);

  // Check if daily calorie goal reached to trigger notification
  const goal = getUserGoal(act.userId);
  const todayActs = all.filter((a) => a.userId === act.userId && a.date === newActivity.date);
  const todayCalories = todayActs.reduce((s, a) => s + a.caloriesBurned, 0);
  if (todayCalories >= goal.dailyCalories) {
    createNotificationIfEnabled(
      act.userId,
      'daily_goal',
      'Target Kalori Harian Tercapai!',
      `Selamat! Anda telah membakar ${Math.round(todayCalories)} kcal pada ${newActivity.date} (Target: ${goal.dailyCalories} kcal).`
    );
  }

  return newActivity;
}

export function deleteActivity(id: string, userId?: string): void {
  const all = readJsonList<Activity>(STORAGE_KEY_ACTIVITIES);
  const filtered = all.filter((a) => !(a.id === id && (!userId || a.userId === userId)));
  writeJsonList(STORAGE_KEY_ACTIVITIES, filtered);
}

// Health Metrics (Strictly isolated by userId)
export function getAllHealthMetrics(): HealthMetric[] {
  return readJsonList<HealthMetric>(STORAGE_KEY_HEALTH);
}

export function getUserHealthMetrics(userId: string): HealthMetric[] {
  if (!userId) return [];
  const all = getAllHealthMetrics();
  return all
    .filter((h) => h.userId === userId)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function addHealthMetric(metric: Omit<HealthMetric, 'id'>): HealthMetric {
  const all = getAllHealthMetrics();
  const newM: HealthMetric = {
    ...metric,
    id: `hm_${Date.now()}`,
  };
  all.push(newM);
  writeJsonList(STORAGE_KEY_HEALTH, all);

  const users = getUsers();
  const uIdx = users.findIndex((u) => u.id === metric.userId);
  if (uIdx !== -1) {
    users[uIdx] = {
      ...users[uIdx],
      currentWeightKg: metric.weightKg,
      heightCm: metric.heightCm,
    };
    saveUsersList(users);
  }

  return newM;
}

export function deleteHealthMetric(id: string, userId?: string): void {
  const all = getAllHealthMetrics();
  const filtered = all.filter((h) => !(h.id === id && (!userId || h.userId === userId)));
  writeJsonList(STORAGE_KEY_HEALTH, filtered);
}

// Sleep Monitoring (Strictly isolated by userId)
export function getUserSleepRecords(userId: string): SleepRecord[] {
  if (!userId) return [];
  const all = readJsonList<SleepRecord>(STORAGE_KEY_SLEEP);
  return all
    .filter((s) => s.userId === userId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function saveSleepRecord(
  input: Omit<SleepRecord, 'id' | 'createdAt' | 'durationMinutes'> & {
    id?: string;
    durationMinutes?: number;
  }
): SleepRecord {
  const all = readJsonList<SleepRecord>(STORAGE_KEY_SLEEP);
  const calcDuration =
    input.durationMinutes && input.durationMinutes > 0
      ? input.durationMinutes
      : calculateSleepDurationMinutes(input.bedtime, input.wakeTime);

  if (input.id) {
    const idx = all.findIndex((s) => s.id === input.id && s.userId === input.userId);
    if (idx !== -1) {
      all[idx] = {
        ...all[idx],
        ...input,
        durationMinutes: calcDuration,
      };
      writeJsonList(STORAGE_KEY_SLEEP, all);
      return all[idx];
    }
  }

  const newRec: SleepRecord = {
    ...input,
    durationMinutes: calcDuration,
    id: `slp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  all.unshift(newRec);
  writeJsonList(STORAGE_KEY_SLEEP, all);

  const goal = getUserGoal(input.userId);
  const targetMin = (goal.dailySleepHours || 8) * 60;
  if (calcDuration >= targetMin) {
    createNotificationIfEnabled(
      input.userId,
      'daily_goal',
      'Target Tidur Harian Tercapai!',
      `Catatan tidur pada ${newRec.date} mencapai ${(calcDuration / 60).toFixed(1)} jam.`
    );
  }

  return newRec;
}

export function deleteSleepRecord(id: string, userId: string): void {
  const all = readJsonList<SleepRecord>(STORAGE_KEY_SLEEP);
  writeJsonList(
    STORAGE_KEY_SLEEP,
    all.filter((s) => !(s.id === id && s.userId === userId))
  );
}

// Body Measurements (Strictly isolated by userId)
export function getUserBodyMeasurements(userId: string): BodyMeasurement[] {
  if (!userId) return [];
  const all = readJsonList<BodyMeasurement>(STORAGE_KEY_BODY_MEASUREMENT);
  return all
    .filter((b) => b.userId === userId)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function saveBodyMeasurement(
  input: Omit<BodyMeasurement, 'id' | 'createdAt'> & { id?: string }
): BodyMeasurement {
  const all = readJsonList<BodyMeasurement>(STORAGE_KEY_BODY_MEASUREMENT);

  if (input.id) {
    const idx = all.findIndex((b) => b.id === input.id && b.userId === input.userId);
    if (idx !== -1) {
      all[idx] = { ...all[idx], ...input };
      writeJsonList(STORAGE_KEY_BODY_MEASUREMENT, all);
      return all[idx];
    }
  }

  const newBM: BodyMeasurement = {
    ...input,
    id: `bm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  all.push(newBM);
  writeJsonList(STORAGE_KEY_BODY_MEASUREMENT, all);

  // Sync user currentWeightKg & heightCm + add HealthMetric entry
  addHealthMetric({
    userId: input.userId,
    date: input.date,
    weightKg: input.weightKg,
    heightCm: input.heightCm,
    bmi: calculateBMI(input.weightKg, input.heightCm).bmi,
    notes: input.notes || 'Diperbarui dari Body Measurement',
  });

  return newBM;
}

export function deleteBodyMeasurement(id: string, userId: string): void {
  const all = readJsonList<BodyMeasurement>(STORAGE_KEY_BODY_MEASUREMENT);
  writeJsonList(
    STORAGE_KEY_BODY_MEASUREMENT,
    all.filter((b) => !(b.id === id && b.userId === userId))
  );
}

// Recovery Monitoring (Strictly isolated by userId)
export function getUserRecoveryRecords(userId: string): RecoveryRecord[] {
  if (!userId) return [];
  const all = readJsonList<RecoveryRecord>(STORAGE_KEY_RECOVERY);
  return all
    .filter((r) => r.userId === userId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function saveRecoveryRecord(
  input: Omit<
    RecoveryRecord,
    'id' | 'createdAt' | 'recoveryScore' | 'statusLabel' | 'recommendation'
  > & { id?: string }
): RecoveryRecord {
  const all = readJsonList<RecoveryRecord>(STORAGE_KEY_RECOVERY);
  const assessment = calculateRecoveryAssessment({
    restingHeartRate: input.restingHeartRate,
    fatigueLevel: input.fatigueLevel,
    muscleSoreness: input.muscleSoreness,
    energyLevel: input.energyLevel,
  });

  if (input.id) {
    const idx = all.findIndex((r) => r.id === input.id && r.userId === input.userId);
    if (idx !== -1) {
      all[idx] = {
        ...all[idx],
        ...input,
        recoveryScore: assessment.score,
        statusLabel: assessment.statusLabel,
        recommendation: assessment.recommendation,
      };
      writeJsonList(STORAGE_KEY_RECOVERY, all);
      return all[idx];
    }
  }

  const newRec: RecoveryRecord = {
    ...input,
    recoveryScore: assessment.score,
    statusLabel: assessment.statusLabel,
    recommendation: assessment.recommendation,
    id: `rec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  all.unshift(newRec);
  writeJsonList(STORAGE_KEY_RECOVERY, all);
  return newRec;
}

export function deleteRecoveryRecord(id: string, userId: string): void {
  const all = readJsonList<RecoveryRecord>(STORAGE_KEY_RECOVERY);
  writeJsonList(
    STORAGE_KEY_RECOVERY,
    all.filter((r) => !(r.id === id && r.userId === userId))
  );
}

// Workout Planner (Strictly isolated by userId)
export function getUserWorkoutPlans(userId: string): WorkoutPlan[] {
  if (!userId) return [];
  const all = readJsonList<WorkoutPlan>(STORAGE_KEY_WORKOUT_PLANS);
  return all
    .filter((p) => p.userId === userId)
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
}

export function saveWorkoutPlan(
  input: Omit<WorkoutPlan, 'id' | 'createdAt'> & { id?: string }
): WorkoutPlan {
  const all = readJsonList<WorkoutPlan>(STORAGE_KEY_WORKOUT_PLANS);
  if (input.id) {
    const idx = all.findIndex((p) => p.id === input.id && p.userId === input.userId);
    if (idx !== -1) {
      all[idx] = { ...all[idx], ...input };
      writeJsonList(STORAGE_KEY_WORKOUT_PLANS, all);
      return all[idx];
    }
  }

  const newPlan: WorkoutPlan = {
    ...input,
    id: `wp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  all.push(newPlan);
  writeJsonList(STORAGE_KEY_WORKOUT_PLANS, all);
  return newPlan;
}

export function deleteWorkoutPlan(id: string, userId: string): void {
  const all = readJsonList<WorkoutPlan>(STORAGE_KEY_WORKOUT_PLANS);
  writeJsonList(
    STORAGE_KEY_WORKOUT_PLANS,
    all.filter((p) => !(p.id === id && p.userId === userId))
  );
}

export function completeWorkoutPlanAndLogActivity(
  planId: string,
  user: UserProfile
): { plan?: WorkoutPlan; activity?: Activity } {
  const all = readJsonList<WorkoutPlan>(STORAGE_KEY_WORKOUT_PLANS);
  const idx = all.findIndex((p) => p.id === planId && p.userId === user.id);
  if (idx === -1) return {};

  const plan = all[idx];
  const categoryToActType: Record<string, Activity['activityType']> = {
    Running: 'running',
    Cycling: 'cycling',
    Strength: 'gym',
    Cardio: 'workout',
    Flexibility: 'workout',
    Other: 'other',
  };

  const actType = categoryToActType[plan.category] || 'workout';
  const durationMin = Math.max(5, plan.estimatedDurationMinutes || 30);
  const calories =
    plan.estimatedCalories > 0
      ? plan.estimatedCalories
      : Math.round(calculateMETCalories(6.0, user.currentWeightKg || 65, durationMin));

  const loggedActivity = saveActivity({
    userId: user.id,
    name: `${plan.title} (Workout Plan)`,
    activityType: actType,
    date: plan.scheduledDate || new Date().toISOString().split('T')[0],
    durationMinutes: durationMin,
    distanceKm: actType === 'running' ? Math.round((durationMin / 6) * 10) / 10 : 0,
    steps: actType === 'running' ? durationMin * 130 : durationMin * 45,
    caloriesBurned: calories,
    averageSpeedKmh: actType === 'running' ? 10 : 0,
    notes: `Diselesaikan dari Workout Planner (${plan.exercises.length} gerakan). ${plan.notes || ''}`.trim(),
    hasGps: false,
    sourceWorkoutPlanId: plan.id,
  });

  all[idx] = {
    ...plan,
    completed: true,
    completedAt: new Date().toISOString(),
    linkedActivityId: loggedActivity.id,
  };
  writeJsonList(STORAGE_KEY_WORKOUT_PLANS, all);

  return { plan: all[idx], activity: loggedActivity };
}

// Challenges (Gamification)
interface StoredChallengeJoin {
  userId: string;
  challengeId: string;
  joinedAt: string;
  completedAt?: string;
}

export function getUserChallenges(
  userId: string,
  activities: Activity[],
  goal: DailyGoal
): ChallengeItem[] {
  const joins = readJsonList<StoredChallengeJoin>(STORAGE_KEY_CHALLENGES).filter(
    (j) => j.userId === userId
  );

  // Calculate metrics for challenges
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 7);
  const sevenDaysStr = sevenDaysAgo.toISOString().split('T')[0];

  const thisMonthPrefix = now.toISOString().slice(0, 7);
  const todayStr = now.toISOString().split('T')[0];

  const activeDaysLast7 = new Set(
    activities.filter((a) => a.date >= sevenDaysStr).map((a) => a.date)
  ).size;

  const runningDistance30d = Math.round(
    activities
      .filter((a) => a.activityType === 'running')
      .reduce((s, a) => s + a.distanceKm, 0) * 10
  ) / 10;

  const monthlyDistance = Math.round(
    activities
      .filter((a) => a.date.startsWith(thisMonthPrefix))
      .reduce((s, a) => s + a.distanceKm, 0) * 10
  ) / 10;

  const stepsToday = activities
    .filter((a) => a.date === todayStr)
    .reduce((s, a) => s + a.steps, 0);

  const templates: Omit<ChallengeItem, 'joined' | 'completed' | 'completedAt'>[] = [
    {
      id: 'chal_7day_activity',
      title: '7-Day Activity Challenge',
      description: 'Catat aktivitas olahraga minimal pada 7 hari berbeda dalam minggu berjalan.',
      targetValue: 7,
      currentValue: Math.min(7, activeDaysLast7),
      unit: 'hari aktif',
      periodLabel: 'Mingguan',
    },
    {
      id: 'chal_30day_running',
      title: '30-Day Running Challenge',
      description: 'Kumpulkan akumulasi jarak lari 30 km dari aktivitas Running Anda.',
      targetValue: 30,
      currentValue: Math.min(30, runningDistance30d),
      unit: 'km lari',
      periodLabel: '30 Hari',
    },
    {
      id: 'chal_monthly_distance',
      title: 'Monthly Distance Challenge',
      description: 'Capai total jarak tempuh 50 km (lari, jalan, atau sepeda) pada bulan ini.',
      targetValue: 50,
      currentValue: Math.min(50, monthlyDistance),
      unit: 'km bulan ini',
      periodLabel: `Bulan ${thisMonthPrefix}`,
    },
    {
      id: 'chal_daily_steps',
      title: 'Daily Steps Challenge',
      description: `Capai target langkah harian Anda (${goal.dailySteps.toLocaleString('id-ID')} langkah) hari ini.`,
      targetValue: goal.dailySteps || 10000,
      currentValue: Math.min(goal.dailySteps || 10000, stepsToday),
      unit: 'langkah',
      periodLabel: 'Harian',
    },
  ];

  return templates.map((tpl) => {
    const joinedRecord = joins.find((j) => j.challengeId === tpl.id);
    const isCompleted = tpl.currentValue >= tpl.targetValue;
    return {
      ...tpl,
      joined: Boolean(joinedRecord),
      completed: isCompleted,
      completedAt: isCompleted ? joinedRecord?.completedAt || todayStr : undefined,
    };
  });
}

export function toggleJoinChallenge(userId: string, challengeId: string): void {
  const all = readJsonList<StoredChallengeJoin>(STORAGE_KEY_CHALLENGES);
  const idx = all.findIndex((j) => j.userId === userId && j.challengeId === challengeId);
  if (idx !== -1) {
    all.splice(idx, 1);
  } else {
    all.push({
      userId,
      challengeId,
      joinedAt: new Date().toISOString(),
    });
  }
  writeJsonList(STORAGE_KEY_CHALLENGES, all);
}

// Social Fitness (Privacy-Safe: Never expose user email addresses)
export interface PublicUserSummary {
  id: string;
  username: string;
  fullName: string;
  avatarUrl?: string;
  bio?: string;
  followersCount: number;
  followingCount: number;
  isFollowedByMe: boolean;
  publicWorkoutsCount: number;
  publicDistanceKm: number;
}

export function getPublicUserSummaries(currentUserId: string): PublicUserSummary[] {
  const users = getUsers();
  const follows = readJsonList<UserFollow>(STORAGE_KEY_FOLLOWS);
  const allActivities = readJsonList<Activity>(STORAGE_KEY_ACTIVITIES);

  return users.map((u) => {
    const publicActs = allActivities.filter(
      (a) => a.userId === u.id && a.visibility !== 'private'
    );
    const followersCount = follows.filter((f) => f.followingId === u.id).length;
    const followingCount = follows.filter((f) => f.followerId === u.id).length;
    const isFollowedByMe = follows.some(
      (f) => f.followerId === currentUserId && f.followingId === u.id
    );
    const publicDistanceKm =
      Math.round(publicActs.reduce((s, a) => s + (a.distanceKm || 0), 0) * 10) / 10;

    return {
      id: u.id,
      username: u.username,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl,
      bio: u.bio,
      followersCount,
      followingCount,
      isFollowedByMe,
      publicWorkoutsCount: publicActs.length,
      publicDistanceKm,
    };
  });
}

export function toggleFollowUser(followerUser: UserProfile, targetUserId: string): boolean {
  if (followerUser.id === targetUserId) return false;
  const follows = readJsonList<UserFollow>(STORAGE_KEY_FOLLOWS);
  const idx = follows.findIndex(
    (f) => f.followerId === followerUser.id && f.followingId === targetUserId
  );

  if (idx !== -1) {
    follows.splice(idx, 1);
    writeJsonList(STORAGE_KEY_FOLLOWS, follows);
    return false;
  } else {
    follows.push({
      id: `flw_${Date.now()}`,
      followerId: followerUser.id,
      followingId: targetUserId,
      createdAt: new Date().toISOString(),
    });
    writeJsonList(STORAGE_KEY_FOLLOWS, follows);

    createNotificationIfEnabled(
      targetUserId,
      'new_follower',
      'Pengikut Baru di VitalTrack',
      `${followerUser.fullName} (@${followerUser.username}) mulai mengikuti profil olahraga Anda.`
    );
    return true;
  }
}

export interface CommunityFeedItem {
  activity: Activity;
  author: {
    id: string;
    username: string;
    fullName: string;
    avatarUrl?: string;
  };
  likes: ActivityLike[];
  comments: ActivityComment[];
  isLikedByMe: boolean;
}

export function getPublicCommunityFeed(currentUserId: string): CommunityFeedItem[] {
  const allActivities = readJsonList<Activity>(STORAGE_KEY_ACTIVITIES);
  const users = getUsers();
  const likes = readJsonList<ActivityLike>(STORAGE_KEY_LIKES);
  const comments = readJsonList<ActivityComment>(STORAGE_KEY_COMMENTS);

  const publicActivities = allActivities.filter((a) => a.visibility !== 'private');

  return publicActivities.map((act) => {
    const author = users.find((u) => u.id === act.userId);
    const actLikes = likes.filter((l) => l.activityId === act.id);
    const actComments = comments.filter((c) => c.activityId === act.id);

    // Strip GPS coordinates if hideGpsRoute is true
    const sanitizedActivity: Activity = act.hideGpsRoute
      ? { ...act, coordinates: undefined }
      : act;

    return {
      activity: sanitizedActivity,
      author: {
        id: author?.id || act.userId,
        username: author?.username || 'atlet',
        fullName: author?.fullName || 'Atlet VitalTrack',
        avatarUrl: author?.avatarUrl,
      },
      likes: actLikes,
      comments: actComments,
      isLikedByMe: actLikes.some((l) => l.userId === currentUserId),
    };
  });
}

export function toggleLikeActivity(activityId: string, currentUser: UserProfile): void {
  const likes = readJsonList<ActivityLike>(STORAGE_KEY_LIKES);
  const idx = likes.findIndex(
    (l) => l.activityId === activityId && l.userId === currentUser.id
  );
  if (idx !== -1) {
    likes.splice(idx, 1);
    writeJsonList(STORAGE_KEY_LIKES, likes);
  } else {
    likes.push({
      id: `lk_${Date.now()}`,
      activityId,
      userId: currentUser.id,
      username: currentUser.username,
      createdAt: new Date().toISOString(),
    });
    writeJsonList(STORAGE_KEY_LIKES, likes);

    const allActs = readJsonList<Activity>(STORAGE_KEY_ACTIVITIES);
    const targetAct = allActs.find((a) => a.id === activityId);
    if (targetAct && targetAct.userId !== currentUser.id) {
      createNotificationIfEnabled(
        targetAct.userId,
        'activity_like',
        'Apresiasi Baru pada Aktivitas Anda',
        `${currentUser.fullName} (@${currentUser.username}) menyukai aktivitas "${targetAct.name}".`
      );
    }
  }
}

export function addActivityComment(
  activityId: string,
  currentUser: UserProfile,
  content: string
): ActivityComment | null {
  const trimmed = content.trim();
  if (!trimmed) return null;

  const comments = readJsonList<ActivityComment>(STORAGE_KEY_COMMENTS);
  const newComment: ActivityComment = {
    id: `cmt_${Date.now()}`,
    activityId,
    userId: currentUser.id,
    username: currentUser.username,
    fullName: currentUser.fullName,
    content: trimmed,
    createdAt: new Date().toISOString(),
  };
  comments.push(newComment);
  writeJsonList(STORAGE_KEY_COMMENTS, comments);

  const allActs = readJsonList<Activity>(STORAGE_KEY_ACTIVITIES);
  const targetAct = allActs.find((a) => a.id === activityId);
  if (targetAct && targetAct.userId !== currentUser.id) {
    createNotificationIfEnabled(
      targetAct.userId,
      'activity_comment',
      'Komentar Baru pada Aktivitas Anda',
      `${currentUser.fullName} berkomentar pada "${targetAct.name}": "${trimmed.slice(0, 60)}"`
    );
  }

  return newComment;
}

// Notification Center & Preferences
export function getUserNotificationPreferences(userId: string): NotificationPreferences {
  const list = readJsonList<NotificationPreferences>(STORAGE_KEY_NOTIF_PREFS);
  return (
    list.find((p) => p.userId === userId) || {
      userId,
      workoutReminder: true,
      waterReminder: true,
      sleepReminder: true,
      dailyGoalAchievement: true,
      challengeCompleted: true,
      newFollower: true,
      activityLikes: true,
      activityComments: true,
    }
  );
}

export function updateUserNotificationPreferences(prefs: NotificationPreferences): void {
  const list = readJsonList<NotificationPreferences>(STORAGE_KEY_NOTIF_PREFS);
  const idx = list.findIndex((p) => p.userId === prefs.userId);
  if (idx !== -1) {
    list[idx] = prefs;
  } else {
    list.push(prefs);
  }
  writeJsonList(STORAGE_KEY_NOTIF_PREFS, list);
}

export function getUserNotifications(userId: string): NotificationItem[] {
  if (!userId) return [];
  const all = readJsonList<NotificationItem>(STORAGE_KEY_NOTIFICATIONS);
  return all
    .filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createNotificationIfEnabled(
  userId: string,
  type: NotificationType,
  title: string,
  message: string
): NotificationItem | null {
  const prefs = getUserNotificationPreferences(userId);
  const mapEnabled: Record<NotificationType, boolean> = {
    workout_reminder: prefs.workoutReminder,
    water_reminder: prefs.waterReminder,
    sleep_reminder: prefs.sleepReminder,
    daily_goal: prefs.dailyGoalAchievement,
    challenge_completed: prefs.challengeCompleted,
    new_follower: prefs.newFollower,
    activity_like: prefs.activityLikes,
    activity_comment: prefs.activityComments,
  };

  if (!mapEnabled[type]) return null;

  const all = readJsonList<NotificationItem>(STORAGE_KEY_NOTIFICATIONS);
  const item: NotificationItem = {
    id: `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId,
    type,
    title,
    message,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  all.unshift(item);
  writeJsonList(STORAGE_KEY_NOTIFICATIONS, all);
  return item;
}

export function markNotificationAsRead(id: string, userId: string): void {
  const all = readJsonList<NotificationItem>(STORAGE_KEY_NOTIFICATIONS);
  const idx = all.findIndex((n) => n.id === id && n.userId === userId);
  if (idx !== -1) {
    all[idx].isRead = true;
    writeJsonList(STORAGE_KEY_NOTIFICATIONS, all);
  }
}

export function markAllNotificationsAsRead(userId: string): void {
  const all = readJsonList<NotificationItem>(STORAGE_KEY_NOTIFICATIONS);
  for (const n of all) {
    if (n.userId === userId) n.isRead = true;
  }
  writeJsonList(STORAGE_KEY_NOTIFICATIONS, all);
}

export function deleteNotification(id: string, userId: string): void {
  const all = readJsonList<NotificationItem>(STORAGE_KEY_NOTIFICATIONS);
  writeJsonList(
    STORAGE_KEY_NOTIFICATIONS,
    all.filter((n) => !(n.id === id && n.userId === userId))
  );
}

// Food Logs (Strictly isolated by userId)
export function getUserFoodLogs(userId: string, date?: string): FoodLog[] {
  if (!userId) return [];
  const all = readJsonList<FoodLog>(STORAGE_KEY_FOOD);
  return all.filter((f) => f.userId === userId && (!date || f.date === date));
}

export function addFoodLog(food: Omit<FoodLog, 'id'>): FoodLog {
  const all = readJsonList<FoodLog>(STORAGE_KEY_FOOD);
  const newF: FoodLog = {
    ...food,
    id: `food_${Date.now()}`,
  };
  all.unshift(newF);
  writeJsonList(STORAGE_KEY_FOOD, all);
  return newF;
}

export function deleteFoodLog(id: string, userId?: string): void {
  const all = readJsonList<FoodLog>(STORAGE_KEY_FOOD);
  const filtered = all.filter((f) => !(f.id === id && (!userId || f.userId === userId)));
  writeJsonList(STORAGE_KEY_FOOD, filtered);
}

// Water Logs (Strictly isolated by userId)
export function getUserWaterLogs(userId: string, date?: string): WaterLog[] {
  if (!userId) return [];
  const all = readJsonList<WaterLog>(STORAGE_KEY_WATER);
  return all.filter((w) => w.userId === userId && (!date || w.date === date));
}

export function addWaterLog(water: Omit<WaterLog, 'id' | 'timestamp'>): WaterLog {
  const all = readJsonList<WaterLog>(STORAGE_KEY_WATER);
  const newW: WaterLog = {
    ...water,
    id: `w_${Date.now()}`,
    timestamp: new Date().toISOString(),
  };
  all.unshift(newW);
  writeJsonList(STORAGE_KEY_WATER, all);
  return newW;
}

export function deleteWaterLog(id: string, userId?: string): void {
  const all = readJsonList<WaterLog>(STORAGE_KEY_WATER);
  const filtered = all.filter((w) => !(w.id === id && (!userId || w.userId === userId)));
  writeJsonList(STORAGE_KEY_WATER, filtered);
}
