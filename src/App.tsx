import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  getAuthenticatedUser,
  logoutAccount,
  updateAccountProfile,
  changeAccountPassword,
  getUserGoal,
  updateUserGoal,
  getUserActivities,
  saveActivity,
  deleteActivity,
  getUserHealthMetrics,
  addHealthMetric,
  deleteHealthMetric,
  getUserFoodLogs,
  addFoodLog,
  deleteFoodLog,
  getUserWaterLogs,
  addWaterLog,
  deleteWaterLog,
  getUserSleepRecords,
  saveSleepRecord,
  deleteSleepRecord,
  getUserBodyMeasurements,
  saveBodyMeasurement,
  deleteBodyMeasurement,
  getUserRecoveryRecords,
  saveRecoveryRecord,
  deleteRecoveryRecord,
  getUserWorkoutPlans,
  saveWorkoutPlan,
  deleteWorkoutPlan,
  completeWorkoutPlanAndLogActivity,
  getUserChallenges,
  toggleJoinChallenge,
  getUserNotifications,
  getUserNotificationPreferences,
  updateUserNotificationPreferences,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  createNotificationIfEnabled,
} from './utils/storage.ts';
import {
  UserProfile,
  DailyGoal,
  Activity,
  HealthMetric,
  FoodLog,
  WaterLog,
  SleepRecord,
  BodyMeasurement,
  RecoveryRecord,
  WorkoutPlan,
  NotificationItem,
  NotificationPreferences,
  NotificationType,
  ActiveTab,
  AuthScreen,
} from './types/index.ts';
import { WelcomePage } from './components/WelcomePage.tsx';
import { RegisterPage } from './components/RegisterPage.tsx';
import { LoginPage } from './components/LoginPage.tsx';
import { VerifyEmailPage } from './components/VerifyEmailPage.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { Header } from './components/Header.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { ActivitiesView } from './components/ActivitiesView.tsx';
import { LiveGpsTrackerModal } from './components/LiveGpsTrackerModal.tsx';
import { CalorieCalculatorView } from './components/CalorieCalculatorView.tsx';
import { HealthBmiView } from './components/HealthBmiView.tsx';
import { NutritionWaterView } from './components/NutritionWaterView.tsx';
import { SleepMonitoringView } from './components/SleepMonitoringView.tsx';
import { BodyMeasurementView } from './components/BodyMeasurementView.tsx';
import { RecoveryMonitoringView } from './components/RecoveryMonitoringView.tsx';
import { WorkoutPlannerView } from './components/WorkoutPlannerView.tsx';
import { PersonalRecordsView } from './components/PersonalRecordsView.tsx';
import { HealthReportsView } from './components/HealthReportsView.tsx';
import { AchievementsView } from './components/AchievementsView.tsx';
import { ActivityInsightsView } from './components/ActivityInsightsView.tsx';
import { SocialCommunityView } from './components/SocialCommunityView.tsx';
import { AiAssistantView } from './components/AiAssistantView.tsx';
import { NotificationCenterView } from './components/NotificationCenterView.tsx';
import { ProfileView } from './components/ProfileView.tsx';
import { WindowsSetupView } from './components/WindowsSetupView.tsx';
import { getFirstName } from './utils/authLogic.ts';

