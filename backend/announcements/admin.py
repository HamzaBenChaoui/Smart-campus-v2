from django.contrib import admin
from .models import Announcement

@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ['title', 'type', 'target_filiere', 'notification_sent', 'created_at']
    list_filter = ['type', 'target_filiere']
