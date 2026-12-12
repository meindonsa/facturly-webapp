import '@/assets/main.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from '@/core/router'
import { setHttpHandlers } from '@/core/http/client'
import { useAuthStore } from '@/core/stores/auth'
import { usePlatformStore } from '@/core/stores/platform'
import { useOrganizationStore } from '@/core/stores/organization'

const app = createApp(App)
app.use(createPinia())
app.use(router)

setHttpHandlers({
  onMaintenance: () => usePlatformStore().enterMaintenance(),
  onSessionEnded: (reason) => {
    useAuthStore().endSession(reason)
    useOrganizationStore().reset()
    void router.push({ name: 'login' })
  },
})

app.mount('#app')
