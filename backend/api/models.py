from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

class Task(models.Model):
    FREQUENCY_CHOICES = [
        ("DAILY", "Daily"),
        ("REGULAR", "Regular"), # Could represent weekly, bi-weekly etc. Frontend can manage specifics.
        ("ONE_TIME", "One-time"),
    ]

    PRIORITY_CHOICES = [
        ("HIGH", "High"),
        ("MEDIUM", "Medium"),
        ("LOW", "Low"),
    ]

    EISENHOWER_CHOICES = [
        ("DO_FIRST", "Do First (Urgent/Important)"),
        ("SCHEDULE", "Schedule (Important/Not Urgent)"),
        ("DELEGATE", "Delegate (Urgent/Not Important)"),
        ("ELIMINATE", "Eliminate (Not Urgent/Not Important)"),
        ("UNCLASSIFIED", "Unclassified"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="tasks")
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    deadline = models.DateTimeField(blank=True, null=True)
    frequency = models.CharField(max_length=10, choices=FREQUENCY_CHOICES, default="ONE_TIME")
    # Add repetitions field based on previous frontend changes
    repetitions = models.PositiveIntegerField(default=1, help_text="Number of times a recurring task should be scheduled")
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default="MEDIUM")
    eisenhower_quadrant = models.CharField(max_length=15, choices=EISENHOWER_CHOICES, default="UNCLASSIFIED")
    is_completed = models.BooleanField(default=False) # Overall task completion
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

# New model to store individual scheduled instances of tasks
class ScheduledTask(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="scheduled_tasks")
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name="scheduled_instances")
    scheduled_date = models.DateField()
    # Store the instance number for recurring tasks (e.g., 1st instance, 2nd instance)
    instance_number = models.PositiveIntegerField(null=True, blank=True, help_text="Instance number for recurring tasks (1-based)")
    # Track completion for this specific scheduled instance
    is_completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        # Ensure a user cannot schedule the same instance of the same task on the same date twice
        unique_together = (
            ("user", "task", "scheduled_date", "instance_number"),
            # Also ensure a one-time task (instance_number=None) can only be scheduled once per date
            # Note: unique_together might need adjustment if None is not handled as expected across DBs
            # A custom validation might be better for the None case if needed.
        )
        ordering = ["scheduled_date"]

    def __str__(self):
        instance_str = f" (Instance {self.instance_number})" if self.instance_number else ""
        return f"{self.task.title}{instance_str} on {self.scheduled_date} for {self.user.username}"


class PomodoroSession(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="pomodoro_sessions")
    # Link Pomodoro session to a specific scheduled instance if applicable
    scheduled_task = models.ForeignKey(ScheduledTask, on_delete=models.SET_NULL, null=True, blank=True, related_name="pomodoro_sessions")
    # Keep task link for sessions not tied to a specific schedule instance (optional)
    task = models.ForeignKey(Task, on_delete=models.SET_NULL, null=True, blank=True, related_name="pomodoro_sessions_legacy")
    start_time = models.DateTimeField(default=timezone.now)
    duration_minutes = models.IntegerField(help_text="Duration of the Pomodoro session in minutes")

    def __str__(self):
        task_title = self.scheduled_task.task.title if self.scheduled_task else (self.task.title if self.task else "General")
        return f"Pomodoro for {task_title} ({self.user.username}) at {self.start_time}"

# Note: AnalyticsData model is omitted. Analytics will be calculated via API endpoints.

