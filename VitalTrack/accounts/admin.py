from django.contrib import admin
from .models import UserProfile, DailyGoal

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'gender', 'height_cm', 'current_weight_kg', 'target_weight_kg')
    search_fields = ('user__username', 'user__email')

@admin.register(DailyGoal)
class DailyGoalAdmin(admin.ModelAdmin):
    list_display = ('user', 'daily_steps', 'daily_calories', 'daily_workout_minutes', 'daily_water_ml')
