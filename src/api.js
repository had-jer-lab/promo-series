export async function api(chemin, corps) {
  const r = await fetch('/api/series/' + chemin, corps && {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(corps)})
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(data.erreur || 'Le serveur ne répond pas. Réessaie.')
  return data
}
