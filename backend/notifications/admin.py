from django.contrib import admin
from .models import PushNotification

@admin.register(PushNotification)
class PushNotificationAdmin(admin.ModelAdmin):
    list_display = ['title', 'target_filiere', 'recipient_count', 'sent_at', 'status']
    list_filter = ['target_filiere', 'status']
