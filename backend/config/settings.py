import os
from pathlib import Path
BASE_DIR = Path(__file__).resolve().parent.parent

# ===== À MODIFIER =====
MOT_DE_PASSE_DB = os.getenv('DB_PASSWORD', 'PostgreSQL')
CODE_PROMO = os.getenv('CODE_PROMO', 'Promo2027')
# ======================

SECRET_KEY = os.getenv('SECRET_KEY', 'dev-seulement-a-changer')
DEBUG = os.getenv('DEBUG', '1') == '1'
ALLOWED_HOSTS = os.getenv('ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',')
INSTALLED_APPS = ['django.contrib.' + a for a in ('admin', 'auth', 'contenttypes', 'sessions', 'messages', 'staticfiles')] + ['series']
MIDDLEWARE = ['django.middleware.security.SecurityMiddleware', 'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware', 'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware', 'django.contrib.messages.middleware.MessageMiddleware']
TEMPLATES = [{'BACKEND': 'django.template.backends.django.DjangoTemplates', 'APP_DIRS': True,
    'OPTIONS': {'context_processors': ['django.template.context_processors.request',
        'django.contrib.auth.context_processors.auth', 'django.contrib.messages.context_processors.messages']}}]
ROOT_URLCONF = 'config.urls'

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DB_NAME', 'neondb'),
        'USER': os.getenv('DB_USER', 'neondb_owner'),
        'PASSWORD': os.getenv('DB_PASSWORD', MOT_DE_PASSE_DB),
        'HOST': os.getenv(
            'DB_HOST',
            'ep-winter-flower-bhnnnpuj-pooler.c-10.eu-central-1.aws.neon.tech'
        ),
        'PORT': os.getenv('DB_PORT', '5432'),
        'OPTIONS': {
            'sslmode': 'require',
        },
    }
}

STATIC_URL = 'static/'
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
TIME_ZONE = 'Africa/Algiers'
WSGI_APPLICATION = 'config.wsgi.application'
