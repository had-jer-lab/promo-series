import json
from datetime import timedelta
from django.conf import settings
from django.db.models import F
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods, require_POST
from .models import Serie, Signalement
from .noms import NOMS

ROLES = {'creator_name': None, 'heroine': 'F', 'hero': 'G', 'villain': None, 'best_friend': 'F', 'traitor': None}
CHAMPS = [*ROLES, 'title', 'location', 'genre', 'story']

def erreur(message):
    return JsonResponse({'erreur': message}, status=400)

@csrf_exempt
@require_http_methods(['GET', 'POST'])
def series(request):
    if request.method == 'GET':
        return JsonResponse(list(Serie.objects.order_by('-created_at').values()), safe=False)
    try:
        data = json.loads(request.body)
        s = {c: str(data[c]).strip() for c in CHAMPS}
    except (ValueError, KeyError, TypeError):
        return erreur('Formulaire incomplet.')
    if data.get('code') != settings.CODE_PROMO:
        return erreur('Code de la promo incorrect.')
    for champ, genre in ROLES.items():
        if s[champ] not in NOMS or (genre and NOMS[s[champ]] != genre):
            return erreur('Un des noms choisis n’est pas valide.')
    if not all(s.values()) or len(s['story']) < 50 or len(s['story']) > 50000 or len(s['title']) > 100 or len(s['location']) > 100 or len(s['genre']) > 60:
        return erreur('Vérifie les champs du formulaire.')
    if Serie.objects.filter(created_at__gt=timezone.now() - timedelta(hours=1)).count() >= 20:
        return erreur('Trop de publications, réessaie dans une heure.')
    return JsonResponse({'id': Serie.objects.create(**s).id}, status=201)

@csrf_exempt
@require_POST
def aimer(request, pk):
    get_object_or_404(Serie, pk=pk)
    Serie.objects.filter(pk=pk).update(likes=F('likes') + 1)
    return JsonResponse({'likes': Serie.objects.get(pk=pk).likes})

@csrf_exempt
@require_POST
def signaler(request, pk):
    Signalement.objects.create(serie=get_object_or_404(Serie, pk=pk))
    return JsonResponse({'ok': True})
