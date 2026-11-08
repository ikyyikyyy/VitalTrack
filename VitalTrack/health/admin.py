from django.contrib import admin
from .models import HealthMetric

@admin.register(HealthMetric)
class HealthMetricAdmin(admin.ModelAdmin):
    list_display = ('user', 'date', 'weight_kg', 'height_cm', 'bmi', 'resting_heart_rate')
    list_filter = ('date',)
    search_fields = ('user__username', 'notes')
