from django.shortcuts import render
from django.contrib.auth.models import User
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
# *** ADDED IMPORT HERE ***
from rest_framework.exceptions import ValidationError 
from .models import Task, PomodoroSession, ScheduledTask # Import new model
from .serializers import (
    UserSerializer, 
    RegisterSerializer, 
    TaskSerializer, 
    PomodoroSessionSerializer, 
    ScheduledTaskSerializer, # Import new serializers
    ScheduleSaveSerializer
)
from django.db import transaction
from datetime import date, timedelta

# Removed redundant import: from . import serializers

# Custom permission to only allow owners of an object to edit it.
class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        # Write permissions are only allowed to the owner.
        # Check if the object has a user attribute
        if hasattr(obj, "user"):
            return obj.user == request.user
        # Check if the object *is* the user (for UserProfileView)
        elif isinstance(obj, User):
             return obj == request.user
        return False

# User Registration View
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = RegisterSerializer

# User Profile View (Example - can be expanded)
class UserProfileView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

# Task List and Create View
class TaskListCreateView(generics.ListCreateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(user=self.request.user).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

# Task Retrieve, Update, Delete View
class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]

    def get_queryset(self):
        return Task.objects.filter(user=self.request.user)

# --- Schedule Saving View --- 
class ScheduleSaveView(generics.GenericAPIView):
    serializer_class = ScheduleSaveSerializer
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        schedule_data = serializer.validated_data["schedule_data"]
        user = request.user

        scheduled_tasks_to_create = []

        try:
            with transaction.atomic():
                # Clear existing schedule for the user before saving the new one
                ScheduledTask.objects.filter(user=user).delete()

                for date_str, instances in schedule_data.items():
                    scheduled_date_obj = date.fromisoformat(date_str)
                    for instance_data in instances:
                        task_id = instance_data.get("originalId")
                        instance_number = instance_data.get("instanceNumber") # Can be None for ONE_TIME

                        try:
                            # Ensure the task exists and belongs to the user
                            task_obj = Task.objects.get(id=task_id, user=user)
                        except Task.DoesNotExist:
                            # *** CORRECTED RAISE STATEMENT HERE ***
                            raise ValidationError(f"Task with ID {task_id} not found or not owned by user.")

                        scheduled_tasks_to_create.append(
                            ScheduledTask(
                                user=user,
                                task=task_obj,
                                scheduled_date=scheduled_date_obj,
                                instance_number=instance_number,
                                is_completed=False # Default to not completed
                            )
                        )
                
                if scheduled_tasks_to_create:
                    ScheduledTask.objects.bulk_create(scheduled_tasks_to_create)

        # Catch specific validation errors separately if needed
        except ValidationError as ve:
             return Response({"error": ve.detail}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            # Log the exception for debugging
            print(f"Error saving schedule: {e}") 
            return Response({"error": "An unexpected error occurred while saving the schedule."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({"message": "Schedule saved successfully."}, status=status.HTTP_201_CREATED)

# --- End Schedule Saving View --- 

# --- Scheduled Task Fetching Views --- 
class ScheduledTaskListCreateView(generics.ListCreateAPIView):
    serializer_class = ScheduledTaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = ScheduledTask.objects.filter(user=user).select_related("task") # Optimize query

        # Filtering by date range (for calendar/dashboard views)
        start_date_str = self.request.query_params.get("start_date")
        end_date_str = self.request.query_params.get("end_date")

        if start_date_str:
            try:
                start_date = date.fromisoformat(start_date_str)
                queryset = queryset.filter(scheduled_date__gte=start_date)
            except ValueError:
                pass # Ignore invalid date format
        
        if end_date_str:
            try:
                end_date = date.fromisoformat(end_date_str)
                queryset = queryset.filter(scheduled_date__lte=end_date)
            except ValueError:
                pass # Ignore invalid date format

        return queryset.order_by("scheduled_date")

    # Generally, creation should happen via ScheduleSaveView, but keep perform_create for potential direct adds
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class ScheduledTaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ScheduledTaskSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]

    def get_queryset(self):
        # Ensure users can only access their own scheduled tasks
        return ScheduledTask.objects.filter(user=self.request.user)

    # Add specific logic for partial updates, e.g., marking as complete
    def perform_update(self, serializer):
        # Example: Only allow updating the is_completed field via PATCH
        if self.request.method == "PATCH":
            allowed_fields = {"is_completed"}
            if not set(serializer.validated_data.keys()).issubset(allowed_fields):
                 # *** CORRECTED RAISE STATEMENT HERE ***
                 raise ValidationError("Only the completion status can be updated.")
        serializer.save()

# --- End Scheduled Task Fetching Views --- 

# Pomodoro Session List and Create View
class PomodoroSessionListCreateView(generics.ListCreateAPIView):
    serializer_class = PomodoroSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return PomodoroSession.objects.filter(user=self.request.user).order_by("-start_time")

    def perform_create(self, serializer):
        scheduled_task_id = self.request.data.get("scheduled_task")
        scheduled_task = None
        if scheduled_task_id:
            try:
                scheduled_task = ScheduledTask.objects.get(id=scheduled_task_id, user=self.request.user)
            except ScheduledTask.DoesNotExist:
                pass 
        
        serializer.save(user=self.request.user, scheduled_task=scheduled_task)

# Analytics View (Example - needs implementation)
class AnalyticsView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        user = request.user
        completed_count = ScheduledTask.objects.filter(user=user, is_completed=True).count() # Add date filters
        pending_count = ScheduledTask.objects.filter(user=user, is_completed=False).count() # Add date filters
        streak = 0 # Placeholder

        data = {
            "completed_tasks_weekly": completed_count, 
            "pending_tasks_weekly": pending_count, 
            "completion_streak_days": streak
        }
        return Response(data, status=status.HTTP_200_OK)

# View for acknowledging SMART goals (Placeholder - needs model update or separate tracking)
class AcknowledgeSmartGoalsView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        print(f"User {request.user.username} acknowledged SMART goals.") # Placeholder action
        return Response({"message": "SMART goals acknowledged."}, status=status.HTTP_200_OK)

