from django.db import models
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password, check_password
from django.utils import timezone
from datetime import timedelta


class UserProfile(models.Model):
    GENDER_CHOICES = (
        ('male', 'Laki-laki'),
        ('female', 'Perempuan'),
        ('other', 'Lainnya'),
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    bio = models.TextField(blank=True, default='')
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default='male')
    birth_date = models.DateField(null=True, blank=True)
    height_cm = models.FloatField(default=170.0, help_text="Tinggi badan dalam cm")
    current_weight_kg = models.FloatField(default=68.0, help_text="Berat badan terkini dalam kg")
    target_weight_kg = models.FloatField(default=65.0, help_text="Target berat badan dalam kg")
    daily_sleep_goal_hours = models.FloatField(default=8.0, help_text="Target durasi tidur harian (jam)")
    is_email_verified = models.BooleanField(default=False)
    email_verified_at = models.DateTimeField(null=True, blank=True)
    pending_email = models.EmailField(null=True, blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def calculate_bmi(self):
        if self.height_cm > 0:
            height_m = self.height_cm / 100.0
            return round(self.current_weight_kg / (height_m ** 2), 1)
        return 0.0

    def bmi_category(self):
        bmi = self.calculate_bmi()
        if bmi < 18.5:
            return 'Kurus (Underweight)'
        elif bmi <= 24.9:
            return 'Normal'
        elif bmi <= 29.9:
            return 'Kelebihan Berat (Overweight)'
        else:
            return 'Obesitas (Obese)'

    def __str__(self):
        return f"Profil: {self.user.username}"


class DailyGoal(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='daily_goal')
    daily_steps = models.PositiveIntegerField(default=10000, help_text="Target langkah harian")
    daily_calories = models.PositiveIntegerField(default=500, help_text="Target kalori terbakar harian (kcal)")
    daily_workout_minutes = models.PositiveIntegerField(default=45, help_text="Target durasi latihan harian (menit)")
    daily_water_ml = models.PositiveIntegerField(default=2500, help_text="Target konsumsi air harian (ml)")
    daily_sleep_hours = models.FloatField(default=8.0, help_text="Target tidur harian (jam)")
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Target Harian: {self.user.username}"


class EmailVerificationOTP(models.Model):
    PURPOSE_CHOICES = (
        ('registration', 'Registrasi Akun Baru'),
        ('email_change', 'Perubahan Alamat Email'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='email_otps')
    email = models.EmailField()
    otp_hash = models.CharField(max_length=255, help_text="Hash PBKDF2 dari kode OTP 6 digit")
    purpose = models.CharField(max_length=20, choices=PURPOSE_CHOICES, default='registration')
    attempts = models.PositiveSmallIntegerField(default=0)
    max_attempts = models.PositiveSmallIntegerField(default=5)
    is_used = models.BooleanField(default=False)
    is_invalidated = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    class Meta:
        ordering = ['-created_at']

    def set_otp(self, raw_otp: str):
        self.otp_hash = make_password(raw_otp)
        self.expires_at = timezone.now() + timedelta(minutes=5)

    def verify_otp(self, raw_otp: str) -> bool:
        if self.is_used or self.is_invalidated:
            return False
        if self.attempts >= self.max_attempts:
            return False
        if timezone.now() > self.expires_at:
            return False
        return check_password(raw_otp, self.otp_hash)

    def __str__(self):
        return f"OTP({self.email}, purpose={self.purpose}, used={self.is_used})"


class UserFollow(models.Model):
    follower = models.ForeignKey(User, on_delete=models.CASCADE, related_name='following_relations')
    following = models.ForeignKey(User, on_delete=models.CASCADE, related_name='follower_relations')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('follower', 'following')

    def __str__(self):
        return f"{self.follower.username} -> {self.following.username}"


class Notification(models.Model):
    NOTIFICATION_TYPES = (
        ('workout_reminder', 'Workout Reminder'),
        ('water_reminder', 'Water Reminder'),
        ('sleep_reminder', 'Sleep Reminder'),
        ('daily_goal', 'Daily Goal Achievement'),
        ('challenge_completed', 'Challenge Completed'),
        ('new_follower', 'New Follower'),
        ('activity_like', 'Activity Like'),
        ('activity_comment', 'Activity Comment'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=30, choices=NOTIFICATION_TYPES)
    title = models.CharField(max_length=150)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.user.username}] {self.title}"
