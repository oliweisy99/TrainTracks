from django.db import models

# Create your models here.
from agile.choices import TIMEESTIMATE, ESTIMATE, TASKPRIORITY, TIMEOFDAY


class Suggestion(models.Model):
    user = models.ForeignKey('user.User', on_delete=models.CASCADE, blank=True, related_name='suggestion_user')
    task = models.ForeignKey('agile.Task', on_delete=models.CASCADE, blank=True, related_name='suggestion_task')
    oldTimeEstimate = models.CharField("old Time Estimate:", blank=True, null=True, default="Up to 1 hour",
                                       choices=TIMEESTIMATE, max_length=200, )

    newTimeEstimate = models.CharField("new Time Estimate:", blank=True, null=True, default="Up to 1 hour",
                                    choices=TIMEESTIMATE, max_length=200, )
    estimate = models.CharField("Estimate",  null=True, max_length=200, blank=True)
    oldPriority = models.CharField("old Priority:", null=True, max_length=200, blank=True)
    newPriority = models.CharField("newPriority:", null=True, max_length=200, blank=True)
    changingBecauseOfTime = models.CharField("Is True", max_length=200,null=True, blank=True,)
    newtimeOfDayChange = models.CharField("newtimeofDay:", null=True, max_length=200, blank=True)
    oldTimeOfDayChange = models.CharField("old time of day", null=True, max_length=200, blank=True)
    hasAccepted = models.CharField("Has accepted", null=True, blank=True,max_length=200,)
    hasAcceptedPriorityChange = models.CharField("Has accepted Priority", null=True, blank=True,max_length=200,)
    hasAcceptedTimeOfDayChange = models.CharField("Has accepted time of day", null=True, blank=True,max_length=200,)
    hasAcceptedTimeEstimateChange = models.CharField("Has accepted time estimate", null=True, blank=True,max_length=200,)