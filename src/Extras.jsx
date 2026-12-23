import {useEffect,useState} from 'react'
import {api} from './api'
import {noms} from './data'
import {useI18n} from './i18n'

export const lireCle = id => { try { return localStorage.getItem('cle'+id) || '' } catch { return '' } }
const votant = () => {
  try {
    let v = localStorage.getItem('votant')
    if (!v) localStorage.setItem('votant', v = Date.now().toString(36)+Math.random().toString(36).slice(2))
    return v
  } catch { return 'anonyme-'+Math.random() }
}
const Scores = ({liste,ar=false}) => liste.length
  ? <ul>{liste.map(r => <li key={r.choice}>{r.choice} : {r.n} {ar?'صوت':'vote(s)'}</li>)}</ul>
  : <p>{ar?'لا توجد أصوات حاليا.':'Aucun vote pour le moment.'}</p>
const bloc = "space-y-3 rounded-lg bg-velours p-5"

export default function Extras({s,onChange}) {
  const {lang}=useI18n(), ar=lang==='ar'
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
    if (!r?.auteure) return setMsg(ar?'مفتاح الكاتبة غير صحيح.':"Clé d'auteure incorrecte.")
    setCle(k); try { localStorage.setItem('cle'+s.id,k) } catch {}
  }
  const identite = async action => { if (await envoyer({action})) onChange() }

  return <section className="mt-10 space-y-5">
    <div className={bloc}>
      <h2 className="text-2xl">{ar?'الحلقة':'Épisode'} {d.number}</h2>
      {d.sentence && <p className="text-sm">{ar?'تحدي العجلة 🎲':'Défi de la roue 🎲'} : « {d.sentence} »</p>}
      {d.parent && <p>{ar?'الحلقة السابقة':'Épisode précédent'} : <a className="underline" href={'#/serie/'+d.parent.id}>{d.parent.title}</a></p>}
      {d.suites.map(e => <p key={e.id}>{ar?'تكملة':'Suite'} : <a className="underline" href={'#/serie/'+e.id}>{e.title}</a></p>)}
      <div className="flex flex-wrap gap-3"><a className="btn" href={'#/suite/'+s.id}>{ar?'كتابة التكملة':'Écrire la suite'}</a><a className="btn2" href="#/creer">{ar?'قصة جديدة':'Nouvelle histoire'}</a></div>
    </div>

    {d.cache && !d.auteure && <div className={bloc}>
      <h2 className="text-2xl">{ar?'خمّن الكاتبة 🕵️‍♀️':"Devine l'auteure 🕵️‍♀️"}</h2>
      {d.mes.g ? <p>{ar?'تصويتك :':'Ton vote :'} {d.mes.g}</p> : !d.ouvert ? <p>{ar?'أغلقت الكاتبة التصويت.':'L\'auteure a fermé les votes.'}</p> : <>
        <select className="champ" aria-label={ar?'من تعتقد أنها الكاتبة؟':"Ton idée d'auteure"} value={devine} onChange={e => setDevine(e.target.value)}>
          <option value="">{ar?'اختر…':'Choisir…'}</option>{noms('F').map(n => <option key={n}>{n}</option>)}</select>
        <button className="btn" disabled={!devine} onClick={() => envoyer({action:'devine',choice:devine})}>{ar?'تصويت':'Voter'}</button></>}
    </div>}

    {d.question && <div className={bloc}>
      <h2 className="text-2xl break-words">{d.question}</h2>
      {d.mes.p ? <p>{ar?'تصويتك :':'Ton vote :'} {d.mes.p}</p> : !d.auteure && <div className="flex flex-wrap gap-3">
        {d.choices.map(c => <button key={c} className="btn2" onClick={() => envoyer({action:'fin',choice:c})}>{c}</button>)}</div>}
      {d.auteure && <Scores liste={d.resultats} ar={ar}/>}
    </div>}

    {d.resultats && d.cache && <div className={bloc}><h2 className="text-2xl">{ar?'نتائج تخمين الكاتبة':'Résultats de Devine l’auteure'}</h2><Scores liste={d.resultats} ar={ar}/></div>}
    {d.auteure ? <div className={bloc}>
      <h2 className="text-2xl">{ar?'مساحة الكاتبة':'Espace auteure'}</h2>
      <p className="text-sm break-all">{ar?'مفتاحك السري :':'Ta clé secrète :'} <strong>{cle}</strong>. {ar?'سجليه: لا يمكن استرجاعه. لا تشاركيه.':'Note-la : elle ne peut pas être retrouvée. Ne la partage pas.'}</p>
      <button className="btn2" onClick={() => envoyer()}>{ar?'تحديث النتائج':'Actualiser les résultats'}</button>
      {d.anonyme && <>
        <h3 className="text-xl">{ar?'من هي الكاتبة حسب الأصوات؟':'Qui est l\'auteure, selon les votes ?'}</h3>
        <Scores liste={d.devinettes} ar={ar}/>
        <div className="flex flex-wrap gap-3">
          <button className="btn" onClick={() => identite(d.cache ? 'reveler' : 'cacher')}>{d.cache?(ar?'كشف اسمي':'Révéler mon nom'):(ar?'إخفاء اسمي':'Cacher mon nom')}</button>
          {d.cache && <button className="btn2" onClick={() => envoyer({action:d.ouvert ? 'fermer' : 'ouvrir'})}>{d.ouvert?(ar?'إغلاق التصويت':'Fermer les votes'):(ar?'إعادة فتح التصويت':'Rouvrir les votes')}</button>}
        </div></>}
      {!d.question && <>
        <h3 className="text-xl">{ar?'التصويت للتكملة':'Faire voter la suite'}</h3>
        <input className="champ" aria-label={ar?'السؤال':'Question'} placeholder={ar?'هل ينبغي لها أن تسامح صديقتها المقربة؟':'Doit-elle pardonner à sa meilleure amie ?'} maxLength={200} value={q} onChange={e => setQ(e.target.value)}/>
        <textarea className="champ" aria-label={ar?'الاختيارات':'Choix'} placeholder={ar?'من 2 إلى 4 اختيارات، واحد في كل سطر':'2 à 4 choix, un par ligne'} value={choix} onChange={e => setChoix(e.target.value)}/>
        <button className="btn" onClick={() => envoyer({action:'sondage',question:q,choices:choix.split('\n')})}>{ar?'نشر السؤال':'Publier la question'}</button></>}
    </div>
    : <details><summary className="cursor-pointer text-sm">{ar?'أنا الكاتبة':'Je suis l\'auteure'}</summary>
        <input className="champ my-2" type="password" aria-label={ar?'مفتاح الكاتبة':'Clé d\'auteure'} value={saisie} onChange={e => setSaisie(e.target.value)}/>
        <button className="btn2" onClick={entrer}>{ar?'تأكيد مفتاحي':'Valider ma clé'}</button></details>}
    <p role="status" className="text-or">{msg}</p>
  </section>
}
