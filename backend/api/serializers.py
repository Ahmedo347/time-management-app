from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Task, PomodoroSession, ScheduledTask # Import new model
from django.contrib.auth.password_validation import validate_password
from django.core import exceptions as django_exceptions

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name"]

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ("username", "password", "password2", "email", "first_name", "last_name")

    def validate(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({"password": "Password fields didn\"t match."}) 
        # Check if email already exists
        if User.objects.filter(email=attrs["email"]).exists():
             raise serializers.ValidationError({"email": "Email already exists."}) 
        # Validate password complexity using Django's validators
        try:
            validate_password(attrs["password"], user=None) # Pass None instead of constructing User
        except django_exceptions.ValidationError as e:
            raise serializers.ValidationError({"password": list(e.messages)})

        return attrs

    def create(self, validated_data):
        user = User.objects.create(
            username=validated_data["username"],
            email=validated_data["email"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", "")
        )
        user.set_password(validated_data["password"])
        user.save()
        return user

class TaskSerializer(serializers.ModelSerializer):
    user = serializers.ReadOnlyField(source="user.username") # Display username, but set user based on request
    frequency_display = serializers.SerializerMethodField()

    class Meta:
        model = Task
        # Add repetitions to fields
        fields = ["id", "user", "title", "description", "deadline", "frequency", "frequency_display", "repetitions", "priority", "eisenhower_quadrant", "is_completed", "created_at", "updated_at"]
        read_only_fields = ["created_at", "updated_at", "frequency_display"]
    
    def get_frequency_display(self, obj):
        # Display repetitions count in frequency display for recurring tasks
        base_display = dict(Task.FREQUENCY_CHOICES).get(obj.frequency, obj.frequency)
        if (obj.frequency == "DAILY" or obj.frequency == "REGULAR") and obj.repetitions > 1:
            return f"{base_display} (x{obj.repetitions})"
        return base_display

# New Serializer for ScheduledTask model
class ScheduledTaskSerializer(serializers.ModelSerializer):
    user = serializers.ReadOnlyField(source="user.username")
    task_title = serializers.ReadOnlyField(source="task.title") # Include task title for easier display
    task_frequency = serializers.ReadOnlyField(source="task.frequency") # Include frequency for context

    class Meta:
        model = ScheduledTask
        fields = ["id", "user", "task", "task_title", "task_frequency", "scheduled_date", "instance_number", "is_completed", "created_at", "updated_at"]
        read_only_fields = ["user", "task_title", "task_frequency", "created_at", "updated_at"]

# Serializer to handle the input from the frontend schedule builder (Step 4)
class ScheduleSaveSerializer(serializers.Serializer):
    # Expects a dictionary where keys are 'YYYY-MM-DD' strings and values are lists of task instances
    # Each task instance should contain at least 'originalId' and 'instanceNumber' (if applicable)
    schedule_data = serializers.JSONField()

    def validate_schedule_data(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError("Schedule data must be a dictionary.")
        for date_str, instances in value.items():
            try:
                # Validate date format
                serializers.DateField().to_internal_value(date_str)
            except serializers.ValidationError:
                raise serializers.ValidationError(f"Invalid date format: {date_str}. Use YYYY-MM-DD.")
            if not isinstance(instances, list):
                raise serializers.ValidationError(f"Instances for date {date_str} must be a list.")
            for instance in instances:
                if not isinstance(instance, dict):
                     raise serializers.ValidationError(f"Instance data for date {date_str} must be a dictionary.")
                if "originalId" not in instance:
                    raise serializers.ValidationError(f"Missing 'originalId' in instance data for date {date_str}.")
                # instanceNumber is optional for ONE_TIME tasks
        return value


class PomodoroSessionSerializer(serializers.ModelSerializer):
    user = serializers.ReadOnlyField(source="user.username")
    # Include details from the scheduled task if available
    scheduled_task_details = ScheduledTaskSerializer(source="scheduled_task", read_only=True)

    class Meta:
        model = PomodoroSession
        fields = ["id", "user", "scheduled_task", "scheduled_task_details", "task", "start_time", "duration_minutes"]
        read_only_fields = ["start_time", "scheduled_task_details"]