from django.contrib import admin
from .models import User

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['username', 'email', 'role', 'filiere', 'semestre', 'is_active']
    list_filter = ['role', 'filiere', 'semestre']
