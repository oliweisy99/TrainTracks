import datetime

from crispy_forms.helper import FormHelper
from django import forms
from datetime import datetime, timedelta, timezone
from agile.choices import TASKPRIORITY
from agile.models import Task, Sprint, Epic


class EpicCreationForm(forms.ModelForm):

    class Meta:
        model = Epic
        fields = ('title', 'description')
        widgets = {
            'dueDate': forms.TextInput(attrs={'type': 'date'}),
            'description': forms.Textarea(attrs={'rows': 5, 'cols': 15})

        }

class TaskCreationForm(forms.ModelForm):

    class Meta:
        model = Task
        fields = ('title', 'dueDate', 'description', 'priority', 'storyType',
                  'epic', 'user', 'state', 'timeOfDay', 'timeEstimate')
        widgets = {
            'dueDate': forms.TextInput(attrs={'type': 'date'}),
            'description': forms.Textarea(attrs={'rows':5, 'cols':15})
        }

    def __init__(self, *args, **kwargs):
        user = kwargs.pop('user')
        super().__init__(*args, **kwargs)
        self.fields['epic'].label = ""

        self.fields['epic'].queryset = Epic.objects.filter(user=user)

