import { computed, ref, type Ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Invoice } from '@/shared/types/invoice'
import { toApiError } from '@/core/http/errors'
import { invoicesApi } from '../api'
import { useInvoicesStore } from '../store'

export type InvoiceAction = 'pay' | 'cancel' | 'delete'

// Actions autorisées par l'API selon le statut :
// DRAFT → modifier, payer, annuler, supprimer · PAID → rien · CANCELLED → supprimer
export function useInvoiceActions(invoice: Ref<Invoice | null>) {
  const store = useInvoicesStore()
  const router = useRouter()
  const pending = ref<InvoiceAction | null>(null)
  const running = ref(false)
  const error = ref<string | null>(null)

  const can = computed(() => {
    const s = invoice.value?.status
    return { edit: s === 'DRAFT', pay: s === 'DRAFT', cancel: s === 'DRAFT', delete: s === 'DRAFT' || s === 'CANCELLED' }
  })

  function ask(action: InvoiceAction) {
    error.value = null
    pending.value = action
  }

  async function confirm() {
    const inv = invoice.value
    if (!inv || !pending.value) return
    running.value = true
    error.value = null
    try {
      if (pending.value === 'delete') {
        await invoicesApi.remove(inv.id)
        pending.value = null
        await store.fetch()
        await router.replace({ name: 'invoices' })
        return
      }
      const updated = pending.value === 'pay' ? await invoicesApi.markPaid(inv.id) : await invoicesApi.cancel(inv.id)
      invoice.value = updated
      store.replace(updated)
      pending.value = null
    } catch (e) {
      error.value = toApiError(e).message
      pending.value = null
    } finally {
      running.value = false
    }
  }

  return { can, pending, running, error, ask, confirm, dismiss: () => (pending.value = null) }
}