export default function App() {
  // Authentication State (null when not logged in or unverified)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getAuthenticatedUser());
  const [authScreen, setAuthScreen] = useState<AuthScreen>('welcome');
  const [pendingVerifyUser, setPendingVerifyUser] = useState<UserProfile | null>(null);
  const [emailChangeVerifyTarget, setEmailChangeVerifyTarget] = useState<string | null>(null);
  const [loginPrefillUser, setLoginPrefillUser] = useState<string>('');
  const [loginSuccessNotice, setLoginSuccessNotice] = useState<string | null>(null);

  // Dashboard Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGpsModalOpen, setIsGpsModalOpen] = useState(false);
  const [selectedActivityDetail, setSelectedActivityDetail] = useState<Activity | null>(null);

  // Per-User Isolated Data State
  const [goal, setGoal] = useState<DailyGoal>(() =>
    currentUser
      ? getUserGoal(currentUser.id)
      : {
          userId: '',
          dailySteps: 10000,
          dailyCalories: 500,
          dailyWorkoutMinutes: 45,
          dailyWaterMl: 2500,
          dailySleepHours: 8,
        }
  );
  const [activities, setActivities] = useState<Activity[]>(() =>
    currentUser ? getUserActivities(currentUser.id) : []
  );
  const [healthMetrics, setHealthMetrics] = useState<HealthMetric[]>(() =>
    currentUser ? getUserHealthMetrics(currentUser.id) : []
  );
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>(() =>
    currentUser ? getUserFoodLogs(currentUser.id) : []
  );
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>(() =>
    currentUser ? getUserWaterLogs(currentUser.id) : []
  );
  const [sleepRecords, setSleepRecords] = useState<SleepRecord[]>(() =>
    currentUser ? getUserSleepRecords(currentUser.id) : []
  );
  const [bodyMeasurements, setBodyMeasurements] = useState<BodyMeasurement[]>(() =>
    currentUser ? getUserBodyMeasurements(currentUser.id) : []
  );
  const [recoveryRecords, setRecoveryRecords] = useState<RecoveryRecord[]>(() =>
    currentUser ? getUserRecoveryRecords(currentUser.id) : []
  );
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>(() =>
    currentUser ? getUserWorkoutPlans(currentUser.id) : []
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    currentUser ? getUserNotifications(currentUser.id) : []
  );
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>(() =>
    currentUser
      ? getUserNotificationPreferences(currentUser.id)
      : {
          userId: '',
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
  const [challengeTick, setChallengeTick] = useState(0);

  // Global Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Prevent browser back button from restoring dashboard after logout
  useEffect(() => {
    const handlePopState = () => {
      const authed = getAuthenticatedUser();
      if (!authed) {
        setCurrentUser(null);
        setAuthScreen('welcome');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Reload isolated user data whenever currentUser changes
  useEffect(() => {
    if (!currentUser) {
      setActivities([]);
      setHealthMetrics([]);
      setFoodLogs([]);
      setWaterLogs([]);
      setSleepRecords([]);
      setBodyMeasurements([]);
      setRecoveryRecords([]);
      setWorkoutPlans([]);
      setNotifications([]);
      return;
    }
    setGoal(getUserGoal(currentUser.id));
    setActivities(getUserActivities(currentUser.id));
    setHealthMetrics(getUserHealthMetrics(currentUser.id));
    setFoodLogs(getUserFoodLogs(currentUser.id));
    setWaterLogs(getUserWaterLogs(currentUser.id));
    setSleepRecords(getUserSleepRecords(currentUser.id));
    setBodyMeasurements(getUserBodyMeasurements(currentUser.id));
    setRecoveryRecords(getUserRecoveryRecords(currentUser.id));
    setWorkoutPlans(getUserWorkoutPlans(currentUser.id));
    setNotifications(getUserNotifications(currentUser.id));
    setNotificationPrefs(getUserNotificationPreferences(currentUser.id));
  }, [currentUser?.id]);

  const challenges = useMemo(() => {
    if (!currentUser) return [];
    return getUserChallenges(currentUser.id, activities, goal);
  }, [currentUser?.id, activities, goal, challengeTick]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  // Auth Handlers
  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setActiveTab('dashboard');
    setLoginSuccessNotice(null);
    showToast(`Selamat datang kembali, ${getFirstName(user.fullName, user.username)}!`);
  };

  const handleLogout = () => {
    logoutAccount();
    setCurrentUser(null);
    setSelectedActivityDetail(null);
    setIsGpsModalOpen(false);
    setEmailChangeVerifyTarget(null);
    setActiveTab('dashboard');
    setAuthScreen('welcome');
    showToast('Anda telah berhasil logout.');
  };

  // Profile & Password Handlers
  const handleUpdateProfile = (updates: {
    fullName: string;
    username: string;
    email: string;
    gender: 'male' | 'female' | 'other';
    heightCm: number;
    currentWeightKg: number;
    targetWeightKg: number;
    bio?: string;
    avatarUrl?: string;
  }) => {
    if (!currentUser) return { ok: false, error: 'Sesi tidak ditemukan.' };
    const res = updateAccountProfile(currentUser.id, updates);
    if (res.ok && res.user) {
      setCurrentUser(res.user);
      setHealthMetrics(getUserHealthMetrics(res.user.id));
      if (!res.emailChangePendingVerification) {
        showToast(`Profil "${res.user.fullName}" berhasil diperbarui!`);
      }
    }
    return res;
  };

  const handleUpdateGoal = (updatedGoal: DailyGoal) => {
    if (!currentUser) return;
    const goalWithUser = { ...updatedGoal, userId: currentUser.id };
    updateUserGoal(goalWithUser);
    setGoal(goalWithUser);
  };

  const handleChangePassword = (currentPassword: string, newPassword: string) => {
    if (!currentUser) return { ok: false, error: 'Sesi tidak ditemukan.' };
    const res = changeAccountPassword(currentUser.id, currentPassword, newPassword);
    if (res.ok) {
      showToast('Password berhasil diperbarui!');
    }
    return res;
  };

  // Activity Handlers
  const handleSaveActivity = (actData: Omit<Activity, 'id' | 'createdAt'> & { id?: string }) => {
    if (!currentUser) return;
    const saved = saveActivity({ ...actData, userId: currentUser.id });
    setActivities(getUserActivities(currentUser.id));
    setNotifications(getUserNotifications(currentUser.id));
    showToast(`Aktivitas "${saved.name}" berhasil disimpan!`);

    if (saved.caloriesBurned >= 300) {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    }
  };

  const handleDeleteActivity = (id: string) => {
    if (!currentUser) return;
    deleteActivity(id, currentUser.id);
    setActivities(getUserActivities(currentUser.id));
    showToast('Aktivitas berhasil dihapus.');
  };

  // Health Metric Handlers
  const handleAddHealthMetric = (m: Omit<HealthMetric, 'id'>) => {
    if (!currentUser) return;
    addHealthMetric({ ...m, userId: currentUser.id });
    setHealthMetrics(getUserHealthMetrics(currentUser.id));
    const refreshedUser = getAuthenticatedUser();
    if (refreshedUser) setCurrentUser(refreshedUser);
    showToast('Catatan berat badan & BMI berhasil ditambahkan!');
  };

  const handleDeleteHealthMetric = (id: string) => {
    if (!currentUser) return;
    deleteHealthMetric(id, currentUser.id);
    setHealthMetrics(getUserHealthMetrics(currentUser.id));
    showToast('Catatan kesehatan telah dihapus.');
  };

  const handleUpdateTargetWeight = (newTarget: number) => {
    if (!currentUser) return;
    const res = updateAccountProfile(currentUser.id, {
      fullName: currentUser.fullName,
      username: currentUser.username,
      email: currentUser.email,
      gender: currentUser.gender,
      heightCm: currentUser.heightCm,
      currentWeightKg: currentUser.currentWeightKg,
      targetWeightKg: newTarget,
      bio: currentUser.bio,
      avatarUrl: currentUser.avatarUrl,
    });
    if (res.ok && res.user) {
      setCurrentUser(res.user);
      showToast(`Target berat badan diperbarui menjadi ${newTarget} kg!`);
    }
  };

  // Sleep Handlers
  const handleSaveSleep = (
    rec: Omit<SleepRecord, 'id' | 'createdAt' | 'durationMinutes'> & {
      id?: string;
      durationMinutes?: number;
    }
  ) => {
    if (!currentUser) return;
    saveSleepRecord({ ...rec, userId: currentUser.id });
    setSleepRecords(getUserSleepRecords(currentUser.id));
    setNotifications(getUserNotifications(currentUser.id));
    showToast('Catatan tidur berhasil disimpan!');
  };

  const handleDeleteSleep = (id: string) => {
    if (!currentUser) return;
    deleteSleepRecord(id, currentUser.id);
    setSleepRecords(getUserSleepRecords(currentUser.id));
    showToast('Catatan tidur dihapus.');
  };

  const handleUpdateSleepGoal = (hours: number) => {
    if (!currentUser) return;
    const updatedGoal = { ...goal, userId: currentUser.id, dailySleepHours: hours };
    updateUserGoal(updatedGoal);
    setGoal(updatedGoal);
    showToast(`Target tidur harian diperbarui menjadi ${hours} jam!`);
  };

  // Body Measurement Handlers
  const handleSaveBodyMeasurement = (
    m: Omit<BodyMeasurement, 'id' | 'createdAt'> & { id?: string }
  ) => {
    if (!currentUser) return;
    saveBodyMeasurement({ ...m, userId: currentUser.id });
    setBodyMeasurements(getUserBodyMeasurements(currentUser.id));
    setHealthMetrics(getUserHealthMetrics(currentUser.id));
    const refreshed = getAuthenticatedUser();
    if (refreshed) setCurrentUser(refreshed);
    showToast('Pengukuran tubuh berhasil disimpan!');
  };

  const handleDeleteBodyMeasurement = (id: string) => {
    if (!currentUser) return;
    deleteBodyMeasurement(id, currentUser.id);
    setBodyMeasurements(getUserBodyMeasurements(currentUser.id));
    showToast('Catatan pengukuran tubuh dihapus.');
  };

  // Recovery Handlers
  const handleSaveRecovery = (
    rec: Omit<
      RecoveryRecord,
      'id' | 'createdAt' | 'recoveryScore' | 'statusLabel' | 'recommendation'
    >
  ) => {
    if (!currentUser) return;
    saveRecoveryRecord({ ...rec, userId: currentUser.id });
    setRecoveryRecords(getUserRecoveryRecords(currentUser.id));
    showToast('Evaluasi pemulihan tubuh berhasil disimpan!');
  };

  const handleDeleteRecovery = (id: string) => {
    if (!currentUser) return;
    deleteRecoveryRecord(id, currentUser.id);
    setRecoveryRecords(getUserRecoveryRecords(currentUser.id));
    showToast('Catatan pemulihan dihapus.');
  };

  // Workout Planner Handlers
  const handleSaveWorkoutPlan = (
    plan: Omit<WorkoutPlan, 'id' | 'createdAt'> & { id?: string }
  ) => {
    if (!currentUser) return;
    saveWorkoutPlan({ ...plan, userId: currentUser.id });
    setWorkoutPlans(getUserWorkoutPlans(currentUser.id));
    showToast('Jadwal Workout Plan berhasil disimpan!');
  };

  const handleDeleteWorkoutPlan = (id: string) => {
    if (!currentUser) return;
    deleteWorkoutPlan(id, currentUser.id);
    setWorkoutPlans(getUserWorkoutPlans(currentUser.id));
    showToast('Jadwal latihan dihapus.');
  };

  const handleCompleteWorkoutPlan = (planId: string) => {
    if (!currentUser) return;
    const res = completeWorkoutPlanAndLogActivity(planId, currentUser);
    if (res.plan && res.activity) {
      setWorkoutPlans(getUserWorkoutPlans(currentUser.id));
      setActivities(getUserActivities(currentUser.id));
      setNotifications(getUserNotifications(currentUser.id));
      confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
      showToast(`Workout "${res.plan.title}" selesai & tercatat ke Riwayat Aktivitas!`);
    }
  };

  // Nutrition & Water Handlers
  const handleAddFood = (f: Omit<FoodLog, 'id'>) => {
    if (!currentUser) return;
    addFoodLog({ ...f, userId: currentUser.id });
    setFoodLogs(getUserFoodLogs(currentUser.id));
    showToast(`Menu "${f.foodName}" (${f.calories} kcal) dicatat!`);
  };

  const handleDeleteFood = (id: string) => {
    if (!currentUser) return;
    deleteFoodLog(id, currentUser.id);
    setFoodLogs(getUserFoodLogs(currentUser.id));
    showToast('Catatan makanan dihapus.');
  };

  const handleAddWater = (w: Omit<WaterLog, 'id' | 'timestamp'>) => {
    if (!currentUser) return;
    addWaterLog({ ...w, userId: currentUser.id });
    setWaterLogs(getUserWaterLogs(currentUser.id));
    showToast(`Ditambahkan ${w.amountMl} ml air minum!`);
  };

  const handleDeleteWater = (id: string) => {
    if (!currentUser) return;
    deleteWaterLog(id, currentUser.id);
    setWaterLogs(getUserWaterLogs(currentUser.id));
    showToast('Catatan air minum dihapus.');
  };

  const handleUpdateWaterGoal = (newGoalMl: number) => {
    if (!currentUser) return;
    const updated = { ...goal, userId: currentUser.id, dailyWaterMl: newGoalMl };
    updateUserGoal(updated);
    setGoal(updated);
    showToast(`Target air minum diperbarui menjadi ${newGoalMl} ml!`);
  };

  // Today calculations for Dashboard
  const todayStr = new Date().toISOString().split('T')[0];
  const waterAmountToday = useMemo(() => {
    return waterLogs
      .filter((w) => w.date === todayStr)
      .reduce((acc, curr) => acc + curr.amountMl, 0);
  }, [waterLogs, todayStr]);

  const foodCaloriesToday = useMemo(() => {
    return Math.round(
      foodLogs
        .filter((f) => f.date === todayStr)
        .reduce((acc, curr) => acc + curr.calories, 0)
    );
  }, [foodLogs, todayStr]);

  // If authenticated user requested an email change OTP verification
  if (currentUser && emailChangeVerifyTarget) {
    return (
      <VerifyEmailPage
        user={currentUser}
        purpose="email_change"
        targetEmail={emailChangeVerifyTarget}
        onBack={() => setEmailChangeVerifyTarget(null)}
        onVerificationSuccess={(verifiedUser, msg) => {
          setCurrentUser(verifiedUser);
          setEmailChangeVerifyTarget(null);
          showToast(msg);
        }}
      />
    );
  }

  // If user is NOT authenticated, render Welcome, Register, VerifyEmail, or Login screen
  if (!currentUser) {
    return (
      <>
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#18212B] text-white border border-[#22C55E] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-ping" />
            <span>{toastMessage}</span>
          </div>
        )}

        {authScreen === 'welcome' && (
          <WelcomePage
            onStartRegister={() => {
              setLoginSuccessNotice(null);
              setAuthScreen('register');
            }}
            onStartLogin={() => {
              setLoginSuccessNotice(null);
              setAuthScreen('login');
            }}
          />
        )}

        {authScreen === 'register' && (
          <RegisterPage
            onBackToWelcome={() => setAuthScreen('welcome')}
            onGoToLogin={(prefillUsername, registeredMessage) => {
              setLoginPrefillUser(prefillUsername || '');
              setLoginSuccessNotice(registeredMessage || null);
              setAuthScreen('login');
            }}
            onRequireEmailVerification={(newUser) => {
              setPendingVerifyUser(newUser);
              setAuthScreen('verify_email');
            }}
          />
        )}

        {authScreen === 'verify_email' && pendingVerifyUser && (
          <VerifyEmailPage
            user={pendingVerifyUser}
            purpose="registration"
            onBack={() => setAuthScreen('login')}
            onVerificationSuccess={(verifiedUser, message) => {
              setPendingVerifyUser(null);
              setLoginPrefillUser(verifiedUser.username);
              setLoginSuccessNotice(message);
              setAuthScreen('login');
              showToast('Email berhasil diverifikasi! Silakan login.');
            }}
          />
        )}

        {authScreen === 'login' && (
          <LoginPage
            initialIdentifier={loginPrefillUser}
            successNotice={loginSuccessNotice}
            onBackToWelcome={() => setAuthScreen('welcome')}
            onGoToRegister={() => {
              setLoginSuccessNotice(null);
              setAuthScreen('register');
            }}
            onLoginSuccess={handleLoginSuccess}
            onRequireEmailVerification={(unverifiedUser) => {
              setPendingVerifyUser(unverifiedUser);
              setAuthScreen('verify_email');
            }}
          />
        )}
      </>
    );
  }

  // Authenticated & Verified Personalized Dashboard
  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#F8FAFC] flex flex-col md:flex-row antialiased selection:bg-[#22C55E]/30 selection:text-[#22C55E]">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'gps') {
            setIsGpsModalOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        currentUser={currentUser}
        unreadNotificationsCount={unreadNotificationsCount}
        onOpenProfile={() => setActiveTab('profile')}
        onLogout={handleLogout}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <Header
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          currentUser={currentUser}
          unreadNotificationsCount={unreadNotificationsCount}
          onStartGps={() => setIsGpsModalOpen(true)}
          onAddActivity={() => setActiveTab('activities')}
          onOpenNotifications={() => setActiveTab('notifications')}
          onOpenAiAssistant={() => setActiveTab('ai_assistant')}
        />

        {/* Global Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#18212B] text-white border border-[#22C55E] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold no-print">
            <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-ping" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Tab Views */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              currentUser={currentUser}
              goal={goal}
              activities={activities}
              healthMetrics={healthMetrics}
              waterAmountToday={waterAmountToday}
              foodCaloriesToday={foodCaloriesToday}
              onSelectActivity={(act) => setSelectedActivityDetail(act)}
              onStartGps={() => setIsGpsModalOpen(true)}
              onAddActivity={() => setActiveTab('activities')}
              onNavigateTab={(t) => setActiveTab(t)}
            />
          )}

          {activeTab === 'activities' && (
            <ActivitiesView
              activities={activities}
              currentUser={currentUser}
              onSaveActivity={handleSaveActivity}
              onDeleteActivity={handleDeleteActivity}
              onStartGps={() => setIsGpsModalOpen(true)}
              selectedActivityDetail={selectedActivityDetail}
              onCloseDetail={() => setSelectedActivityDetail(null)}
              onOpenDetail={(act) => setSelectedActivityDetail(act)}
            />
          )}

          {activeTab === 'workout_planner' && (
            <WorkoutPlannerView
              userId={currentUser.id}
              workoutPlans={workoutPlans}
              onSavePlan={handleSaveWorkoutPlan}
              onDeletePlan={handleDeleteWorkoutPlan}
              onCompletePlan={handleCompleteWorkoutPlan}
            />
          )}

          {activeTab === 'personal_records' && (
            <PersonalRecordsView activities={activities} />
          )}

          {activeTab === 'health' && (
            <HealthBmiView
              currentUser={currentUser}
              healthMetrics={healthMetrics}
              onAddMetric={handleAddHealthMetric}
              onDeleteMetric={handleDeleteHealthMetric}
              onUpdateTargetWeight={handleUpdateTargetWeight}
            />
          )}

          {activeTab === 'body_measurement' && (
            <BodyMeasurementView
              currentUser={currentUser}
              measurements={bodyMeasurements}
              onSaveMeasurement={handleSaveBodyMeasurement}
              onDeleteMeasurement={handleDeleteBodyMeasurement}
            />
          )}

          {activeTab === 'sleep' && (
            <SleepMonitoringView
              userId={currentUser.id}
              sleepRecords={sleepRecords}
              dailySleepGoalHours={goal.dailySleepHours || 8}
              onSaveSleep={handleSaveSleep}
              onDeleteSleep={handleDeleteSleep}
              onUpdateSleepGoal={handleUpdateSleepGoal}
            />
          )}

          {activeTab === 'recovery' && (
            <RecoveryMonitoringView
              userId={currentUser.id}
              recoveryRecords={recoveryRecords}
              onSaveRecovery={handleSaveRecovery}
              onDeleteRecovery={handleDeleteRecovery}
            />
          )}

          {activeTab === 'calculator' && (
            <CalorieCalculatorView
              currentUser={currentUser}
              onSaveAsActivity={handleSaveActivity}
            />
          )}

          {activeTab === 'nutrition' && (
            <NutritionWaterView
              currentUser={currentUser}
              goal={goal}
              foodLogs={foodLogs}
              waterLogs={waterLogs}
              onAddFood={handleAddFood}
              onDeleteFood={handleDeleteFood}
              onAddWater={handleAddWater}
              onDeleteWater={handleDeleteWater}
              onUpdateWaterGoal={handleUpdateWaterGoal}
            />
          )}

          {activeTab === 'reports' && (
            <HealthReportsView
              currentUser={currentUser}
              activities={activities}
              foodLogs={foodLogs}
              waterLogs={waterLogs}
              sleepRecords={sleepRecords}
              healthMetrics={healthMetrics}
              workoutPlans={workoutPlans}
            />
          )}

          {activeTab === 'achievements' && (
            <AchievementsView
              activities={activities}
              sleepRecords={sleepRecords}
              goal={goal}
              challenges={challenges}
              onToggleJoinChallenge={(challengeId) => {
                toggleJoinChallenge(currentUser.id, challengeId);
                setChallengeTick((t) => t + 1);
                showToast('Status partisipasi challenge diperbarui!');
              }}
            />
          )}

          {activeTab === 'insights' && (
            <ActivityInsightsView
              activities={activities}
              sleepRecords={sleepRecords}
              healthMetrics={healthMetrics}
              goal={goal}
            />
          )}

          {activeTab === 'social' && (
            <SocialCommunityView
              currentUser={currentUser}
              userActivities={activities}
              onUpdateActivityPrivacy={(act, vis, hideRoute) => {
                saveActivity({
                  ...act,
                  visibility: vis,
                  hideGpsRoute: hideRoute,
                });
                setActivities(getUserActivities(currentUser.id));
                showToast('Pengaturan privasi aktivitas diperbarui!');
              }}
              onRefreshNotifications={() => {
                setNotifications(getUserNotifications(currentUser.id));
              }}
            />
          )}

          {activeTab === 'ai_assistant' && (
            <AiAssistantView
              currentUser={currentUser}
              activities={activities}
              sleepRecords={sleepRecords}
              recoveryRecords={recoveryRecords}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationCenterView
              notifications={notifications}
              preferences={notificationPrefs}
              onMarkRead={(id) => {
                markNotificationAsRead(id, currentUser.id);
                setNotifications(getUserNotifications(currentUser.id));
              }}
              onMarkAllRead={() => {
                markAllNotificationsAsRead(currentUser.id);
                setNotifications(getUserNotifications(currentUser.id));
                showToast('Semua notifikasi telah ditandai dibaca.');
              }}
              onDeleteNotification={(id) => {
                deleteNotification(id, currentUser.id);
                setNotifications(getUserNotifications(currentUser.id));
              }}
              onUpdatePreferences={(prefs) => {
                updateUserNotificationPreferences(prefs);
                setNotificationPrefs(prefs);
                showToast('Preferensi notifikasi disimpan!');
              }}
              onTriggerReminder={(type: NotificationType, title: string, message: string) => {
                const created = createNotificationIfEnabled(
                  currentUser.id,
                  type,
                  title,
                  message
                );
                if (created) {
                  setNotifications(getUserNotifications(currentUser.id));
                  showToast(`Notifikasi "${title}" ditambahkan!`);
                } else {
                  showToast('Jenis notifikasi ini sedang dinonaktifkan pada Preferensi Anda.');
                }
              }}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              currentUser={currentUser}
              goal={goal}
              onUpdateProfile={handleUpdateProfile}
              onUpdateGoal={handleUpdateGoal}
              onChangePassword={handleChangePassword}
              onLogout={handleLogout}
              onRequestEmailChangeVerification={(pendingEmail) => {
                setEmailChangeVerifyTarget(pendingEmail);
              }}
              onOpenWindowsSetup={() => setActiveTab('windows11')}
            />
          )}

          {activeTab === 'windows11' && <WindowsSetupView />}
        </main>
      </div>

      {/* Live GPS Tracker Modal */}
      <LiveGpsTrackerModal
        currentUser={currentUser}
        isOpen={isGpsModalOpen}
        onClose={() => setIsGpsModalOpen(false)}
        onFinishSession={(act) => {
          handleSaveActivity(act);
          setActiveTab('activities');
        }}
      />
    </div>
  );
}
