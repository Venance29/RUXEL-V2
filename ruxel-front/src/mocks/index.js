const wait = (ms = 500) => new Promise((r) => setTimeout(r, ms))
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const verdictOf = (s) => (s >= 65 ? 'go' : s >= 40 ? 'pivot' : 'stop')

const PROFIL = {
  domaine: 'produit_physique', nom: 'Produit physique',
  parametres: [
    { id: 'prix', nom: 'Prix de vente', unite: 'F', role: 'prix', min: 50000, max: 400000, defaut: 150000, champ: 'curseur' },
    { id: 'cout_unitaire', nom: 'Coût unitaire (capteur + boîtier)', unite: 'F', role: 'cout_unitaire', min: 20000, max: 150000, defaut: 70000, champ: 'curseur' },
    { id: 'quantite', nom: 'Nombre de poubelles', unite: '', role: 'taille_marche', min: 10, max: 500, defaut: 100, champ: 'curseur' },
    { id: 'marketing', nom: 'Budget marketing', unite: 'F', role: 'marketing', min: 0, max: 1000000, defaut: 200000, champ: 'curseur' },
    { id: 'concurrence', nom: 'Concurrence', unite: '/100', role: 'concurrence', min: 0, max: 100, defaut: 50, champ: 'curseur' },
    { id: 'lieu', nom: 'Lieu', unite: '', role: 'qualite', champ: 'liste', options: ['Marché', 'Campus', 'Ville'], defaut: 'Campus' }
  ],
  clients_types: [
    { id: 'mairie', nom: 'Mairie', sensibilite_prix: 60, exigence: 70, usage_semaine: 7 },
    { id: 'collecte', nom: 'Entreprise de collecte', sensibilite_prix: 50, exigence: 60, usage_semaine: 6 },
    { id: 'universite', nom: 'Université', sensibilite_prix: 70, exigence: 40, usage_semaine: 5 }
  ]
}
const WEIGHT = { prix: -1, cout_unitaire: -0.5, concurrence: -0.8, marketing: 0.6, taille_marche: 0.4 }
let VARIANTES = [
  { id: 'A', nom: 'Standard', cout_conception: 300000, confiance: 'moyenne', composants: ['Plastique recyclé', 'Capteur ultrason'] },
  { id: 'B', nom: 'Connectée', cout_conception: 600000, confiance: 'basse', composants: ['Plastique recyclé', 'Capteur ultrason', 'Module GSM'] },
  { id: 'C', nom: 'Économique', cout_conception: 150000, confiance: 'haute', composants: ['Métal', 'Capteur simple'] }
]
let lastScore = 63, lastParams = {}, sims = {}

const scoreOf = (params, client) => {
  let s = 58
  for (const p of PROFIL.parametres) {
    const w = WEIGHT[p.role]; if (!w || p.champ !== 'curseur') continue
    const t = ((Number(params[p.id] ?? p.defaut) - p.min) / (p.max - p.min)) - 0.5
    s += w * t * 40
  }
  const c = PROFIL.clients_types.find((x) => x.id === client?.id)
  if (c) s -= (c.sensibilite_prix - 60) * 0.15
  return Math.round(clamp(s, 5, 95))
}

export const mock = {
  profiles: async () => { await wait(200); return { profils: [
    { domaine: 'produit_physique', nom: 'Produit physique' },
    { domaine: 'application', nom: 'Application' },
    { domaine: 'general', nom: 'Général' }] } },
  profile: async () => { await wait(300); return PROFIL },
  analyze: async (b) => {
    await wait(900)
    if (!b.description || b.description.length < 20) throw { code: 'DESCRIPTION_TROP_COURTE', message: 'Décrivez votre idée en 20 caractères au moins.' }
    const app = /app|livraison|plateforme|mobile/i.test(b.description)
    return { projet_id: 'p_01', domaine: app ? 'application' : 'produit_physique', confiance_domaine: 'moyenne',
      categorie: app ? 'Application mobile' : 'Objet connecté', cible_probable: ['Mairies', 'Universités'], contexte: b.pays }
  },
  originality: async () => { await wait(800); return { score_nouveaute: 72,
    similaires: [{ nom: 'Poubelles solaires Cotonou', similarite: 64, note: 'Pas de capteur de remplissage' },
      { nom: 'Bacs connectés (Europe)', similarite: 48, note: 'Prix très élevé' }],
    conseil: 'Protégez votre idée auprès de l’OAPI avant de publier.' } },
  variants: async () => { await wait(800); return { variantes: VARIANTES } },
  patchVariant: async (id, b) => { await wait(300); VARIANTES = VARIANTES.map((v) => (v.id === id ? { ...v, ...b } : v)); return VARIANTES.find((v) => v.id === id) },
  preview: async (b) => { await wait(150); lastScore = scoreOf(b.parametres, b.client_type); lastParams = b.parametres
    return { score: lastScore, verdict: verdictOf(lastScore), benefice: (lastScore - 40) * 25000 } },
  simulate: async () => { await wait(300); const id = 's_' + Date.now(); sims[id] = Date.now(); return { simulation_id: id } },
  simulation: async (id) => {
    await wait(100)
    const p = clamp(Math.round(((Date.now() - (sims[id] || Date.now())) / 6000) * 100), 0, 100)
    const E = ['Clients types créés', 'Demande calculée', 'Ventes simulées', 'Coûts et point mort', 'Usage et usure', 'Score et verdict']
    return { statut: p >= 100 ? 'termine' : 'en_cours', progression: p, clients_simules: Math.round(p * 18), achats: Math.round(p * 4.6),
      etapes: E.map((nom, i) => ({ nom, fait: p >= ((i + 1) / E.length) * 100 })) }
  },
  resultat: async () => {
    await wait(300); const s = lastScore, v = verdictOf(s)
    return { score: s, verdict: v,
      raisons: v === 'go' ? ['Demande solide à ce prix', 'Coûts sous le budget'] : v === 'pivot' ? ['Concurrence forte sur le prix', 'Point mort tardif'] : ['Coûts supérieurs aux revenus', 'Demande trop faible'],
      ventes: Math.round(s * 2.6), chiffre_affaires: Math.round(s * 38000), cout_total: 1850000, point_mort_mois: v === 'stop' ? null : 5, roi: +((s - 40) / 100).toFixed(2),
      par_client_type: PROFIL.clients_types.map((c, i) => ({ id: c.id, nom: c.nom, score: clamp(s + (i - 1) * 8, 0, 100) })),
      risques: ['Concurrence forte', 'Coûts estimés à confirmer', 'Maintenance des capteurs'],
      hypotheses: [{ nom: 'Prix', valeur: `${(lastParams.prix ?? 150000).toLocaleString('fr-FR')} F`, confiance: 'haute' }, { nom: 'Coût unitaire', valeur: `${(lastParams.cout_unitaire ?? 70000).toLocaleString('fr-FR')} F`, confiance: 'moyenne' }, { nom: 'Taux de panne', valeur: '4 %', confiance: 'basse' }],
      pistes: [{ changement: 'Prix −20 %', score: clamp(s + 8, 0, 100) }, { changement: 'Marketing +50 %', score: clamp(s + 4, 0, 100) }],
      scene: { marche: { proba_achat: +(s / 180).toFixed(2), clients: 30, concurrents: 2, mois: 6 },
        prototype: { forme: 'cylindre', composant: 'Plastique recyclé', couleur: '#D93A2E' },
        utilisation: { semaines: 26, usage_semaine: 4, usure_finale: 0.69, satisfaction: clamp(s + 2, 0, 100) } } }
  }
}
