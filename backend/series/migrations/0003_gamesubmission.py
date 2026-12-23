from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('series', '0002_extra_vote')]
    operations = [migrations.CreateModel(name='GameSubmission', fields=[
        ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
        ('kind', models.CharField(max_length=1)),
        ('first_person', models.CharField(max_length=60)),
        ('second_person', models.CharField(blank=True, max_length=60)),
        ('common', models.TextField(blank=True, max_length=1000)),
        ('personality', models.TextField(blank=True, max_length=1000)),
        ('future', models.TextField(blank=True, max_length=1000)),
        ('submitter', models.CharField(blank=True, max_length=60)),
        ('anonymous', models.BooleanField(default=False)),
        ('created_at', models.DateTimeField(auto_now_add=True)),
    ])]
