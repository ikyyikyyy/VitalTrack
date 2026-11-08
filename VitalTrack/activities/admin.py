from django.contrib import admin
from .models import Activity, GPSCoordinate

class GPSCoordinateInline(admin.TabularInline):
    model = GPSCoordinate
    extra = 0
    readonly_fields = ('latitude', 'longitude', 'sequence', 'recorded_at')

@admin.register(Activity)
class ActivityAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'activity_type', 'date', 'duration_minutes', 'distance_km', 'calories_burned')
    list_filter = ('activity_type', 'date', 'has_gps')
    search_fields = ('name', 'user__username', 'notes')
    inlines = [GPSCoordinateInline]
