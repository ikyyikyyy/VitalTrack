from django import forms
from django.contrib.auth.models import User
from .models import UserProfile, DailyGoal

class UserRegisterForm(forms.ModelForm):
    password = forms.CharField(
        widget=forms.PasswordInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'Minimal 6 karakter'}),
        label='Password'
    )
    confirm_password = forms.CharField(
        widget=forms.PasswordInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'Ulangi password'}),
        label='Konfirmasi Password'
    )

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name']
        widgets = {
            'username': forms.TextInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'Username unik'}),
            'email': forms.EmailInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'contoh@email.com'}),
            'first_name': forms.TextInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'Nama depan'}),
            'last_name': forms.TextInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'Nama belakang'}),
        }

    def clean(self):
        cleaned_data = super().clean()
        p1 = cleaned_data.get('password')
        p2 = cleaned_data.get('confirm_password')
        if p1 and p2 and p1 != p2:
            self.add_error('confirm_password', 'Password tidak cocok.')
        return cleaned_data

class UserProfileForm(forms.ModelForm):
    class Meta:
        model = UserProfile
        fields = ['gender', 'birth_date', 'height_cm', 'current_weight_kg', 'target_weight_kg', 'bio']
        widgets = {
            'gender': forms.Select(attrs={'class': 'form-select bg-dark text-white border-secondary'}),
            'birth_date': forms.DateInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'type': 'date'}),
            'height_cm': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'step': '0.5'}),
            'current_weight_kg': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'step': '0.1'}),
            'target_weight_kg': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'step': '0.1'}),
            'bio': forms.Textarea(attrs={'class': 'form-control bg-dark text-white border-secondary', 'rows': 3, 'placeholder': 'Tentang gaya hidup kebugaran Anda...'}),
        }

class DailyGoalForm(forms.ModelForm):
    class Meta:
        model = DailyGoal
        fields = ['daily_steps', 'daily_calories', 'daily_workout_minutes', 'daily_water_ml']
        widgets = {
            'daily_steps': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary'}),
            'daily_calories': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary'}),
            'daily_workout_minutes': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary'}),
            'daily_water_ml': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary'}),
        }
