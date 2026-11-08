import json
from datetime import timedelta
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.views.decorators.cache import never_cache
from django.utils import timezone
from django.db.models import Sum
from activities.models import Activity
from health.models import HealthMetric
from nutrition.models import WaterLog, FoodLog

def welcome_view(request):
    if request.user.is_authenticated:
        return redirect('dashboard')
    return render(request, 'welcome.html')

@never_cache
@login_required
def dashboard_home(request):
    user = request.user
    today = timezone.now().date()
    profile = user.profile
    goal = user.daily_goal

    # Today's aggregated stats (strictly filtered by request.user)
    today_activities = Activity.objects.filter(user=user, date=today)
    today_calories = today_activities.aggregate(Sum('calories_burned'))['calories_burned__sum'] or 0.0
    today_duration = today_activities.aggregate(Sum('duration_minutes'))['duration_minutes__sum'] or 0
    today_distance = today_activities.aggregate(Sum('distance_km'))['distance_km__sum'] or 0.0
    today_steps = today_activities.aggregate(Sum('steps'))['steps__sum'] or 0

    # Today's water intake
    today_water = WaterLog.objects.filter(user=user, date=today).aggregate(Sum('amount_ml'))['amount_ml__sum'] or 0

    # Today's food calories
    today_food_cal = FoodLog.objects.filter(user=user, date=today).aggregate(Sum('calories'))['calories__sum'] or 0.0

    # Goal percentages
    steps_pct = min(100, int((today_steps / goal.daily_steps * 100))) if goal.daily_steps > 0 else 0
    cal_pct = min(100, int((today_calories / goal.daily_calories * 100))) if goal.daily_calories > 0 else 0
    duration_pct = min(100, int((today_duration / goal.daily_workout_minutes * 100))) if goal.daily_workout_minutes > 0 else 0
    water_pct = min(100, int((today_water / goal.daily_water_ml * 100))) if goal.daily_water_ml > 0 else 0

    # Weekly chart data (last 7 days including today)
    weekly_labels = []
    weekly_calories = []
    weekly_durations = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_acts = Activity.objects.filter(user=user, date=day)
        day_cal = day_acts.aggregate(Sum('calories_burned'))['calories_burned__sum'] or 0.0
        day_dur = day_acts.aggregate(Sum('duration_minutes'))['duration_minutes__sum'] or 0
        weekly_labels.append(day.strftime('%a (%d)'))
        weekly_calories.append(round(day_cal, 1))
        weekly_durations.append(day_dur)

    # Monthly activity breakdown by type (last 30 days)
    month_ago = today - timedelta(days=30)
    month_acts = Activity.objects.filter(user=user, date__gte=month_ago)
    category_counts = {}
    for choice_key, choice_label in Activity.ACTIVITY_TYPE_CHOICES:
        cnt = month_acts.filter(activity_type=choice_key).count()
        if cnt > 0:
            category_counts[choice_label] = cnt

    # Latest weight and BMI
    latest_metric = HealthMetric.objects.filter(user=user).order_by('-date', '-created_at').first()
    current_weight = latest_metric.weight_kg if latest_metric else profile.current_weight_kg
    current_bmi = latest_metric.bmi if latest_metric else profile.calculate_bmi()
    bmi_category = latest_metric.bmi_category() if latest_metric else profile.bmi_category()

    # Recent activities (last 5)
    recent_activities = Activity.objects.filter(user=user).order_by('-date', '-created_at')[:5]

    context = {
        'today': today,
        'profile': profile,
        'goal': goal,
        'today_calories': round(today_calories, 1),
        'today_duration': today_duration,
        'today_distance': round(today_distance, 2),
        'today_steps': today_steps,
        'today_water': today_water,
        'today_food_cal': round(today_food_cal, 1),
        'steps_pct': steps_pct,
        'cal_pct': cal_pct,
        'duration_pct': duration_pct,
        'water_pct': water_pct,
        'weekly_labels_json': json.dumps(weekly_labels),
        'weekly_calories_json': json.dumps(weekly_calories),
        'weekly_durations_json': json.dumps(weekly_durations),
        'category_labels_json': json.dumps(list(category_counts.keys())),
        'category_data_json': json.dumps(list(category_counts.values())),
        'current_weight': current_weight,
        'current_bmi': current_bmi,
        'bmi_category': bmi_category,
        'recent_activities': recent_activities,
    }
    return render(request, 'dashboard/index.html', context)
