import {useState} from 'react'
import {api} from './api'
import {ROLES,LIEUX,GENRES,noms} from './data'
import Roue from './Roue'

const simple = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()

function Choix({label,liste,value,onChange}) {
  const [ouvert,setOuvert] = useState(false)
  const trouves = liste.filter(n => liste.includes(value) || simple(n).includes(simple(value)))
  return <label className="relative block">{label} *
    <input className="champ" value={value} placeholder="Tape un nom" autoComplete="off"
      onFocus={() => setOuvert(true)} onBlur={() => setOuvert(false)}
      onChange={e => { onChange(e.target.value); setOuvert(true) }}/>
    {ouvert && <ul className="absolute z-10 max-h-52 w-full overflow-auto rounded-md bg-creme text-nuit">
      {trouves.map(n => <li key={n}><button type="button" className="w-full p-2 text-left hover:bg-or"
        onMouseDown={e => e.preventDefault()} onClick={e => { e.preventDefault(); onChange(n); setOuvert(false) }}>{n}</button></li>)}
      {!trouves.length && <li className="p-2">Aucun nom trouvé</li>}
    </ul>}
  </label>
}

export default function Creer({parent}) {
  const [f,setF] = useState(() => !parent ? {} : {...Object.fromEntries(ROLES.slice(1).map(([k]) => [k,parent[k]])),
    lieu:LIEUX.includes(parent.location) ? parent.location : 'Autre', autre:parent.location, genre:parent.genre})
  const [msg,setMsg] = useState('')
  const [confirmer,setConfirmer] = useState(false)
  const [envoi,setEnvoi] = useState(false)
  const set = k => v => { setF(x => ({...x,[k]:v})); setConfirmer(false) }
  const champ = k => ({value:f[k] || '', onChange:e => set(k)(e.target.value)})
  const lieu = f.lieu === 'Autre' ? (f.autre || '').trim() : f.lieu

  const verifier = e => {
    e.preventDefault()
    const faux = ROLES.find(([k,,g]) => !noms(g).includes(f[k]))
    const err = faux ? `Choisis un nom dans la liste pour : ${faux[1]}`
      : !lieu ? "Choisis le lieu de l'histoire."
      : !f.genre ? 'Choisis le genre.'
      : !f.title?.trim() ? 'Donne un titre à ta série.'
      : (f.story?.trim().length || 0) < 50 ? "L'histoire doit faire au moins 50 caractères."
      : !f.code?.trim() ? 'Entre le code de la promo.' : ''
    setMsg(err); setConfirmer(!err)
  }
  const publier = async () => {
    setEnvoi(true)
    const s = Object.fromEntries(ROLES.map(([k]) => [k,f[k]]))
    try {
      const {id,cle} = await api('publier/', {...s,parent:parent?.id,anonymous:f.anonymous,sentence:f.sentence,code:f.code.trim(),title:f.title.trim(),location:lieu,genre:f.genre,story:f.story.trim()})
      try { localStorage.setItem('cle'+id,cle) } catch { alert("Note ta clé d'auteure : "+cle) }
      location.hash = '#/serie/' + id
    } catch (e) { setMsg(e.message); setEnvoi(false) }
  }
  const select = (k,l,opts) => <label className="block">{l} *
    <select className="champ" {...champ(k)}><option value="">Choisir…</option>{opts.map(o => <option key={o}>{o}</option>)}</select></label>

  return <form onSubmit={verifier} className="mx-auto max-w-2xl space-y-5">
    <h1 className="text-4xl">{parent ? 'Écrire la suite 🎬' : 'Créer ma série 🎬'}</h1>
    {parent && <p>Suite de <a className="underline" href={'#/serie/'+parent.id}>{parent.title}</a>. <a className="underline" href="#/creer">Commencer plutôt une nouvelle histoire</a></p>}
    <Roue onTirage={t => { setF(x => ({...x,...t})); setConfirmer(false) }}/>
    <div className="grid gap-4 sm:grid-cols-2">{ROLES.map(([k,l,g]) => <Choix key={k} label={l} liste={noms(g)} value={f[k] || ''} onChange={set(k)}/>)}</div>
    {select('lieu',"Lieu de l'histoire",LIEUX)}
    {f.lieu === 'Autre' && <input className="champ" aria-label="Autre lieu" placeholder="Quel lieu ?" maxLength={100} {...champ('autre')}/>}
    {select('genre','Genre de la série',!f.genre || GENRES.includes(f.genre) ? GENRES : [...GENRES,f.genre])}
    <label className="block">Titre de la série *<input className="champ" maxLength={100} {...champ('title')}/></label>
    <label className="block">L'histoire *<textarea className="champ min-h-72" maxLength={50000} placeholder="Il était une fois... Raconte-nous ton histoire !" {...champ('story')}/></label>
    <p className="text-sm">Tu peux finir sur un suspense pour donner envie d'écrire la suite.</p>
    <label className="flex gap-2"><input type="checkbox" checked={!!f.anonymous} onChange={e => set('anonymous')(e.target.checked)}/>Cacher mon nom (jeu « Devine l'auteure »)</label>
    <label className="block">Code de la promo *<input type="password" className="champ" {...champ('code')}/></label>
    <p className="text-sm">Fiction pour s'amuser : pas d'humiliation, de rumeurs ni de vie privée. Demande l'accord des personnes citées.</p>
    <p role="alert" className="text-or">{msg}</p>
    {confirmer
      ? <div className="rounded-lg bg-velours p-4"><p className="mb-3">Publier « {f.title} » pour tout le monde ?</p>
          <div className="flex flex-wrap gap-3"><button type="button" className="btn" disabled={envoi} onClick={publier}>{envoi ? 'Publication…' : 'Oui, publier'}</button>
          <button type="button" className="btn2" onClick={() => setConfirmer(false)}>Modifier</button></div></div>
      : <button className="btn">Publier ma série 🚀</button>}
  </form>
}
