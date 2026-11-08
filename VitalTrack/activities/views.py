import json
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils.dateparse import parse_date
from .models import Activity, GPSCoordinate
from .forms import ActivityForm

@login_required
def activity_list(request):
    activities = Activity.objects.filter(user=request.user)
    
    # Filter by activity type
    type_filter = request.GET.get('type')
    if type_filter:
        activities = activities.filter(activity_type=type_filter)
        
    # Filter by date
    date_from = request.GET.get('date_from')
    date_to = request.GET.get('date_to')
    if date_from:
        activities = activities.filter(date__gte=date_from)
    if date_to:
        activities = activities.filter(date__lte=date_to)
        
    # Search query
    q = request.GET.get('q')
    if q:
        activities = activities.filter(name__icontains=q)

    context = {
        'activities': activities,
        'type_filter': type_filter or '',
        'date_from': date_from or '',
        'date_to': date_to or '',
        'q': q or '',
        'activity_types': Activity.ACTIVITY_TYPE_CHOICES,
    }
    return render(request, 'activities/list.html', context)

@login_required
def activity_detail(request, pk):
    activity = get_object_or_404(Activity, pk=pk, user=request.user)
    coordinates = activity.coordinates.all().order_by('sequence')
    coords_json = json.dumps([
        {'lat': c.latitude, 'lng': c.longitude} for c in coordinates
    ])
    context = {
        'activity': activity,
        'coordinates': coordinates,
        'coords_json': coords_json,
    }
    return render(request, 'activities/detail.html', context)

@login_required
def activity_add(request):
    if request.method == 'POST':
        form = ActivityForm(request.POST)
        if form.is_valid():
            activity = form.save(commit=False)
            activity.user = request.user
            activity.save()
            messages.success(request, 'Aktivitas berhasil disimpan!')
            return redirect('activity_list')
    else:
        form = ActivityForm()
    return render(request, 'activities/form.html', {'form': form, 'title': 'Tambah Aktivitas Baru'})

@login_required
def activity_edit(request, pk):
    activity = get_object_or_404(Activity, pk=pk, user=request.user)
    if request.method == 'POST':
        form = ActivityForm(request.POST, instance=activity)
        if form.is_valid():
            form.save()
            messages.success(request, 'Aktivitas berhasil diperbarui!')
            return redirect('activity_detail', pk=activity.pk)
    else:
        form = ActivityForm(instance=activity)
    return render(request, 'activities/form.html', {'form': form, 'title': 'Edit Aktivitas', 'activity': activity})

@login_required
def activity_delete(request, pk):
    activity = get_object_or_404(Activity, pk=pk, user=request.user)
    if request.method == 'POST':
        activity.delete()
        messages.info(request, 'Aktivitas berhasil dihapus.')
        return redirect('activity_list')
    return render(request, 'activities/delete_confirm.html', {'activity': activity})

@login_required
def activity_live_gps(request):
    return render(request, 'activities/gps_tracker.html')

@login_required
def save_gps_activity_api(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            activity = Activity.objects.create(
                user=request.user,
                name=data.get('name', 'Sesi Live GPS'),
                activity_type=data.get('activity_type', 'running'),
                duration_minutes=int(data.get('duration_minutes', 0)),
                distance_km=float(data.get('distance_km', 0.0)),
                steps=int(data.get('steps', 0)),
                calories_burned=float(data.get('calories_burned', 0.0)),
                average_speed_kmh=float(data.get('average_speed_kmh', 0.0)),
                notes=data.get('notes', 'Direkam menggunakan VitalTrack Live GPS'),
                has_gps=True,
            )
            
            coords = data.get('coordinates', [])
            gps_objs = [
                GPSCoordinate(
                    activity=activity,
                    latitude=c['lat'],
                    longitude=c['lng'],
                    sequence=idx
                ) for idx, c in enumerate(coords)
            ]
            if gps_objs:
                GPSCoordinate.objects.bulk_create(gps_objs)

            return JsonResponse({'status': 'success', 'activity_id': activity.id})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
    return JsonResponse({'status': 'error', 'message': 'Hanya menerima request POST'}, status=405)
