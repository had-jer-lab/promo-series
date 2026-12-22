import {useEffect,useState} from 'react'
import {api} from './api'
import {ROLES,GENRES} from './data'
import Creer from './Creer'
import Extras, {lireCle} from './Extras'

const date = d => new Date(d).toLocaleDateString('fr-FR',{dateStyle:'long'})
const lire = k => { try { return localStorage.getItem(k) } catch { return null } }
const ecrire = (k,v) => { try { localStorage.setItem(k,v) } catch {} }

const Carte = ({s}) => (
  <article className="flex flex-col rounded-lg border-t-4 border-or bg-velours p-5 transition hover:-translate-y-1 motion-reduce:transform-none">
    <h3 className="text-2xl break-words">{s.title}</h3>
    <p className="text-sm text-or">{s.genre}</p>
    <p className="my-2 text-sm">{s.heroine} et {s.hero}<br/>Méchant : {s.villain}</p>
    <p className="line-clamp-3 flex-1 text-creme/80 break-words">{s.story}</p>
    <p className="my-3 text-xs">Par {s.creator_name}, le {date(s.created_at)}. ❤️ {s.likes}</p>
    <a className="btn text-center" href={'#/serie/'+s.id}>Lire la série</a>
  </article>)

const Grille = ({liste}) => liste.length
  ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{liste.map(s => <Carte key={s.id} s={s}/>)}</div>
  : <p>Aucune série ici pour le moment. <a className="underline" href="#/creer">Écrire la première</a></p>

function Detail({s,charger}) {
  const [likes,setLikes] = useState(s.likes)
  const [aime,setAime] = useState(!!lire('like'+s.id))
  const [msg,setMsg] = useState('')
  const like = async () => {
    setAime(true)
    try { setLikes((await api(s.id+'/like/',{})).likes); ecrire('like'+s.id,'1') }
    catch { setAime(false); setMsg("Le like n'a pas été enregistré. Réessaie.") }
  }
  const partager = async () => {
    try {
      if (navigator.share) await navigator.share({title:s.title,url:location.href})
      else { await navigator.clipboard.writeText(location.href); setMsg('Lien copié !') }
    } catch {}
  }
  const signaler = async () => {
    try { await api(s.id+'/signaler/',{}); setMsg("Signalement envoyé à l'administratrice.") }
    catch { setMsg('Signalement non envoyé. Réessaie.') }
  }
  return <article className="mx-auto max-w-2xl">
    <a href="#/series" className="underline">Retour aux séries</a>
    <h1 className="my-4 text-5xl break-words">{s.title}</h1>
    <p className="text-or">{s.genre} | {s.location}</p>
    <dl className="my-6 grid gap-3 rounded-lg bg-velours p-5 sm:grid-cols-2">
      {ROLES.slice(1).map(([k,l]) => <div key={k}><dt className="text-sm text-or">{l}</dt><dd>{s[k]}</dd></div>)}
    </dl>
    <p className="whitespace-pre-wrap break-words text-lg leading-8">{s.story}</p>
    <p className="my-6">Écrit par {s.creator_name}, le {date(s.created_at)}. Histoire fictive.</p>
    <div className="flex flex-wrap gap-3">
      <button className="btn" disabled={aime} onClick={like}>❤️ {likes}</button>
      <button className="btn2" onClick={partager}>Partager</button>
      <button className="btn2" onClick={signaler}>Signaler</button>
    </div>
    <p role="status" className="mt-3">{msg}</p>
    <Extras s={s} onChange={charger}/>
  </article>
}

export default function App() {
  const [route,setRoute] = useState(location.hash)
  const [series,setSeries] = useState(null)
  const [erreur,setErreur] = useState('')
  const [q,setQ] = useState('')
  const [genre,setGenre] = useState('')
  const charger = async () => {
    try { setSeries(await api('')); setErreur('') }
    catch { setErreur('Impossible de charger les séries. Vérifie que Django est lancé.') }
  }
  useEffect(() => {
    const f = () => { setRoute(location.hash); scrollTo(0,0); charger() }
    charger(); addEventListener('hashchange',f)
    return () => removeEventListener('hashchange',f)
  },[])

  const attente = <p>{erreur || 'Chargement…'}</p>
  let page
  if (route === '#/creer') page = <Creer/>
  else if (route.startsWith('#/suite/')) {
    const s = series?.find(x => x.id === route.slice(8))
    page = s ? <>
      {lireCle(s.id) && <div className="mx-auto max-w-2xl"><p className="mb-2">Relis les votes de tes lectrices avant d'écrire :</p><Extras s={s} onChange={charger}/></div>}
      <Creer key={route} parent={s}/>
    </> : attente
  }
  else if (route === '#/series') {
    const t = q.toLowerCase()
    page = !series ? attente : <>
      <h1 className="mb-5 text-4xl">Toutes les séries 🍿</h1>
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <input className="champ" placeholder="Chercher un titre ou un personnage" value={q} onChange={e => setQ(e.target.value)}/>
        <select className="champ" aria-label="Genre" value={genre} onChange={e => setGenre(e.target.value)}>
          <option value="">Tous les genres</option>{GENRES.map(g => <option key={g}>{g}</option>)}
        </select>
      </div>
      <Grille liste={series.filter(s => (!genre || s.genre === genre) && ['title',...ROLES.slice(1).map(r => r[0])].some(k => s[k].toLowerCase().includes(t)))}/>
    </>
  } else if (route.startsWith('#/serie/')) {
    const s = series?.find(x => x.id === route.slice(8))
    page = !series ? attente : s ? <Detail key={s.id} s={s} charger={charger}/> : <p>Série introuvable ou encore en chargement. <a href="#/series" className="underline">Retour aux séries</a></p>
  } else page = <>
    <section className="mb-12 border-y-4 border-double border-or py-14 text-center">
      <h1 className="text-5xl sm:text-7xl">PROMO SERIES</h1>
      <p className="my-4 text-xl text-or">Dans notre promo, chacun a une histoire à raconter...</p>
      <p className="mx-auto mb-7 max-w-lg">Choisis ton casting dans la promo, écris ta série et publie-la. يلا، à toi de jouer !</p>
      <div className="flex flex-wrap justify-center gap-3"><a className="btn" href="#/creer">Créer ma série 🎬</a><a className="btn2" href="#/series">Découvrir les séries 🍿</a></div>
    </section>
    <h2 className="mb-5 text-3xl">Derniers épisodes publiés</h2>
    {series ? <Grille liste={series.slice(0,3)}/> : attente}
  </>

  return <div className="mx-auto max-w-5xl p-4">
    <nav className="mb-6 flex flex-wrap gap-5"><a href="#/" className="mr-auto font-titre text-xl text-or">PROMO SERIES</a><a href="#/series">Les séries</a><a href="#/creer">Créer</a></nav>
    {page}
  </div>
}
