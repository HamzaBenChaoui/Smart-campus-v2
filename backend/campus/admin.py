from django.contrib import admin
from .models import Building, Room, Schedule

@admin.register(Building)
class BuildingAdmin(admin.ModelAdmin):
    list_display = ['name', 'description']

@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ['name', 'building', 'floor', 'type', 'capacity', 'status']
    list_filter = ['building', 'type', 'status']

@admin.register(Schedule)
class ScheduleAdmin(admin.ModelAdmin):
    list_display = ['subject', 'filiere', 'semestre', 'day_of_week', 'start_time', 'end_time', 'room']
    list_filter = ['filiere', 'semestre', 'day_of_week']
