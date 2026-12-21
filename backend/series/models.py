import uuid
from django.db import models

class Serie(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    creator_name = models.CharField(max_length=60)
    title = models.CharField(max_length=100)
    heroine = models.CharField(max_length=60)
    hero = models.CharField(max_length=60)
    villain = models.CharField(max_length=60)
    best_friend = models.CharField(max_length=60)
    traitor = models.CharField(max_length=60)
    location = models.CharField(max_length=100)
    genre = models.CharField(max_length=60)
    story = models.TextField(max_length=50000)
    created_at = models.DateTimeField(auto_now_add=True)
    likes = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.title

class Signalement(models.Model):
    serie = models.ForeignKey(Serie, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
