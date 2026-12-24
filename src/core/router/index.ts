import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/core/stores/auth'
import { usePlatformStore } from '@/core/stores/platform'
import { applySeo } from '@/core/seo'

declare module 'vue-router' {
  interface RouteMeta {
    /** Partie app (sous /app ou liens reçus par e-mail) : soumise au mode maintenance */
    app?: boolean
    requiresAuth?: boolean
    guest?: boolean
    ownerOnly?: boolean
    title?: string
    /** Description pour les moteurs de recherche (pages publiques) */
    description?: string
    /** Écran plein sur mobile (sans barre du haut ni navigation du bas) */
    mobileFullscreen?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Landing page : reste accessible pendant une maintenance
    { path: '/', name: 'landing', component: () => import('@/features/landing/views/LandingView.vue') },
    { path: '/conditions', name: 'terms', component: () => import('@/features/landing/views/TermsView.vue'), meta: { title: 'Conditions d’utilisation', description: 'Conditions d’utilisation de Facturly, le logiciel de facturation en ligne en FCFA.' } },
    { path: '/confidentialite', name: 'privacy', component: () => import('@/features/landing/views/PrivacyView.vue'), meta: { title: 'Confidentialité', description: 'Comment Facturly collecte, utilise et protège vos données personnelles.' } },

    // Écrans publics de l'app
    {
      path: '/app',
      component: () => import('@/layouts/AuthLayout.vue'),
      meta: { app: true, guest: true },
      children: [
        { path: 'login', name: 'login', component: () => import('@/features/auth/views/LoginView.vue'), meta: { title: 'Connexion' } },
        { path: 'register', name: 'register', component: () => import('@/features/auth/views/RegisterView.vue'), meta: { title: 'Créer un compte' } },
        { path: 'forgot-password', name: 'forgot-password', component: () => import('@/features/auth/views/ForgotPasswordView.vue'), meta: { title: 'Mot de passe oublié' } },
      ],
    },

    // Lien envoyé par l'API (réinitialisation, invitation, premier mot de passe) : <FRONTEND_URL>/reset-password?token=…
    {
      path: '/reset-password',
      component: () => import('@/layouts/AuthLayout.vue'),
      meta: { app: true },
      children: [{ path: '', name: 'reset-password', component: () => import('@/features/auth/views/ResetPasswordView.vue'), meta: { title: 'Nouveau mot de passe' } }],
    },

    // Lien envoyé par l'API après une inscription : <FRONTEND_URL>/confirm-email?token=…
    {
      path: '/confirm-email',
      component: () => import('@/layouts/AuthLayout.vue'),
      meta: { app: true },
      children: [{ path: '', name: 'confirm-email', component: () => import('@/features/auth/views/ConfirmEmailView.vue'), meta: { title: 'Confirmer mon adresse' } }],
    },

    // Partie connectée
    {
      path: '/app',
      component: () => import('@/layouts/AppLayout.vue'),
      meta: { app: true, requiresAuth: true },
      children: [
        { path: '', redirect: { name: 'home' } },
        { path: 'home', name: 'home', component: () => import('@/features/home/views/HomeView.vue'), meta: { title: 'Accueil' } },
        {
          path: 'invoices',
          component: () => import('@/features/invoices/views/InvoicesView.vue'),
          meta: { title: 'Factures' },
          children: [
            { path: '', name: 'invoices', component: () => import('@/features/invoices/views/InvoiceEmptyPane.vue') },
            { path: 'new', name: 'invoice-new', component: () => import('@/features/invoices/views/InvoiceFormPane.vue'), meta: { title: 'Nouvelle facture', mobileFullscreen: true } },
            { path: ':id', name: 'invoice', component: () => import('@/features/invoices/views/InvoiceDetailPane.vue'), props: true, meta: { mobileFullscreen: true } },
            { path: ':id/edit', name: 'invoice-edit', component: () => import('@/features/invoices/views/InvoiceFormPane.vue'), props: true, meta: { title: 'Modifier la facture', mobileFullscreen: true } },
          ],
        },
        { path: 'organization', name: 'organization', component: () => import('@/features/organization/views/OrganizationView.vue'), meta: { title: 'Organisation' } },
        { path: 'team', name: 'team', component: () => import('@/features/team/views/TeamView.vue'), meta: { title: 'Équipe', ownerOnly: true } },
        { path: 'profile', name: 'profile', component: () => import('@/features/profile/views/ProfileView.vue'), meta: { title: 'Profil' } },
      ],
    },

    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: (to) => (to.hash ? { el: to.hash, behavior: 'smooth' } : { top: 0 }),
})

router.beforeEach(async (to) => {
  const platform = usePlatformStore()
  if (to.meta.app && !platform.checked) await platform.check()

  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'login', query: to.fullPath !== '/app' ? { redirect: to.fullPath } : {} }
  }
  if (to.meta.guest && auth.isLoggedIn) return { name: 'home' }
  if (to.meta.ownerOnly && !auth.isOwner) return { name: 'home' }
})

router.afterEach((to) => {
  // Seules les pages publiques (landing, pages légales) sont référencées ; l'app est en noindex
  applySeo({ title: to.meta.title, description: to.meta.description, path: to.path, indexable: !to.meta.app })
})

export default router
