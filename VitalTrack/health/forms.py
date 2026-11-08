from django import forms
from .models import HealthMetric

class HealthMetricForm(forms.ModelForm):
    class Meta:
        model = HealthMetric
        fields = ['date', 'weight_kg', 'height_cm', 'resting_heart_rate', 'notes']
        widgets = {
            'date': forms.DateInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'type': 'date'}),
            'weight_kg': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'step': '0.1', 'placeholder': 'e.g. 68.5'}),
            'height_cm': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'step': '0.5', 'placeholder': 'e.g. 172'}),
            'resting_heart_rate': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'e.g. 65 (opsional)'}),
            'notes': forms.TextInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'e.g. Setelah sarapan / pagi hari'}),
        }
