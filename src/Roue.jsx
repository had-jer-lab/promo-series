import {useState} from 'react'
import {ROLES,LIEUX,GENRES,noms} from './data'

const PHRASES = ["Soudain, le téléphone sonna...","Personne ne devait ouvrir cette porte.","Je crois qu'il faut que tu voies ça.","Et là, toutes les lumières s'éteignirent.","La lettre portait mon prénom."]
const hasard = l => l[Math.floor(Math.random()*l.length)]

export default function Roue({onTirage}) {
  const [phrase,setPhrase] = useState('')
  const tourner = () => {
    const pris = [], t = {}
    for (const [k,,g] of ROLES.slice(1)) pris.push(t[k] = hasard(noms(g).filter(n => !pris.includes(n))))
    t.lieu = hasard(LIEUX.filter(l => l !== 'Autre'))
    t.genre = hasard([...GENRES,'Horreur 👻','Comédie 😂'])
    t.sentence = hasard(PHRASES)
    setPhrase(t.sentence); onTirage(t)
  }
  return <div className="rounded-lg bg-velours p-4">
    <button type="button" className="btn" onClick={tourner}>Tourner la roue 🎲</button>
    <p role="status" className="mt-2 text-sm">{phrase ? `Casting, lieu et genre tirés au sort. Phrase obligatoire : « ${phrase} »` : "Facultatif : laisse le hasard choisir ton défi."}</p>
    {phrase && <button type="button" className="underline text-sm cursor-pointer" onClick={() => { setPhrase(''); onTirage({sentence:''}) }}>Retirer la phrase obligatoire</button>}
  </div>
}
