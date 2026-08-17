from django.apps import AppConfig


class RoomsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'rooms'

    def ready(self):
        from django.contrib import admin
        admin.site.site_header = "The Divine Heritage — Admin Panel"
        admin.site.site_title = "Divine Heritage Admin"
        admin.site.index_title = "Hotel Management"
