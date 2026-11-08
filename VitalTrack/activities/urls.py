from django.urls import path
from . import views

urlpatterns = [
    path('', views.activity_list, name='activity_list'),
    path('add/', views.activity_add, name='activity_add'),
    path('live-gps/', views.activity_live_gps, name='activity_live_gps'),
    path('api/save-gps/', views.save_gps_activity_api, name='save_gps_activity_api'),
    path('<int:pk>/', views.activity_detail, name='activity_detail'),
    path('<int:pk>/edit/', views.activity_edit, name='activity_edit'),
    path('<int:pk>/delete/', views.activity_delete, name='activity_delete'),
]
