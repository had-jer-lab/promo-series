# PROMO SERIES (React + Django + PostgreSQL)
Voir `backend/config/settings.py` (mot de passe PostgreSQL et code promo).
Base : `CREATE DATABASE promo_series;`
Backend (dossier backend) : venv, `pip install -r requirements.txt`, `python manage.py migrate`, `createsuperuser`, `runserver`.
Frontend (racine) : `npm install`, `npm run dev`.
Modération : http://localhost:8000/admin
En ligne : définir DEBUG=0, SECRET_KEY, ALLOWED_HOSTS, DB_PASSWORD, CODE_PROMO.
