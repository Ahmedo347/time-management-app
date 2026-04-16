from django.apps import AppConfig
# backend/api/apps.py
from django.apps import AppConfig
from django.db.backends.signals import connection_created
from django.dispatch import receiver

def activate_wal_mode(sender, connection, **kwargs):
    """Enable WAL mode for SQLite connections."""
    if connection.vendor == 'sqlite':
        cursor = connection.cursor()
        cursor.execute('PRAGMA journal_mode=WAL;')
        cursor.execute('PRAGMA busy_timeout = 5000') # Set timeout to 5 seconds
        cursor.close()

class ApiConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api'

    def ready(self):
        # Connect the signal handler
        connection_created.connect(activate_wal_mode)


