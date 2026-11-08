from django.urls import path
from . import views

urlpatterns = [
    path('', views.health_overview, name='health_overview'),
    path('delete/<int:pk>/', views.delete_metric, name='delete_metric'),
    path('calculator/', views.calorie_calculator, name='calorie_calculator'),
]
