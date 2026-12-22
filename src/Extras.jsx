import {useEffect,useState} from 'react'
import {api} from './api'
import {noms} from './data'

export const lireCle = id => { try { return localStorage.getItem('cle'+id) || '' } catch { return '' } }
const votant = () => {
  try {
    let v = localStorage.getItem('votant')
    if (!v) localStorage.setItem('votant', v = Date.now().toString(36)+Math.random().toString(36).slice(2))
    return v
  } catch { return 'anonyme-'+Math.random() }
}
const Scores = ({liste}) => liste.length
  ? <ul>{liste.map(r => <li key={r.choice}>{r.choice} : {r.n} vote(s)</li>)}</ul>
  : <p>Aucun vote pour le moment.</p>
const bloc = "space-y-3 rounded-lg bg-velours p-5"

export default function Extras({s,onChange}) {
  const [d,setD] = useState(null)
  const [cle,setCle] = useState(lireCle(s.id))
  const [saisie,setSaisie] = useState('')
  const [devine,setDevine] = useState('')
  const [q,setQ] = useState('')
  const [choix,setChoix] = useState('')
  const [msg,setMsg] = useState('')
  const envoyer = async (corps={}, k=cle) => {
    try {
      const r = await api(s.id+'/extras/', {cle:k, voter:votant(), ...corps})
      setD(r); setMsg(''); return r
    } catch (e) { setMsg(e.message) }
  }
  useEffect(() => { envoyer() },[])
  if (!d) return <p role="status" className="mt-6">{msg}</p>
  const entrer = async () => {
    const k = saisie.trim(), r = await envoyer({},k)
    if (!r?.auteure) return setMsg("Clé d'auteure incorrecte.")
    setCle(k); try { localStorage.setItem('cle'+s.id,k) } catch {}
  }
  const identite = async action => { if (await envoyer({action})) onChange() }

  return <section className="mt-10 space-y-5">
    <div className={bloc}>
      <h2 className="text-2xl">Épisode {d.number}</h2>
      {d.sentence && <p className="text-sm">Défi de la roue 🎲 : « {d.sentence} »</p>}
      {d.parent && <p>Épisode précédent : <a className="underline" href={'#/serie/'+d.parent.id}>{d.parent.title}</a></p>}
      {d.suites.map(e => <p key={e.id}>Suite : <a className="underline" href={'#/serie/'+e.id}>{e.title}</a></p>)}
      <div className="flex flex-wrap gap-3"><a className="btn" href={'#/suite/'+s.id}>Écrire la suite</a><a className="btn2" href="#/creer">Nouvelle histoire</a></div>
    </div>

    {d.cache && !d.auteure && <div className={bloc}>
      <h2 className="text-2xl">Devine l'auteure 🕵️‍♀️</h2>
      {d.mes.g ? <p>Ton vote : {d.mes.g}</p> : !d.ouvert ? <p>L'auteure a fermé les votes.</p> : <>
        <select className="champ" aria-label="Ton idée d'auteure" value={devine} onChange={e => setDevine(e.target.value)}>
          <option value="">Choisir…</option>{noms('F').map(n => <option key={n}>{n}</option>)}</select>
        <button className="btn" disabled={!devine} onClick={() => envoyer({action:'devine',choice:devine})}>Voter</button></>}
    </div>}

    {d.question && <div className={bloc}>
      <h2 className="text-2xl break-words">{d.question}</h2>
      {d.mes.p ? <p>Ton vote : {d.mes.p}</p> : !d.auteure && <div className="flex flex-wrap gap-3">
        {d.choices.map(c => <button key={c} className="btn2" onClick={() => envoyer({action:'fin',choice:c})}>{c}</button>)}</div>}
      {d.auteure && <Scores liste={d.resultats}/>}
    </div>}

    {d.auteure ? <div className={bloc}>
      <h2 className="text-2xl">Espace auteure</h2>
      <p className="text-sm break-all">Ta clé secrète : <strong>{cle}</strong>. Note-la : elle ne peut pas être retrouvée. Ne la partage pas.</p>
      <button className="btn2" onClick={() => envoyer()}>Actualiser les résultats</button>
      {d.anonyme && <>
        <h3 className="text-xl">Qui est l'auteure, selon les votes ?</h3>
        <Scores liste={d.devinettes}/>
        <div className="flex flex-wrap gap-3">
          <button className="btn" onClick={() => identite(d.cache ? 'reveler' : 'cacher')}>{d.cache ? 'Révéler mon nom' : 'Cacher mon nom'}</button>
          {d.cache && <button className="btn2" onClick={() => envoyer({action:d.ouvert ? 'fermer' : 'ouvrir'})}>{d.ouvert ? 'Fermer les votes' : 'Rouvrir les votes'}</button>}
        </div></>}
      {!d.question && <>
        <h3 className="text-xl">Faire voter la suite</h3>
        <input className="champ" aria-label="Question" placeholder="Doit-elle pardonner à sa meilleure amie ?" maxLength={200} value={q} onChange={e => setQ(e.target.value)}/>
        <textarea className="champ" aria-label="Choix" placeholder="2 à 4 choix, un par ligne" value={choix} onChange={e => setChoix(e.target.value)}/>
        <button className="btn" onClick={() => envoyer({action:'sondage',question:q,choices:choix.split('\n')})}>Publier la question</button></>}
    </div>
    : <details><summary className="cursor-pointer text-sm">Je suis l'auteure</summary>
        <input className="champ my-2" type="password" aria-label="Clé d'auteure" value={saisie} onChange={e => setSaisie(e.target.value)}/>
        <button className="btn2" onClick={entrer}>Valider ma clé</button></details>}
    <p role="status" className="text-or">{msg}</p>
  </section>
}
