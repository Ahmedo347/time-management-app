from django.urls import path
from . import views
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    # Authentication
    path("register/", views.RegisterView.as_view(), name="register"),
    path("login/", TokenObtainPairView.as_view(), name="token_obtain_pair"), # JWT Login
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"), # JWT Refresh
    path("profile/", views.UserProfileView.as_view(), name="user_profile"),

    # Tasks
    path("tasks/", views.TaskListCreateView.as_view(), name="task-list-create"),
    path("tasks/<int:pk>/", views.TaskDetailView.as_view(), name="task-detail"),

    # Schedule Saving (from Wizard)
    path("schedule/save/", views.ScheduleSaveView.as_view(), name="schedule-save"),

    # Scheduled Tasks (for Dashboard/Calendar)
    path("scheduled-tasks/", views.ScheduledTaskListCreateView.as_view(), name="scheduled-task-list-create"),
    path("scheduled-tasks/<int:pk>/", views.ScheduledTaskDetailView.as_view(), name="scheduled-task-detail"),

    # Pomodoro Sessions
    path("pomodoro/", views.PomodoroSessionListCreateView.as_view(), name="pomodoro-list-create"),
    # No detail view for Pomodoro needed based on current requirements

    # Analytics
    path("analytics/", views.AnalyticsView.as_view(), name="analytics"),

    # SMART Goals Acknowledgement
    path("acknowledge-smart/", views.AcknowledgeSmartGoalsView.as_view(), name="acknowledge-smart"),
]

