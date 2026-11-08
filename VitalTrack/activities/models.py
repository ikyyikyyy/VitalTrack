from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class Activity(models.Model):
    ACTIVITY_TYPE_CHOICES = (
        ('running', 'Running / Lari'),
        ('walking', 'Walking / Jalan'),
        ('cycling', 'Cycling / Bersepeda'),
        ('swimming', 'Swimming / Renang'),
        ('hiking', 'Hiking / Mendaki'),
        ('gym', 'Gym / Angkat Beban'),
        ('workout', 'Workout / Kalistenik'),
        ('other', 'Other / Lainnya'),
    )
    VISIBILITY_CHOICES = (
        ('public', 'Public (Komunitas)'),
        ('private', 'Private (Hanya Saya)'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='activities')
    name = models.CharField(max_length=150, help_text="Nama atau judul sesi aktivitas")
    activity_type = models.CharField(max_length=20, choices=ACTIVITY_TYPE_CHOICES, default='running')
    date = models.DateField(default=timezone.now)
    duration_minutes = models.PositiveIntegerField(help_text="Durasi dalam menit")
    distance_km = models.FloatField(default=0.0, help_text="Jarak dalam kilometer")
    steps = models.PositiveIntegerField(default=0, help_text="Jumlah langkah (jika ada)")
    calories_burned = models.FloatField(default=0.0, help_text="Estimasi kalori terbakar (kcal)")
    average_speed_kmh = models.FloatField(default=0.0, help_text="Kecepatan rata-rata (km/jam)")
    notes = models.TextField(blank=True, default='')
    has_gps = models.BooleanField(default=False)
    visibility = models.CharField(max_length=10, choices=VISIBILITY_CHOICES, default='public')
    hide_gps_route = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date', '-created_at']

    def calculate_average_speed(self):
        if self.duration_minutes > 0 and self.distance_km > 0:
            hours = self.duration_minutes / 60.0
            return round(self.distance_km / hours, 2)
        return 0.0

    def calculate_pace(self):
        if self.distance_km > 0.05 and self.duration_minutes > 0:
            pace_min_per_km = self.duration_minutes / self.distance_km
            mins = int(pace_min_per_km)
            secs = int((pace_min_per_km - mins) * 60)
            return f"{mins}:{secs:02d} /km"
        return "--:--"

    def save(self, *args, **kwargs):
        if self.average_speed_kmh == 0.0 and self.distance_km > 0 and self.duration_minutes > 0:
            self.average_speed_kmh = self.calculate_average_speed()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.get_activity_type_display()} - {self.name} ({self.date})"


class GPSCoordinate(models.Model):
    activity = models.ForeignKey(Activity, on_delete=models.CASCADE, related_name='coordinates')
    latitude = models.FloatField()
    longitude = models.FloatField()
    altitude = models.FloatField(null=True, blank=True)
    sequence = models.PositiveIntegerField(default=0)
    recorded_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['sequence']

    def __str__(self):
        return f"Coord {self.sequence} for {self.activity.name}: ({self.latitude}, {self.longitude})"


class WorkoutPlan(models.Model):
    CATEGORY_CHOICES = (
        ('Cardio', 'Cardio'),
        ('Strength', 'Strength'),
        ('Running', 'Running'),
        ('Cycling', 'Cycling'),
        ('Flexibility', 'Flexibility'),
        ('Other', 'Other'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='workout_plans')
    title = models.CharField(max_length=150)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='Strength')
    scheduled_date = models.DateField(default=timezone.now)
    estimated_duration_minutes = models.PositiveIntegerField(default=45)
    estimated_calories = models.FloatField(default=300.0)
    notes = models.TextField(blank=True, default='')
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    linked_activity = models.ForeignKey(Activity, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['scheduled_date', '-created_at']

    def __str__(self):
        return f"{self.title} ({self.scheduled_date})"


class WorkoutExercise(models.Model):
    workout_plan = models.ForeignKey(WorkoutPlan, on_delete=models.CASCADE, related_name='exercises')
    name = models.CharField(max_length=120)
    sets = models.PositiveSmallIntegerField(default=3)
    reps = models.PositiveSmallIntegerField(default=10)
    duration_minutes = models.PositiveSmallIntegerField(default=10)
    rest_seconds = models.PositiveSmallIntegerField(default=60)
    notes = models.CharField(max_length=255, blank=True, default='')

    def __str__(self):
        return f"{self.name} ({self.sets}x{self.reps})"


class PersonalRecord(models.Model):
    RECORD_TYPES = (
        ('fastest_1km', 'Fastest 1 KM'),
        ('fastest_5km', 'Fastest 5 KM'),
        ('longest_distance', 'Longest Distance'),
        ('longest_duration', 'Longest Workout Duration'),
        ('highest_monthly_distance', 'Highest Monthly Distance'),
        ('most_active_week', 'Most Active Week'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='personal_records')
    record_type = models.CharField(max_length=35, choices=RECORD_TYPES)
    value = models.FloatField()
    display_label = models.CharField(max_length=100)
    activity = models.ForeignKey(Activity, on_delete=models.SET_NULL, null=True, blank=True)
    achieved_at = models.DateField(default=timezone.now)

    class Meta:
        unique_together = ('user', 'record_type')

    def __str__(self):
        return f"{self.user.username} - {self.record_type}: {self.display_label}"


class Achievement(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='achievements')
    code = models.CharField(max_length=50)
    title = models.CharField(max_length=100)
    description = models.TextField()
    unlocked = models.BooleanField(default=False)
    unlocked_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('user', 'code')

    def __str__(self):
        return f"{self.user.username} - {self.title} (unlocked={self.unlocked})"


class Challenge(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='challenges')
    code = models.CharField(max_length=50)
    title = models.CharField(max_length=120)
    target_value = models.FloatField()
    current_value = models.FloatField(default=0.0)
    unit = models.CharField(max_length=30, default='km')
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'code')

    def __str__(self):
        return f"{self.user.username} - {self.title}"


class ActivityLike(models.Model):
    activity = models.ForeignKey(Activity, on_delete=models.CASCADE, related_name='likes')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='activity_likes')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('activity', 'user')


class ActivityComment(models.Model):
    activity = models.ForeignKey(Activity, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='activity_comments')
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']
