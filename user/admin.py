from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.admin import UserAdmin

from .models import User, UserPreferences


class CustomUserAdmin(UserAdmin):
    model = User
    list_display = ['email', 'first_name', 'last_name',]

admin.site.register(User, CustomUserAdmin)
admin.site.register(UserPreferences)