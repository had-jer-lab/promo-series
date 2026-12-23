import {useEffect,useState} from 'react'
import {api} from './api'
import {ROLES,GENRES} from './data'
import Creer from './Creer'
import Extras,{lireCle} from './Extras'
import {I18nProvider,useI18n,genreAr} from './i18n'
import Games from './Games'

const date = (d,lang) => new Date(d).toLocaleDateString(lang === 'ar' ? 'ar' : 'fr-FR',{dateStyle:'long'})
const lire = k => {try{return localStorage.getItem(k)}catch{return null}}
const ecrire=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
const roleAr={heroine:'البطلة',hero:'البطل ❤️',villain:'الشرير 😈',best_friend:'الصديقة المقربة',traitor:'الخيانة 💔'}

function Carte({s,lang}) {
  return <article className="flex flex-col rounded-lg border-t-4 border-or bg-velours p-5 transition hover:-translate-y-1 motion-reduce:transform-none">
    <h3 className="text-2xl break-words">{s.title}</h3>
    <p className="text-sm text-or">{lang==='ar'?(genreAr[s.genre]||s.genre):s.genre}</p>
    <p className="my-2 text-sm">{s.heroine} {lang==='ar'?'و':'et'} {s.hero}<br/>{lang==='ar'?'الشرير':'Méchant'} : {s.villain}</p>
    <p className="line-clamp-3 flex-1 text-creme/80 break-words">{s.story}</p>
    <p className="my-3 text-xs">{lang==='ar'?'بواسطة':'Par'} {s.creator_name}{lang==='ar'?'، في ':', le '}{date(s.created_at,lang)}. ❤️ {s.likes}</p>
    <a className="btn text-center" href={'#/serie/'+s.id}>{lang==='ar'?'قراءة المسلسل':'Lire la série'}</a>
  </article>
}
function Grille({liste,lang}) {
  return liste.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{liste.map(s=> <Carte key={s.id} s={s} lang={lang}/>)}</div>
    : <p>{lang==='ar'?'لا توجد مسلسلات هنا حاليا.':'Aucune série ici pour le moment.'} <a className="underline" href="#/creer">{lang==='ar'?'اكتب أول مسلسل':'Écrire la première'}</a></p>
}

function Detail({s,charger,lang}) {
  const [likes,setLikes]=useState(s.likes)
  const [aime,setAime]=useState(!!lire('like'+s.id))
  const [msg,setMsg]=useState('')
  const like=async()=>{setAime(true);try{setLikes((await api(s.id+'/like/',{})).likes);ecrire('like'+s.id,'1')}catch{setAime(false);setMsg(lang==='ar'?'لم يتم تسجيل الإعجاب. حاول مرة أخرى.':"Le like n'a pas été enregistré. Réessaie.")}}
  const partager=async()=>{try{if(navigator.share)await navigator.share({title:s.title,url:location.href});else{await navigator.clipboard.writeText(location.href);setMsg(lang==='ar'?'تم نسخ الرابط !':'Lien copié !')}}catch{}}
  const signaler=async()=>{try{await api(s.id+'/signaler/',{});setMsg(lang==='ar'?'تم إرسال البلاغ إلى المديرة.':"Signalement envoyé à l'administratrice.")}catch{setMsg(lang==='ar'?'لم يتم إرسال البلاغ. حاول مرة أخرى.':'Signalement non envoyé. Réessaie.')}}
  return <article className="mx-auto max-w-2xl">
    <a href="#/series" className="underline">{lang==='ar'?'العودة إلى المسلسلات':'Retour aux séries'}</a>
    <h1 className="my-4 text-5xl break-words">{s.title}</h1>
    <p className="text-or">{lang==='ar'?(genreAr[s.genre]||s.genre):s.genre} | {s.location}</p>
    <dl className="my-6 grid gap-3 rounded-lg bg-velours p-5 sm:grid-cols-2">{ROLES.slice(1).map(([k,l])=> <div key={k}><dt className="text-sm text-or">{lang==='ar'?roleAr[k]:l}</dt><dd>{s[k]}</dd></div>)}</dl>
    <p className="whitespace-pre-wrap break-words text-lg leading-8">{s.story}</p>
    <p className="my-6">{lang==='ar'?'كتبه':'Écrit par'} {s.creator_name}{lang==='ar'?'، في ':', le '}{date(s.created_at,lang)}. {lang==='ar'?'قصة خيالية.':'Histoire fictive.'}</p>
    <div className="flex flex-wrap gap-3"><button className="btn" disabled={aime} onClick={like}>❤️ {likes}</button><button className="btn2" onClick={partager}>{lang==='ar'?'مشاركة':'Partager'}</button><button className="btn2" onClick={signaler}>{lang==='ar'?'بلاغ':'Signaler'}</button></div>
    <p role="status" className="mt-3">{msg}</p><Extras s={s} onChange={charger}/>
  </article>
}

