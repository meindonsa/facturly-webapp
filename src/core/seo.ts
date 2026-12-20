// Balises SEO mises à jour à chaque navigation (titre, description, robots, canonical, Open Graph)
const DEFAULT_TITLE = 'Facturly · Logiciel de facturation simple en FCFA'
export const DEFAULT_DESCRIPTION =
  'Facturly est un logiciel de facturation en ligne pour les commerces et PME d’Afrique centrale : créez vos factures en FCFA, exportez-les en PDF et suivez celles qui restent à régler.'

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

export function applySeo(opts: { title?: string; description?: string; path: string; indexable: boolean }) {
  const title = opts.title ? `${opts.title} · Facturly` : DEFAULT_TITLE
  const description = opts.description ?? DEFAULT_DESCRIPTION
  const url = `${__SITE_URL__}${opts.path}`
  document.title = title
  setMeta('name', 'description', description)
  setMeta('name', 'robots', opts.indexable ? 'index, follow' : 'noindex, nofollow')
  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:url', url)
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)
  setCanonical(url)
}

/** Données structurées propres à une page (ex. FAQ) ; retourne la fonction qui les retire */
export function addJsonLd(id: string, data: object) {
  document.getElementById(id)?.remove()
  const el = document.createElement('script')
  el.type = 'application/ld+json'
  el.id = id
  el.textContent = JSON.stringify(data)
  document.head.appendChild(el)
  return () => el.remove()
}
