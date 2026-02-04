from django.contrib import admin

from agile.models import Task, Epic, Comments, Sprint

# Register your models here.
admin.site.register(Task)
admin.site.register(Epic)
admin.site.register(Comments)
admin.site.register(Sprint)