from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.utils import timezone
from django.db.models import Sum
from .models import FoodLog, WaterLog
from .forms import FoodLogForm, WaterLogForm

@login_required
def nutrition_dashboard(request):
    selected_date_str = request.GET.get('date')
    if selected_date_str:
        try:
            current_date = timezone.datetime.strptime(selected_date_str, '%Y-%m-%d').date()
        except ValueError:
            current_date = timezone.now().date()
    else:
        current_date = timezone.now().date()

    # User daily goals
    goal = request.user.daily_goal
    target_water = goal.daily_water_ml

    # Filtered logs for current date
    food_logs = FoodLog.objects.filter(user=request.user, date=current_date)
    water_logs = WaterLog.objects.filter(user=request.user, date=current_date)

    # Calories summary
    total_calories = food_logs.aggregate(Sum('calories'))['calories__sum'] or 0.0
    
    # Category totals
    cat_summary = {
        'breakfast': food_logs.filter(meal_category='breakfast').aggregate(Sum('calories'))['calories__sum'] or 0.0,
        'lunch': food_logs.filter(meal_category='lunch').aggregate(Sum('calories'))['calories__sum'] or 0.0,
        'dinner': food_logs.filter(meal_category='dinner').aggregate(Sum('calories'))['calories__sum'] or 0.0,
        'snack': food_logs.filter(meal_category='snack').aggregate(Sum('calories'))['calories__sum'] or 0.0,
    }

    # Water summary
    total_water = water_logs.aggregate(Sum('amount_ml'))['amount_ml__sum'] or 0
    water_percentage = min(100, int((total_water / target_water * 100))) if target_water > 0 else 0

    # Forms
    food_form = FoodLogForm(initial={'date': current_date})
    water_form = WaterLogForm(initial={'date': current_date, 'amount_ml': 250})

    context = {
        'current_date': current_date,
        'food_logs': food_logs,
        'water_logs': water_logs,
        'total_calories': round(total_calories, 1),
        'cat_summary': cat_summary,
        'total_water': total_water,
        'target_water': target_water,
        'water_percentage': water_percentage,
        'food_form': food_form,
        'water_form': water_form,
    }
    return render(request, 'nutrition/index.html', context)

@login_required
def add_food(request):
    if request.method == 'POST':
        form = FoodLogForm(request.POST)
        if form.is_valid():
            food = form.save(commit=False)
            food.user = request.user
            food.save()
            messages.success(request, f'"{food.food_name}" ({food.calories} kcal) berhasil dicatat!')
            return redirect(f"/nutrition/?date={food.date.strftime('%Y-%m-%d')}")
        else:
            messages.error(request, 'Gagal mencatat makanan. Periksa data kembali.')
    return redirect('nutrition_dashboard')

@login_required
def delete_food(request, pk):
    food = get_object_or_404(FoodLog, pk=pk, user=request.user)
    date_str = food.date.strftime('%Y-%m-%d')
    food.delete()
    messages.info(request, 'Catatan makanan telah dihapus.')
    return redirect(f"/nutrition/?date={date_str}")

@login_required
def add_water(request):
    if request.method == 'POST':
        amount = request.POST.get('amount_ml')
        date_str = request.POST.get('date')
        try:
            amount_val = int(amount)
            log_date = timezone.datetime.strptime(date_str, '%Y-%m-%d').date() if date_str else timezone.now().date()
            WaterLog.objects.create(user=request.user, date=log_date, amount_ml=amount_val)
            messages.success(request, f'Ditambahkan {amount_val} ml asupan air!')
            return redirect(f"/nutrition/?date={log_date.strftime('%Y-%m-%d')}")
        except Exception:
            messages.error(request, 'Nilai air minum tidak valid.')
    return redirect('nutrition_dashboard')

@login_required
def delete_water(request, pk):
    water = get_object_or_404(WaterLog, pk=pk, user=request.user)
    date_str = water.date.strftime('%Y-%m-%d')
    water.delete()
    messages.info(request, 'Catatan air minum telah dihapus.')
    return redirect(f"/nutrition/?date={date_str}")
