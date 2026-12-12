import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { Invoice, InvoiceStatus } from '@/shared/types/invoice'
import { toApiError } from '@/core/http/errors'
import { invoicesApi } from './api'

const PAGE_SIZE = 20

// Liste des factures (colonne du milieu) : filtres, recherche et pagination côté API
export const useInvoicesStore = defineStore('invoices', () => {
  const items = ref<Invoice[]>([])
  const page = ref(1)
  const totalPages = ref(1)
  const total = ref(0)
  const status = ref<InvoiceStatus | null>(null)
  const search = ref('')
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref<string | null>(null)
  /** Vrai quand l'organisation n'a encore aucune facture (sans filtre ni recherche) */
  const isEmpty = ref(false)

  let requestId = 0

  async function fetch(): Promise<void> {
    const id = ++requestId
    loading.value = true
    error.value = null
    try {
      const res = await invoicesApi.list({
        page: page.value,
        limit: PAGE_SIZE,
        ...(status.value && { status: status.value }),
        ...(search.value && { search: search.value }),
      })
      if (id !== requestId) return // une requête plus récente est partie entre-temps
      items.value = res.data
      total.value = res.pagination.total
      totalPages.value = Math.max(1, res.pagination.totalPages)
      isEmpty.value = res.pagination.total === 0 && !status.value && !search.value
      loaded.value = true
    } catch (e) {
      if (id === requestId) error.value = toApiError(e).message
    } finally {
      if (id === requestId) loading.value = false
    }
  }

  function goTo(p: number): void {
    if (p < 1 || p > totalPages.value || p === page.value) return
    page.value = p
    void fetch()
  }

  // Changer de filtre ou de recherche repart de la première page
  let debounce: ReturnType<typeof setTimeout> | undefined
  watch(status, () => {
    page.value = 1
    void fetch()
  })
  watch(search, () => {
    clearTimeout(debounce)
    debounce = setTimeout(() => {
      page.value = 1
      void fetch()
    }, 300)
  })

  /** Met à jour une facture dans la liste après une action (payée, annulée, modifiée) */
  function replace(invoice: Invoice): void {
    const i = items.value.findIndex((x) => x.id === invoice.id)
    if (i === -1) return
    // Le filtre actif peut ne plus correspondre : on recharge pour rester juste
    if (status.value && invoice.status !== status.value) void fetch()
    else items.value[i] = invoice
  }

  function reset(): void {
    items.value = []
    page.value = 1
    status.value = null
    search.value = ''
    loaded.value = false
  }

  return { items, page, totalPages, total, status, search, loading, loaded, error, isEmpty, fetch, goTo, replace, reset }
})
