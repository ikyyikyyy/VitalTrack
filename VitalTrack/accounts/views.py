from django.shortcuts import render, redirect
from django.contrib.auth import login, logout, authenticate
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .forms import UserRegisterForm, UserProfileForm, DailyGoalForm

def register_view(request):
    if request.user.is_authenticated:
        return redirect('dashboard')
    if request.method == 'POST':
        form = UserRegisterForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            user.set_password(form.cleaned_data['password'])
            user.save()
            messages.success(request, 'Pendaftaran berhasil! Silakan masuk dengan akun baru Anda.')
            login(request, user)
            return redirect('dashboard')
        else:
            messages.error(request, 'Terjadi kesalahan pada formulir pendaftaran.')
    else:
        form = UserRegisterForm()
    return render(request, 'accounts/register.html', {'form': form})

def login_view(request):
    if request.user.is_authenticated:
        return redirect('dashboard')
    if request.method == 'POST':
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            username = form.cleaned_data.get('username')
            password = form.cleaned_data.get('password')
            user = authenticate(username=username, password=password)
            if user is not None:
                login(request, user)
                messages.success(request, f'Selamat datang kembali, {user.first_name or user.username}!')
                return redirect('dashboard')
            else:
                messages.error(request, 'Username atau password salah.')
        else:
            messages.error(request, 'Informasi login tidak valid.')
    else:
        form = AuthenticationForm()
    return render(request, 'accounts/login.html', {'form': form})

def logout_view(request):
    logout(request)
    messages.info(request, 'Anda telah keluar dari akun VitalTrack.')
    return redirect('login')

@login_required
def profile_view(request):
    profile = request.user.profile
    goal, _ = DailyGoal.objects.get_or_create(user=request.user)

    if request.method == 'POST':
        profile_form = UserProfileForm(request.POST, request.FILES, instance=profile)
        goal_form = DailyGoalForm(request.POST, instance=goal)
        if profile_form.is_valid() and goal_form.is_valid():
            profile_form.save()
            goal_form.save()
            messages.success(request, 'Profil dan target kebugaran berhasil diperbarui!')
            return redirect('profile')
    else:
        profile_form = UserProfileForm(instance=profile)
        goal_form = DailyGoalForm(instance=goal)

    context = {
        'profile_form': profile_form,
        'goal_form': goal_form,
        'profile': profile,
        'goal': goal,
    }
    return render(request, 'accounts/profile.html', context)
