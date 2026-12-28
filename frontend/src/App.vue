<template>
	<FrappeUIProvider>
		<Layout class="isolate text-p-base">
			<!-- Arriba del contenido y dentro del layout que toque: los tres
			     layouts pintan aquí su <slot />, así que la invitación acompaña a
			     la alumna por toda la escuela sin tocar ninguno de ellos. -->
			<BarraResena />
			<InvitacionInstalar
				v-if="!settings.data?.disable_pwa"
				:con-banner="isMobile"
			/>
			<router-view />
		</Layout>
		<!-- Lo que evita el difuminado de iOS en la app instalada (index.css). -->
		<div class="taar-borde-ios" aria-hidden="true" />
		<!-- El asistente de bienvenida vive aquí arriba y no dentro del catálogo,
		     que es donde estaba. Colgado del catálogo solo aparecía si la
		     dirección traía la marca del pago recién hecho, así que las alumnas
		     de siempre —que entran por el inicio de sesión— no lo veían nunca. -->
		<BienvenidaPago
			v-if="mostrarAsistente"
			v-model="mostrarAsistente"
			:session-id="sessionIdPago"
		/>
		<PideOpinion v-if="!vista && !noSidebar" :callada="mostrarAsistente" />
		<PastillaVista v-if="vista" />
		<HojaVista v-else-if="userResource.data?.is_system_manager" />
		<Dialogs />
	</FrappeUIProvider>
</template>
<script setup>
import { FrappeUIProvider } from 'frappe-ui'
import { Dialogs } from '@/utils/dialogs'
import { computed, defineAsyncComponent, ref, watch, watchEffect } from 'vue'
import { useScreenSize } from './utils/composables'
import { useSettings } from '@/stores/settings'
import { useRoute } from 'vue-router'
import DesktopLayout from './components/Layouts/DesktopLayout.vue'
import MobileLayout from './components/Layouts/MobileLayout.vue'
import NoSidebarLayout from './components/Layouts/NoSidebarLayout.vue'
import InvitacionInstalar from '@/components/InvitacionInstalar.vue'
import BarraResena from '@/components/BarraResena.vue'
import { usersStore } from '@/stores/user'
import { esDelEquipo } from '@/utils/estudio'
import { vista } from '@/utils/vistaEstudiante'
import { sessionStore } from '@/stores/session'
import {
	recogerPagoPendiente,
	olvidarPagoPendiente,
} from '@/utils/pagoPendiente'

// Solo se ve una vez en la vida de cada cuenta: no viaja con el resto.
const BienvenidaPago = defineAsyncComponent(
	() => import('@/components/BienvenidaPago.vue'),
)

const HojaVista = defineAsyncComponent(
	() => import('@/components/Estudio/HojaVista.vue'),
)
const PideOpinion = defineAsyncComponent(
	() => import('@/components/Estudio/PideOpinion.vue'),
)
const PastillaVista = defineAsyncComponent(
	() => import('@/components/Estudio/PastillaVista.vue'),
)

const { isMobile } = useScreenSize()
const route = useRoute()
const { settings } = useSettings()

/* ── El asistente de bienvenida ──────────────────────────────────────────────
   Se abre por dos caminos que no se pisan: acaba de pagar (traemos el
   identificador de la sesión de Stripe) o ya está dentro y todavía no ha pasado
   por él. El segundo es el que alcanza a las alumnas que venían de antes. */
const sessionIdPago = ref(recogerPagoPendiente())
const mostrarAsistente = ref(false)

const { userResource } = usersStore()

// Con la cara del estudio, también los botones y ventanas que siguen siendo de
// frappe-ui. El equipo se queda con los compactos (styles/estudio.css).
watchEffect(() => {
	document.documentElement.toggleAttribute(
		'data-alumno',
		!esDelEquipo(userResource.data),
	)
})
// El store entero y no `const { isLoggedIn } = ...`: al desestructurarlo, pinia
// entrega el valor ya desenvuelto y no el computed, así que la variable se queda
// congelada en lo que valiera al cargar la página. Leyéndolo como propiedad
// dentro del computed sí sigue vivo.
const session = sessionStore()

const leFalta = computed(() => {
	if (!session.isLoggedIn) return false
	// Dentro de un iframe (la tarea de una lección) no: ya se abre en la página
	// de afuera, y adentro tapaba el recuadro para subir la foto.
	if (window.self !== window.top) return false
	return !!userResource?.data?.taar_onboarding_pendiente
})

watch(
	[sessionIdPago, leFalta],
	([pago, falta]) => {
		if (pago || falta) mostrarAsistente.value = true
	},
	{ immediate: true },
)

watch(mostrarAsistente, (abierto) => {
	// Al cerrarse se olvida el pago guardado: si volviera a abrirse con el mismo
	// identificador, quien ya puso su contraseña vería la pantalla de nuevo.
	if (!abierto && sessionIdPago.value) {
		olvidarPagoPendiente()
		sessionIdPago.value = null
	}
})

// Se lee de la ruta y no de un beforeEach: la aplicación se monta después de
// cargar las traducciones, y para entonces la primera navegación ya pasó sin
// avisar. Así, la tarea y el cuestionario que viven dentro de una lección
// (?fromLesson=1) salían con la barra lateral metida en el recuadro.
const noSidebar = computed(
	() => !!route.query.fromLesson || route.path === '/persona',
)

const Layout = computed(() => {
	if (noSidebar.value) {
		return NoSidebarLayout
	}
	if (isMobile.value) {
		return MobileLayout
	}
	return DesktopLayout
})
</script>
