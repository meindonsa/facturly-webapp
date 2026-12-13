// Textes de la landing page : PROVISOIRES (données d'exemple) en attendant le contenu définitif.
// Tout le texte modifiable est ici, les composants ne font que l'afficher.

export const CONTACT = { email: 'contact@exemple.com', phone: '+241 00 00 00 00', city: 'Libreville, Gabon' }

export const HERO = {
  badge: 'Nouveau : tableau de bord du chiffre d’affaires',
  titleStart: 'La facturation qui suit',
  titleAccent: 'le rythme',
  titleEnd: 'de votre commerce',
  text: 'Créez vos factures en FCFA, suivez qui a payé et pilotez votre activité. Sur ordinateur comme sur téléphone.',
}

/** Factures affichées dans l'aperçu de l'application */
export const PREVIEW_INVOICES = [
  { number: 'FAC-2026-0142', client: 'Nadège Obiang', date: '12/12/2026', amount: 105000, status: 'PAID' },
  { number: 'FAC-2026-0141', client: 'Hôtel du Lac', date: '11/12/2026', amount: 480000, status: 'DRAFT' },
  { number: 'FAC-2026-0140', client: 'Jean-Marc Ndong', date: '10/12/2026', amount: 32500, status: 'PAID' },
  { number: 'FAC-2026-0139', client: 'Pharmacie Centrale', date: '09/12/2026', amount: 214000, status: 'CANCELLED' },
  { number: 'FAC-2026-0138', client: 'Clarisse Mba', date: '08/12/2026', amount: 67000, status: 'PAID' },
] as const
export const PREVIEW_KPIS = { paidThisMonth: 1284500, drafts: 7, invoicesThisMonth: 48, revenue: [42, 55, 48, 62, 58, 70, 66, 78, 74, 88, 82, 96] }

export const TESTIMONIALS = [
  { quote: 'Je faisais mes factures sur un cahier. Maintenant tout est propre et mes clients paient plus vite.', name: 'Aïcha Essono', role: 'Boutique de mode, Libreville', stars: 5 },
  { quote: 'Mes deux vendeurs facturent depuis leur téléphone, je vois tout depuis mon ordinateur.', name: 'Paul Moussavou', role: 'Quincaillerie, Port-Gentil', stars: 5 },
  { quote: 'Simple et en FCFA, exactement ce qu’il nous fallait.', name: 'Ruth Nzé', role: 'Traiteur, Franceville', stars: 4 },
]

export const PLANS = [
  { name: 'Découverte', price: '0 FCFA', period: '/ mois', text: 'Pour tester Facturly', features: ['20 factures par mois', '1 utilisateur', 'Logo sur vos factures'], cta: 'Commencer', highlight: false },
  { name: 'Pro', price: '9 900 FCFA', period: '/ mois', text: 'Pour les commerces actifs', features: ['Factures illimitées', 'Jusqu’à 5 collaborateurs', 'Tableau de bord et chiffre d’affaires', 'Export PDF'], cta: 'Choisir Pro', highlight: true },
  { name: 'Entreprise', price: 'Sur devis', period: '', text: 'Pour les équipes nombreuses', features: ['Collaborateurs illimités', 'Accompagnement dédié', 'Double authentification'], cta: 'Nous contacter', highlight: false },
]

export const FAQ = [
  { q: 'Faut-il installer quelque chose ?', a: 'Non. Facturly fonctionne dans votre navigateur, sur ordinateur comme sur téléphone.' },
  { q: 'Puis-je ajouter mes employés ?', a: 'Oui. Le propriétaire du compte invite ses collaborateurs par e-mail. Chacun crée et suit les factures de l’organisation avec son propre accès.' },
  { q: 'Quand puis-je commencer à facturer ?', a: 'Après votre inscription, notre équipe vérifie et active votre organisation. Vous pouvez créer vos factures dès cette activation.' },
  { q: 'Mes données sont-elles en sécurité ?', a: 'Vos accès sont protégés par mot de passe et, si vous le souhaitez, par une double authentification par e-mail ou application. Vos factures ne sont jamais visibles par une autre organisation.' },
  { q: 'Comment payer mon abonnement ?', a: 'Le paiement dans l’application arrive bientôt. En attendant, contactez-nous pour vous abonner.' },
]
