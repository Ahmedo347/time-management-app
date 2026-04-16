from django.contrib import admin
from .models import Task, PomodoroSession

# Register your models here.
admin.site.register(Task)
admin.site.register(PomodoroSession)

