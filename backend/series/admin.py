from django.contrib import admin
from .models import Serie, Signalement
admin.site.register(Serie, list_display=['title', 'creator_name', 'created_at', 'likes'])
admin.site.register(Signalement, list_display=['serie', 'created_at'])
