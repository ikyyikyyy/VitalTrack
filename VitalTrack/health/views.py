import json
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .models import HealthMetric
from .forms import HealthMetricForm

# MET values reference table
MET_TABLE = {
    'running_light': {'name': 'Lari Santai (~7 km/h)', 'met': 7.0},
    'running_moderate': {'name': 'Lari Sedang (Pace 5:30 min/km)', 'met': 9.8},
    'running_vigorous': {'name': 'Lari Cepat (Pace <4:30 min/km)', 'met': 12.5},
    'walking_casual': {'name': 'Jalan Santai (~3.5 km/h)', 'met': 2.8},
    'walking_brisk': {'name': 'Jalan Cepat (~5.5 km/h)', 'met': 4.3},
    'cycling_leisure': {'name': 'Bersepeda Santai (<16 km/h)', 'met': 4.0},
    'cycling_moderate': {'name': 'Bersepeda Sedang (16-20 km/h)', 'met': 6.8},
    'cycling_vigorous': {'name': 'Bersepeda Cepat (>22 km/h)', 'met': 10.0},
    'swimming_leisure': {'name': 'Berenang Santai', 'met': 5.8},
    'swimming_laps': {'name': 'Berenang Bebas Cepat', 'met': 9.8},
    'hiking': {'name': 'Mendaki Bukit / Hiking', 'met': 7.3},
    'gym_weights': {'name': 'Latihan Angkat Beban Gym', 'met': 5.0},
    'gym_hiit': {'name': 'HIIT / High Intensity Training', 'met': 8.5},
    'yoga': {'name': 'Yoga & Peregangan', 'met': 2.5},
}

@login_required
def health_overview(request):
    metrics = HealthMetric.objects.filter(user=request.user).order_by('date')
    latest_metric = metrics.last()
    profile = request.user.profile

    # Prepare chart datasets
    chart_dates = [m.date.strftime('%d %b') for m in metrics]
    chart_weights = [m.weight_kg for m in metrics]
    chart_bmis = [m.bmi for m in metrics]

    current_weight = latest_metric.weight_kg if latest_metric else profile.current_weight_kg
    current_height = latest_metric.height_cm if latest_metric else profile.height_cm
    current_bmi = latest_metric.bmi if latest_metric else profile.calculate_bmi()

    # Form for adding new weight record
    if request.method == 'POST':
        form = HealthMetricForm(request.POST)
        if form.is_valid():
            metric = form.save(commit=False)
            metric.user = request.user
            metric.save()
            messages.success(request, 'Catatan metrik kesehatan berhasil ditambahkan!')
            return redirect('health_overview')
    else:
        initial_data = {
            'height_cm': current_height,
            'weight_kg': current_weight,
        }
        form = HealthMetricForm(initial=initial_data)

    context = {
        'metrics': metrics.reverse(),
        'latest_metric': latest_metric,
        'current_weight': current_weight,
        'current_height': current_height,
        'current_bmi': current_bmi,
        'target_weight': profile.target_weight_kg,
        'chart_dates_json': json.dumps(chart_dates),
        'chart_weights_json': json.dumps(chart_weights),
        'chart_bmis_json': json.dumps(chart_bmis),
        'form': form,
    }
    return render(request, 'health/index.html', context)

@login_required
def delete_metric(request, pk):
    metric = get_object_or_404(HealthMetric, pk=pk, user=request.user)
    if request.method == 'POST':
        metric.delete()
        messages.info(request, 'Catatan kesehatan berhasil dihapus.')
        return redirect('health_overview')
    return render(request, 'health/delete_confirm.html', {'metric': metric})

@login_required
def calorie_calculator(request):
    profile = request.user.profile
    default_weight = profile.current_weight_kg or 70.0

    result = None
    if request.method == 'POST':
        try:
            activity_key = request.POST.get('activity_key', 'running_moderate')
            weight = float(request.POST.get('weight_kg', default_weight))
            duration = float(request.POST.get('duration_minutes', 30))
            
            selected_activity = MET_TABLE.get(activity_key, {'name': 'Lari Sedang', 'met': 9.8})
            met = selected_activity['met']
            
            # Formula: Calories = (MET * 3.5 * Weight) / 200 * Duration
            calories = round((met * 3.5 * weight / 200) * duration, 1)

            result = {
                'activity_name': selected_activity['name'],
                'met': met,
                'weight': weight,
                'duration': duration,
                'calories': calories,
                'formula_str': f"({met} × 3.5 × {weight} kg / 200) × {duration} menit = {calories} kcal",
            }
        except (ValueError, TypeError):
            messages.error(request, 'Masukkan angka yang valid untuk berat dan durasi.')

    context = {
        'met_table': MET_TABLE,
        'default_weight': default_weight,
        'result': result,
    }
    return render(request, 'health/calculator.html', context)
