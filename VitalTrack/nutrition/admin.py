from django.contrib import admin
from .models import FoodLog, WaterLog

@admin.register(FoodLog)
class FoodLogAdmin(admin.ModelAdmin):
    list_display = ('food_name', 'user', 'meal_category', 'calories', 'quantity', 'date')
    list_filter = ('meal_category', 'date')
    search_fields = ('food_name', 'user__username', 'notes')

@admin.register(WaterLog)
class WaterLogAdmin(admin.ModelAdmin):
    list_display = ('user', 'amount_ml', 'date', 'recorded_at')
    list_filter = ('date',)
