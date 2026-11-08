from django import forms
from .models import Activity

class ActivityForm(forms.ModelForm):
    class Meta:
        model = Activity
        fields = [
            'name', 'activity_type', 'date', 'duration_minutes', 
            'distance_km', 'steps', 'calories_burned', 'average_speed_kmh', 'notes'
        ]
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'Contoh: Lari Sore 5K'}),
            'activity_type': forms.Select(attrs={'class': 'form-select bg-dark text-white border-secondary'}),
            'date': forms.DateInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'type': 'date'}),
            'duration_minutes': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'e.g. 45'}),
            'distance_km': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'step': '0.01', 'placeholder': 'e.g. 5.2'}),
            'steps': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'e.g. 6500'}),
            'calories_burned': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'step': '0.1', 'placeholder': 'e.g. 380'}),
            'average_speed_kmh': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'step': '0.1', 'placeholder': 'e.g. 8.5 (opsional)'}),
            'notes': forms.Textarea(attrs={'class': 'form-control bg-dark text-white border-secondary', 'rows': 3, 'placeholder': 'Catatan rute, cuaca, atau perasaan...'}),
        }
