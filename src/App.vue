<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePlatformStore } from '@/core/stores/platform'
import MaintenanceView from '@/features/system/MaintenanceView.vue'

const route = useRoute()
const platform = usePlatformStore()

// Seule la partie app est coupée : la landing reste visible (décision de Boris)
const showMaintenance = computed(() => platform.maintenance && !!route.meta.app)
</script>

<template>
  <MaintenanceView v-if="showMaintenance" />
  <RouterView v-else />
</template>
