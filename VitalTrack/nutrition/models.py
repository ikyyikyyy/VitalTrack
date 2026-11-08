from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

class FoodLog(models.Model):
    MEAL_CATEGORY_CHOICES = (
        ('breakfast', 'Sarapan (Breakfast)'),
        ('lunch', 'Makan Siang (Lunch)'),
        ('dinner', 'Makan Malam (Dinner)'),
        ('snack', 'Camilan (Snack)'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='food_logs')
    food_name = models.CharField(max_length=150, help_text="Nama makanan atau minuman")
    meal_category = models.CharField(max_length=20, choices=MEAL_CATEGORY_CHOICES, default='lunch')
    calories = models.FloatField(help_text="Jumlah kalori (kcal)")
    quantity = models.CharField(max_length=80, default='1 porsi', help_text="Porsi / Takaran (misal: 1 mangkok, 200 gram)")
    date = models.DateField(default=timezone.now)
    notes = models.CharField(max_length=255, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date', '-created_at']

    def __str__(self):
        return f"{self.food_name} ({self.calories} kcal) - {self.get_meal_category_display()}"


class WaterLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='water_logs')
    date = models.DateField(default=timezone.now)
    amount_ml = models.PositiveIntegerField(help_text="Jumlah air dalam mililiter (ml)")
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-recorded_at']

    def __str__(self):
        return f"{self.user.username} - {self.amount_ml}ml ({self.date})"
