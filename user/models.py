from django.contrib.auth.models import AbstractUser
from django.db import models

from .choices import SPRINTLENGTH


# Create your models here.
class User(AbstractUser):
    email = models.EmailField(unique=True)

    def __str__(self):
        return self.email


class UserPreferences(models.Model):
    user = models.ForeignKey('user.User', on_delete=models.CASCADE, blank=True, related_name='user_preferences')
    sprintTimeFrame = models.CharField("How long are your sprints?",choices=SPRINTLENGTH, default="1 Week", null=True, max_length=200, blank=True)
    toggleSuggestion = models.BooleanField('Toggle Suggestion', default=False, blank=True, null=True)

    def __str__(self):
        return str(self.user.email)