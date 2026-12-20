// Textes de la landing page : PROVISOIRES (données d'exemple) en attendant le contenu définitif.
// Tout le texte modifiable est ici, les composants ne font que l'afficher.

export const CONTACT = { email: 'contact@exemple.com', phone: '+241 00 00 00 00', city: 'Libreville, Gabon' }

export const HERO = {
  titleStart: 'Facturez',
  titleAccent: 'proprement',
  titleEnd: ', suivez chaque facture sans effort.',
  text: 'De la boutique de quartier à la PME : créez vos factures en FCFA, exportez-les en PDF et voyez d’un coup d’œil celles qui restent à régler.',
}

/** Données d'exemple affichées sur l'ordinateur et le téléphone de la bannière */
export const PREVIEW_INVOICES = [
  { client: 'Nadège Obiang', date: '12/12/2026', status: 'PAID' },
  { client: 'Hôtel du Lac', date: '11/12/2026', status: 'DRAFT' },
  { client: 'Jean-Marc Ndong', date: '10/12/2026', status: 'PAID' },
  { client: 'Pharmacie Centrale', date: '09/12/2026', status: 'CANCELLED' },
] as const
export const PREVIEW_KPIS = { firstName: 'Aïcha', paidThisMonth: 1284500, drafts: 7, invoices: 48, revenue: [35, 48, 40, 55, 52, 63, 58, 70, 66, 80, 74, 95] }

export const TESTIMONIALS = [
  { quote: 'Je faisais mes factures sur un cahier. Maintenant tout est propre et je retrouve chaque facture en un instant.', name: 'Aïcha Essono', role: 'Boutique de mode, Libreville', stars: 5 },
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
