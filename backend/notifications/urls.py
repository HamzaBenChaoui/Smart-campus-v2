from django.urls import path
from . import views

urlpatterns = [
    path('notifications/send/', views.send_notification, name='notification-send'),
    path('notifications/history/', views.notification_history, name='notification-history'),
]
