from django.urls import path
from . import views

urlpatterns = [
    path('', views.nutrition_dashboard, name='nutrition_dashboard'),
    path('food/add/', views.add_food, name='add_food'),
    path('food/delete/<int:pk>/', views.delete_food, name='delete_food'),
    path('water/add/', views.add_water, name='add_water'),
    path('water/delete/<int:pk>/', views.delete_water, name='delete_water'),
]
