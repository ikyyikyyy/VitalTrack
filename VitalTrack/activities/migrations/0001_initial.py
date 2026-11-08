from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone

class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='Activity',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(help_text='Nama atau judul sesi aktivitas', max_length=150)),
                ('activity_type', models.CharField(choices=[('running', 'Running / Lari'), ('walking', 'Walking / Jalan'), ('cycling', 'Cycling / Bersepeda'), ('swimming', 'Swimming / Renang'), ('hiking', 'Hiking / Mendaki'), ('gym', 'Gym / Angkat Beban'), ('workout', 'Workout / Kalistenik'), ('other', 'Other / Lainnya')], default='running', max_length=20)),
                ('date', models.DateField(default=django.utils.timezone.now)),
                ('duration_minutes', models.PositiveIntegerField(help_text='Durasi dalam menit')),
                ('distance_km', models.FloatField(default=0.0, help_text='Jarak dalam kilometer')),
                ('steps', models.PositiveIntegerField(default=0, help_text='Jumlah langkah (jika ada)')),
                ('calories_burned', models.FloatField(default=0.0, help_text='Estimasi kalori terbakar (kcal)')),
                ('average_speed_kmh', models.FloatField(default=0.0, help_text='Kecepatan rata-rata (km/jam)')),
                ('notes', models.TextField(blank=True, default='')),
                ('has_gps', models.BooleanField(default=False)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='activities', to=settings.AUTH_USER_MODEL)),
            ],
            options={
                'ordering': ['-date', '-created_at'],
            },
        ),
        migrations.CreateModel(
            name='GPSCoordinate',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('latitude', models.FloatField()),
                ('longitude', models.FloatField()),
                ('altitude', models.FloatField(blank=True, null=True)),
                ('sequence', models.PositiveIntegerField(default=0)),
                ('recorded_at', models.DateTimeField(default=django.utils.timezone.now)),
                ('activity', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='coordinates', to='activities.activity')),
            ],
            options={
                'ordering': ['sequence'],
            },
        ),
    ]
