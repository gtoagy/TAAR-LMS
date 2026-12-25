import './index.css'
// Antes que nadie llame al servidor: en la vista de estudiante marca cada llamada.
import '@/utils/vistaEstudiante'
import { createApp, watch } from 'vue'
import router from './router'
import App from './App.vue'
import { createPinia } from 'pinia'
import dayjs from '@/utils/dayjs'
import { createDialog } from '@/utils/dialogs'
import translationPlugin, { traduccionesListas } from './translation'
import { usersStore } from './stores/user'
import { initSocket } from './socket'
import { FrappeUI, setConfig, frappeRequest, pageMetaPlugin } from 'frappe-ui'
import { telemetryPlugin } from 'frappe-ui/frappe'
import { arrancarAppInstalable } from '@/utils/appInstalable'
import { arrancarAvisosPush } from '@/utils/avisosPush'
import { applyTheme, theme } from '@/utils/theme'

// Antes de pintar nada: quien eligió oscuro no debe ver un destello de claro.
applyTheme(theme.value === 'dark' ? 'dark' : 'light')

let pinia = createPinia()
let app = createApp(App)
setConfig('resourceFetcher', frappeRequest)

app.use(FrappeUI)
app.use(pinia)
app.use(router)
app.use(translationPlugin)
app.use(pageMetaPlugin)
app.provide('$dayjs', dayjs)
app.provide('$socket', initSocket())
// Se monta con las traducciones ya puestas: lo que se pinta antes sale en
// inglés. Lo de abajo no espera, que `beforeinstallprompt` llega casi al cargar.
traduccionesListas().then(() => app.mount('#app'))
arrancarAppInstalable()
arrancarAvisosPush(router)

const { userResource, allUsers } = usersStore()
app.provide('$user', userResource)
app.provide('$allUsers', allUsers)

watch(userResource, () => {
	if (userResource.data) {
		app.use(telemetryPlugin, { app_name: 'lms' })
	}
})

app.config.globalProperties.$user = userResource
app.config.globalProperties.$dialog = createDialog
