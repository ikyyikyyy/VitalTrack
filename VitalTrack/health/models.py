from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class HealthMetric(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='health_metrics')
    date = models.DateField(default=timezone.now)
    weight_kg = models.FloatField(help_text="Berat badan dalam kg")
    height_cm = models.FloatField(help_text="Tinggi badan dalam cm")
    bmi = models.FloatField(default=0.0, help_text="Body Mass Index")
    resting_heart_rate = models.PositiveIntegerField(null=True, blank=True, help_text="Denyut jantung istirahat (bpm)")
    notes = models.CharField(max_length=255, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date', '-created_at']

    def calculate_bmi(self):
        if self.height_cm > 0:
            height_m = self.height_cm / 100.0
            return round(self.weight_kg / (height_m ** 2), 1)
        return 0.0

    def bmi_category(self):
        if self.bmi < 18.5:
            return 'Kurus (Underweight)'
        elif self.bmi <= 24.9:
            return 'Normal'
        elif self.bmi <= 29.9:
            return 'Kelebihan Berat (Overweight)'
        else:
            return 'Obesitas (Obese)'

    def save(self, *args, **kwargs):
        if self.bmi == 0.0 or not self.bmi:
            self.bmi = self.calculate_bmi()
        super().save(*args, **kwargs)

        if hasattr(self.user, 'profile'):
            self.user.profile.current_weight_kg = self.weight_kg
            self.user.profile.height_cm = self.height_cm
            self.user.profile.save()

    def __str__(self):
        return f"{self.user.username} - {self.date}: {self.weight_kg}kg (BMI {self.bmi})"


class SleepRecord(models.Model):
    QUALITY_CHOICES = (
        ('Poor', 'Kurang (Poor)'),
        ('Fair', 'Cukup (Fair)'),
        ('Good', 'Baik (Good)'),
        ('Excellent', 'Sangat Baik (Excellent)'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sleep_records')
    date = models.DateField(default=timezone.now)
    bedtime = models.TimeField()
    wake_time = models.TimeField()
    duration_minutes = models.PositiveIntegerField(default=480)
    quality = models.CharField(max_length=15, choices=QUALITY_CHOICES, default='Good')
    quality_score = models.PositiveSmallIntegerField(default=4)
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date', '-created_at']

    def __str__(self):
        return f"Sleep {self.user.username} ({self.date}): {self.duration_minutes} mins"


class BodyMeasurement(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='body_measurements')
    date = models.DateField(default=timezone.now)
    weight_kg = models.FloatField(help_text="Berat badan (kg)")
    height_cm = models.FloatField(help_text="Tinggi badan (cm)")
    waist_cm = models.FloatField(null=True, blank=True, help_text="Lingkar pinggang (cm)")
    chest_cm = models.FloatField(null=True, blank=True, help_text="Lingkar dada (cm)")
    arm_cm = models.FloatField(null=True, blank=True, help_text="Lingkar lengan (cm)")
    thigh_cm = models.FloatField(null=True, blank=True, help_text="Lingkar paha (cm)")
    notes = models.CharField(max_length=255, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date', '-created_at']

    def __str__(self):
        return f"BodyMeasurement {self.user.username} ({self.date})"


class RecoveryRecord(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='recovery_records')
    date = models.DateField(default=timezone.now)
    resting_heart_rate = models.PositiveSmallIntegerField(default=62)
    fatigue_level = models.PositiveSmallIntegerField(default=2, help_text="Skala 1-5")
    muscle_soreness = models.PositiveSmallIntegerField(default=2, help_text="Skala 1-5")
    energy_level = models.PositiveSmallIntegerField(default=4, help_text="Skala 1-5")
    recovery_score = models.PositiveSmallIntegerField(default=80, help_text="Skor 0-100")
    status_label = models.CharField(max_length=40, default='Optimal')
    recommendation = models.TextField(blank=True, default='')
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date', '-created_at']

    def __str__(self):
        return f"Recovery {self.user.username} ({self.date}): {self.recovery_score}/100"
