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

class Extra(models.Model):
    serie = models.OneToOneField(Serie, on_delete=models.CASCADE, primary_key=True)
    key_hash = models.CharField(max_length=64)
    secret_author = models.CharField(max_length=60, blank=True)
    guessing_open = models.BooleanField(default=True)
    parent = models.ForeignKey(Serie, null=True, blank=True, on_delete=models.SET_NULL, related_name='suites')
    number = models.PositiveIntegerField(default=1)
    sentence = models.CharField(max_length=200, blank=True)
    question = models.CharField(max_length=200, blank=True)
    choices = models.JSONField(default=list, blank=True)

class Vote(models.Model):
    serie = models.ForeignKey(Serie, on_delete=models.CASCADE)
    kind = models.CharField(max_length=1)  # g = auteure, p = fin
    voter = models.CharField(max_length=64)
    choice = models.CharField(max_length=100)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['serie', 'kind', 'voter'], name='un_vote')]

class GameSubmission(models.Model):
    kind = models.CharField(max_length=1)  # c = characters, f = five years
    first_person = models.CharField(max_length=60)
    second_person = models.CharField(max_length=60, blank=True)
    common = models.TextField(blank=True, max_length=1000)
    personality = models.TextField(blank=True, max_length=1000)
    future = models.TextField(max_length=1000, blank=True)
    submitter = models.CharField(max_length=60, blank=True)
    anonymous = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
