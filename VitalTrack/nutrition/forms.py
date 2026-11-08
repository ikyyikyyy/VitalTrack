from django import forms
from .models import FoodLog, WaterLog

class FoodLogForm(forms.ModelForm):
    class Meta:
        model = FoodLog
        fields = ['food_name', 'meal_category', 'calories', 'quantity', 'date', 'notes']
        widgets = {
            'food_name': forms.TextInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'Contoh: Dada Ayam Panggang & Nasi Merah'}),
            'meal_category': forms.Select(attrs={'class': 'form-select bg-dark text-white border-secondary'}),
            'calories': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'step': '1', 'placeholder': 'e.g. 450'}),
            'quantity': forms.TextInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'e.g. 1 porsi / 250 gram'}),
            'date': forms.DateInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'type': 'date'}),
            'notes': forms.TextInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'placeholder': 'Catatan nutrisi opsional...'}),
        }

class WaterLogForm(forms.ModelForm):
    class Meta:
        model = WaterLog
        fields = ['amount_ml', 'date']
        widgets = {
            'amount_ml': forms.NumberInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'step': '50', 'placeholder': 'e.g. 250'}),
            'date': forms.DateInput(attrs={'class': 'form-control bg-dark text-white border-secondary', 'type': 'date'}),
        }
