from colorfield.fields import ColorField
from django.core.exceptions import ValidationError
from django.db import models
from django.urls import reverse

from agile.choices import TASKPRIORITY, REPEATABLE, STORYTYPE, TIMEESTIMATE, STATE, BLOCKSIZE, TIMEOFDAY, ESTIMATE
from datetime import datetime, timedelta, timezone


class Epic(models.Model):
    user = models.ForeignKey('user.User', on_delete=models.CASCADE, blank=True, related_name='epic_user')
    title = models.CharField("Title", max_length=50, null=True, unique=True)
    dueDate = models.DateField("Due date", null=True)
    description = models.TextField("Description", max_length=500, null=True, blank=True)
    colour = models.CharField("Colour", default="", max_length=50, null=True)


    def get_absolute_url(self):
        return reverse('agile:board')

    def __str__(self):
        return str(self.title)


class Sprint(models.Model):
    user = models.ForeignKey('user.User', on_delete=models.CASCADE, blank=True, related_name='sprint_user')
    startDate = models.DateField("Start date", null=True, blank=True)
    endDate = models.DateField("End date", null=True, blank=True)
    totalPoints = models.IntegerField(default=40, blank=True,null=True)
    achievedPoints = models.IntegerField(default=40, blank=True, null=True)
    # sprintLength = models.IntegerField(default=28, blank=true,null=true)

    class Meta:
        ordering = ('startDate',)

    def __str__(self):
        return str(self.startDate.strftime("%b %d (%a)")) + " To " + str(self.endDate.strftime("%b %d (%a) - %Y"))


def validate_date(date):
    if date < datetime.now().date():
        raise ValidationError("Date cannot be in the past")


def this_week():
    # return Sprint.objects.filter(startDate__gte=datetime.today() - timedelta(days=datetime.today().weekday())).first()ef this_week():
    return Sprint.objects.filter(startDate__gte=datetime.today() - timedelta(days=datetime.today().weekday())).first()


class Task(models.Model):
    user = models.ForeignKey('user.User', on_delete=models.CASCADE, blank=True, null=True, related_name='task_user')
    title = models.CharField("Title", max_length=150, null=True)
    dueDate = models.DateField("Due date", null=True, validators=[validate_date], blank=True)
    description = models.TextField("Description:", max_length=2500, null=True, blank=True)
    priority = models.CharField("Priority:", choices=TASKPRIORITY, null=True, max_length=200, blank=True)
    timeEstimate = models.CharField("Time Estimate:", blank=True, null=True, choices=TIMEESTIMATE, max_length=200,)
    blockSize = models.CharField("Block Size:", choices=BLOCKSIZE, null=True, max_length=200, blank=True)
    # repeatable = models.CharField("Repeatable:", choices=REPEATABLE, null=True, max_length=200, blank=True)
    storyType = models.CharField("Story Type:", choices=STORYTYPE, blank=True, null=True, max_length=200, default="Task")
    state = models.CharField("State:", blank=True, null=True, choices=STATE, max_length=200, default="To Do")
    sprint = models.ForeignKey('agile.Sprint', on_delete=models.CASCADE, blank=True, null=True,
                               related_name='task_sprint')
    epic = models.ForeignKey('agile.Epic', on_delete=models.CASCADE, blank=True, null=True, related_name='task_epic')
    timeOfDay = models.CharField("Prefer to focus in the:", choices=TIMEOFDAY, null=True, max_length=200, blank=True)
    created = models.DateTimeField(null=True, blank=True)
    started = models.DateTimeField(null=True, blank=True)
    timeOfDayStarted = models.CharField("I started this task in the:", choices=TIMEOFDAY, null=True, max_length=200, blank=True)
    completed = models.DateTimeField(null=True, blank=True)
    estimate = models.CharField("Estimate", choices=ESTIMATE, null=True, max_length=200, blank=True)
    openedCount = models.IntegerField(default=0, blank=True, null=True)
    openCountStart = models.DateTimeField(null=True, blank=True)

    def get_absolute_url(self):
        return reverse('agile:board')

    def __str__(self):
        return str(self.title + " - " + str(self.dueDate))


class Comments(models.Model):
    user = models.ForeignKey('user.User', on_delete=models.CASCADE, blank=True, related_name='comment_user')
    task = models.ForeignKey('agile.Task', on_delete=models.CASCADE, blank=True, related_name='task_comment')
    message = models.TextField("Comment", max_length=500, null=True, blank=True)
    datePosted = models.CharField(default="Today!", blank=True, null=True, max_length=200)

    def save(self, *args, **kwargs):
        self.datePosted = datetime.now().strftime("%b %d, %Y, %H:%M %p")
        super().save(*args, **kwargs)

    def __str__(self):
        return str(self.datePosted) + " - " + str(self.task)


class CheckList(models.Model):
    user = models.ForeignKey('user.User', on_delete=models.CASCADE, blank=True, related_name='checklist_user')
    task = models.ForeignKey('agile.Task', on_delete=models.CASCADE, blank=True, related_name='task_checklist')
    item = models.TextField("Item", max_length=500, null=True, blank=True)
    checked = models.BooleanField(default=False, blank=True, null=True)
