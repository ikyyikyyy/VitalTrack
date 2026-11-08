from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion

class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='DailyGoal',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('daily_steps', models.PositiveIntegerField(default=10000, help_text='Target langkah harian')),
                ('daily_calories', models.PositiveIntegerField(default=500, help_text='Target kalori terbakar harian (kcal)')),
                ('daily_workout_minutes', models.PositiveIntegerField(default=45, help_text='Target durasi latihan harian (menit)')),
                ('daily_water_ml', models.PositiveIntegerField(default=2500, help_text='Target konsumsi air harian (ml)')),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('user', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='daily_goal', to=settings.AUTH_USER_MODEL)),
            ],
        ),
        migrations.CreateModel(
            name='UserProfile',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('bio', models.TextField(blank=True, default='')),
                ('gender', models.CharField(choices=[('male', 'Laki-laki'), ('female', 'Perempuan'), ('other', 'Lainnya')], default='male', max_length=10)),
                ('birth_date', models.DateField(blank=True, null=True)),
                ('height_cm', models.FloatField(default=170.0, help_text='Tinggi badan dalam cm')),
                ('current_weight_kg', models.FloatField(default=68.0, help_text='Berat badan terkini dalam kg')),
                ('target_weight_kg', models.FloatField(default=65.0, help_text='Target berat badan dalam kg')),
                ('avatar', models.ImageField(blank=True, null=True, upload_to='avatars/')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('user', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='profile', to=settings.AUTH_USER_MODEL)),
            ],
        ),
    ]
