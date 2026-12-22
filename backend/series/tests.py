from django.conf import settings
from django.test import TestCase
from .models import Serie
from .noms import NOMS

F = [n for n, g in NOMS.items() if g == 'F']
G = [n for n, g in NOMS.items() if g == 'G']

class Tests(TestCase):
    def post(self, url, **d):
        return self.client.post('/api/series/' + url, d, content_type='application/json')

    def donnees(self, **d):
        return {'creator_name': F[0], 'heroine': F[1], 'hero': G[0], 'villain': G[1], 'best_friend': F[2], 'traitor': F[3],
                'title': 'T', 'location': 'L', 'genre': 'Horreur', 'story': 'Soudain, le téléphone sonna... ' * 3,
                'code': settings.CODE_PROMO, **d}

    def test_existant(self):
        pk = self.post('', **self.donnees()).json()['id']
        self.assertEqual(self.client.get('/api/series/').json()[0]['creator_name'], F[0])
        self.assertEqual(self.post(pk + '/like/').json(), {'likes': 1})
        self.assertEqual(self.post(pk + '/signaler/').status_code, 200)
        self.assertEqual(self.post(pk + '/extras/').json()['number'], 1)

    def test_nouveautes(self):
        self.assertEqual(self.post('publier/', **self.donnees(sentence='Absente')).status_code, 400)
        self.assertEqual(self.post('publier/', **self.donnees(code='x')).status_code, 400)
        self.assertFalse(Serie.objects.exists())
        a = self.post('publier/', **self.donnees(anonymous=True, sentence='Soudain, le téléphone sonna...')).json()
        url = a['id'] + '/extras/'
        self.assertNotIn(F[0], self.client.get('/api/series/').json()[0].values())
        b = self.post('publier/', **self.donnees(parent=a['id'])).json()
        self.assertEqual(self.post(b['id'] + '/extras/').json()['number'], 2)
        self.assertEqual(self.post(url, action='reveler', cle=b['cle']).status_code, 400)
        for _ in range(2):
            r = self.post(url, action='devine', choice=F[1], voter='v').json()
        self.assertNotIn('devinettes', r)
        self.post(url, action='sondage', cle=a['cle'], question='?', choices=['oui', 'non'])
        self.post(url, action='fin', choice='oui', voter='v')
        r = self.post(url, cle=a['cle']).json()
        self.assertEqual((r['devinettes'][0]['n'], r['resultats'][0]['n'], r['cache']), (1, 1, True))
        self.post(url, action='fermer', cle=a['cle'])
        self.assertEqual(self.post(url, action='devine', choice=F[1], voter='w').status_code, 400)
        self.post(url, action='reveler', cle=a['cle'])
        self.assertEqual(Serie.objects.get(pk=a['id']).creator_name, F[0])
