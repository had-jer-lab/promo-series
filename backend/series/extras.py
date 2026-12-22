import hashlib, json, secrets
from django.db import transaction
from django.db.models import Count
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from .models import Extra, Serie, Vote
from .noms import NOMS
from .views import erreur, series

ANONYME = 'Anonyme 🕵️‍♀️'

def hacher(cle):
    return hashlib.sha256(str(cle).encode()).hexdigest()

def simple(texte):
    return ' '.join(texte.replace('’', "'").lower().split())

@csrf_exempt
@require_POST
def publier(request):
    try:
        data = json.loads(request.body)
        phrase = str(data.get('sentence') or '').strip()[:200]
        parent = Serie.objects.get(pk=data['parent']) if data.get('parent') else None
        story = str(data.get('story', ''))
    except Exception:
        return erreur('Formulaire invalide ou épisode précédent introuvable.')
    if phrase and simple(phrase).rstrip('.… ') not in simple(story):
        return erreur('Ajoute la phrase obligatoire dans ton histoire : ' + phrase)
    with transaction.atomic():
        reponse = series(request)  # validation et création existantes
        if reponse.status_code != 201:
            return reponse
        s = Serie.objects.get(pk=json.loads(reponse.content)['id'])
        cle = secrets.token_urlsafe(9)
        avant = Extra.objects.filter(serie=parent).first() if parent else None
        secret = s.creator_name if data.get('anonymous') else ''
        Extra.objects.create(serie=s, key_hash=hacher(cle), parent=parent, sentence=phrase,
            number=(avant.number if avant else 1) + 1 if parent else 1, secret_author=secret)
        if secret:
            Serie.objects.filter(pk=s.pk).update(creator_name=ANONYME)
    return JsonResponse({'id': s.pk, 'cle': cle}, status=201)

def compter(s, kind):
    return list(Vote.objects.filter(serie=s, kind=kind).values('choice').annotate(n=Count('id')).order_by('-n', 'choice'))

@csrf_exempt
@require_POST
def extras(request, pk):
    s = get_object_or_404(Serie, pk=pk)
    try:
        data = json.loads(request.body)
        action = data.get('action', 'voir')
        votant = str(data.get('voter', ''))[:64]
    except (ValueError, AttributeError):
        return erreur('Demande invalide.')
    x = Extra.objects.filter(serie=s).first()
    auteure = bool(x and data.get('cle')) and secrets.compare_digest(x.key_hash, hacher(data['cle']))
    cache = bool(x and x.secret_author and s.creator_name == ANONYME)

    if action in ('devine', 'fin'):
        choix = data.get('choice')
        ok = (cache and x.guessing_open and choix in NOMS) if action == 'devine' else (x and choix in x.choices)
        if not ok or not votant:
            return erreur('Ce vote n’est pas possible.')
        Vote.objects.get_or_create(serie=s, kind='g' if action == 'devine' else 'p', voter=votant, defaults={'choice': choix})
    elif action != 'voir':
        if not auteure:
            return erreur('Clé d’auteure incorrecte.')
        if action in ('reveler', 'cacher') and x.secret_author:
            s.creator_name = x.secret_author if action == 'reveler' else ANONYME
            s.save(update_fields=['creator_name'])
            cache = action == 'cacher'
        elif action in ('ouvrir', 'fermer'):
            x.guessing_open = action == 'ouvrir'
            x.save(update_fields=['guessing_open'])
        elif action == 'sondage' and not x.question:
            q = str(data.get('question', '')).strip()
            c = data.get('choices')
            c = list(dict.fromkeys(str(v).strip() for v in c if str(v).strip())) if isinstance(c, list) else []
            if not q or len(q) > 200 or not 2 <= len(c) <= 4 or max(map(len, c)) > 100:
                return erreur('Écris une question et 2 à 4 choix différents (100 caractères maximum).')
            x.question, x.choices = q, c
            x.save(update_fields=['question', 'choices'])
        else:
            return erreur('Action impossible.')

    def lien(o):
        return {'id': o.pk, 'title': o.title}
    mes = dict(Vote.objects.filter(serie=s, voter=votant).values_list('kind', 'choice'))
    r = {'auteure': auteure, 'number': x.number if x else 1,
         'parent': lien(x.parent) if x and x.parent else None,
         'suites': [lien(e.serie) for e in Extra.objects.filter(parent=s).select_related('serie').order_by('serie__created_at')],
         'sentence': x.sentence if x else '', 'anonyme': bool(x and x.secret_author), 'cache': cache,
         'ouvert': bool(x and x.guessing_open), 'question': x.question if x else '',
         'choices': x.choices if x else [], 'mes': mes}
    if auteure:
        r['devinettes'], r['resultats'] = compter(s, 'g'), compter(s, 'p')
    return JsonResponse(r)
