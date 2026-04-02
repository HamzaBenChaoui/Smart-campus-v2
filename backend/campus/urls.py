from django.urls import path
from . import views

urlpatterns = [
    # Dashboard
    path('dashboard/stats/', views.dashboard_stats, name='dashboard-stats'),
    path('dashboard/student/', views.dashboard_student, name='dashboard-student'),
    path('dashboard/activity/', views.dashboard_activity, name='dashboard-activity'),
    path('dashboard/occupation/', views.dashboard_occupation, name='dashboard-occupation'),

    # Buildings
    path('buildings/', views.building_list, name='building-list'),
    path('buildings/<int:pk>/', views.building_detail, name='building-detail'),

    # Rooms
    path('rooms/', views.room_list, name='room-list'),
    path('rooms/<int:pk>/', views.room_detail, name='room-detail'),

    # Schedule
    path('schedule/', views.schedule_list, name='schedule-list'),
    path('schedule/weekly/', views.schedule_weekly, name='schedule-weekly'),
    path('schedule/<int:pk>/', views.schedule_detail, name='schedule-detail'),

    # Students (admin)
    path('students/', views.student_list, name='student-list'),
    path('students/<int:pk>/', views.student_detail, name='student-detail'),
    path('students/<int:pk>/deactivate/', views.student_deactivate, name='student-deactivate'),
]