function AppContent() {
  const {lang,setLang}=useI18n()
  const [route,setRoute]=useState(location.hash)
  const [series,setSeries]=useState(null)
  const [erreur,setErreur]=useState('')
  const [q,setQ]=useState('')
  const [genre,setGenre]=useState('')
  const charger=async()=>{try{setSeries(await api(''));setErreur('')}catch{setErreur(lang==='ar'?'تعذر تحميل المسلسلات. تحقق من تشغيل Django.':'Impossible de charger les séries. Vérifie que Django est lancé.')}}
  useEffect(()=>{const f=()=>{setRoute(location.hash);scrollTo(0,0);charger()};charger();addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
  const attente=<p>{erreur?(lang==='ar'?'تعذر تحميل المسلسلات. تحقق من تشغيل Django.':'Impossible de charger les séries. Vérifie que Django est lancé.'):(lang==='ar'?'جار التحميل…':'Chargement…')}</p>
  let page
  if(route==='#/creer')page=<Creer/>
  else if(route==='#/games')page=<Games/>
  else if(route.startsWith('#/suite/')){const s=series?.find(x=>x.id===route.slice(8));page=s?<> {lireCle(s.id)&&<div className="mx-auto max-w-2xl"><p className="mb-2">{lang==='ar'?'راجع تصويتات قرّاءك قبل الكتابة:':"Relis les votes de tes lectrices avant d'écrire :"}</p><Extras s={s} onChange={charger}/></div>}<Creer key={route} parent={s}/></>:attente}
  else if(route==='#/series'){const t=q.toLowerCase();page=!series?attente:<><h1 className="mb-5 text-4xl">{lang==='ar'?'جميع المسلسلات 🍿':'Toutes les séries 🍿'}</h1><div className="mb-6 grid gap-3 sm:grid-cols-2"><input className="champ" placeholder={lang==='ar'?'البحث عن عنوان أو شخصية':'Chercher un titre ou un personnage'} value={q} onChange={e=>setQ(e.target.value)}/><select className="champ" aria-label={lang==='ar'?'النوع':'Genre'} value={genre} onChange={e=>setGenre(e.target.value)}><option value="">{lang==='ar'?'جميع الأنواع':'Tous les genres'}</option>{GENRES.map(g=> <option key={g} value={g}>{lang==='ar'?genreAr[g]:g}</option>)}</select></div><Grille lang={lang} liste={series.filter(s=>(!genre||s.genre===genre)&&['title',...ROLES.slice(1).map(r=>r[0])].some(k=>s[k].toLowerCase().includes(t)))}/></>}
  else if(route.startsWith('#/serie/')){const s=series?.find(x=>x.id===route.slice(8));page=!series?attente:s?<Detail key={s.id} s={s} charger={charger} lang={lang}/>:<p>{lang==='ar'?'المسلسل غير موجود أو ما زال قيد التحميل.':'Série introuvable ou encore en chargement.'} <a href="#/series" className="underline">{lang==='ar'?'العودة إلى المسلسلات':'Retour aux séries'}</a></p>}
  else page=<><section className="mb-12 border-y-4 border-double border-or py-14 text-center"><h1 className="text-5xl sm:text-7xl">PROMO SERIES</h1><p className="my-4 text-xl text-or">{lang==='ar'?'في مجموعتنا، لكل شخص قصة ليحكيها...':'Dans notre promo, chacun a une histoire à raconter...'}</p><p className="mx-auto mb-7 max-w-lg">{lang==='ar'?'اختر طاقمك من المجموعة، اكتب مسلسلك وانشره. هيا، دورك !':'Choisis ton casting dans la promo, écris ta série et publie-la. يلا، à toi de jouer !'}</p><div className="flex flex-wrap justify-center gap-3"><a className="btn" href="#/creer">{lang==='ar'?'إنشاء مسلسلي 🎬':'Créer ma série 🎬'}</a><a className="btn2" href="#/games">{lang==='ar'?'الألعاب':'Jeux'}</a><a className="btn2" href="#/series">{lang==='ar'?'اكتشف المسلسلات 🍿':'Découvrir les séries 🍿'}</a></div></section><h2 className="mb-5 text-3xl">{lang==='ar'?'أحدث الحلقات المنشورة':'Derniers épisodes publiés'}</h2>{series?<Grille liste={series.slice(0,3)} lang={lang}/>:attente}</>
  return <div dir={lang==='ar'?'rtl':'ltr'} className="mx-auto max-w-5xl p-4">
    <nav className="mb-6 flex flex-wrap gap-5"><a href="#/" className={(lang==='ar'?'ml-auto':'mr-auto')+' font-titre text-xl text-or'}>PROMO SERIES</a><a href="#/series">{lang==='ar'?'المسلسلات':'Les séries'}</a><a href="#/creer">{lang==='ar'?'إنشاء':'Créer'}</a><a href="#/games">{lang==='ar'?'الألعاب':'Jeux'}</a><div className="flex gap-2"><button className={lang==='fr'?'underline':''} onClick={()=>setLang('fr')}>Français</button><button className={lang==='ar'?'underline':''} onClick={()=>setLang('ar')}>العربية</button></div></nav>{page}
  </div>
}
export default function App(){return <I18nProvider><AppContent/></I18nProvider>}
