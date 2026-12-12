<script setup lang="ts">
import { INVOICE_STATUS_LABEL, type InvoiceStatus } from '@/shared/types/invoice'

defineProps<{ status: InvoiceStatus }>()
const CLASSES: Record<InvoiceStatus, string> = {
  DRAFT: 'bg-neutral-100 text-neutral-600',
  PAID: 'bg-success-50 text-success-700',
  CANCELLED: 'bg-danger-50 text-danger-700',
}
</script>

<template>
  <span class="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap" :class="CLASSES[status]">
    {{ INVOICE_STATUS_LABEL[status] }}
  </span>
</template>
