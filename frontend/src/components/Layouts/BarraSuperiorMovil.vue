<template>
	<!-- La barra superior del móvil, con el único <h1> de la pantalla. El título
	     sale de la ruta (useTituloMovil) y las pantallas no lo repiten: su
	     cabecera se queda con el subtítulo y las acciones. Solo va en las
	     pantallas de PANTALLAS_CON_BARRA; en las demás no se pinta nada.

	     A la izquierda, la flecha si se llegó desde otra pantalla o su foto si
	     no, que lleva a «Yo»; a la derecha, sus avisos. Sin sesión no hay ninguno de los dos: el
	     título va a la izquierda y a la derecha, «Iniciar sesión». -->
	<header
		v-if="titulo"
		class="relative z-30 grid h-[var(--topbar-h)] shrink-0 items-center gap-2 border-b border-outline-gray-1 bg-surface-base px-3.5"
		:class="
			session.isLoggedIn
				? 'grid-cols-[2.75rem_minmax(0,1fr)_2.75rem]'
				: 'grid-cols-[minmax(0,1fr)_auto]'
		"
	>
		<router-link
			v-if="session.isLoggedIn && volverA"
			:to="{ name: volverA }"
			class="taar-barra-boton text-ink-gray-8"
			:aria-label="__('Back')"
		>
			<ArrowLeft class="size-5" :stroke-width="1.75" />
		</router-link>
		<router-link
			v-else-if="userResource.data"
			:to="{ name: 'Yo' }"
			class="taar-barra-boton"
			:aria-label="__('Me')"
		>
			<Avatar
				size="xl"
				:label="userResource.data.full_name"
				:image="userResource.data.user_image"
			/>
		</router-link>
		<span v-else-if="session.isLoggedIn" />

		<h1
			class="truncate text-heading font-semibold text-ink-gray-9"
			:class="session.isLoggedIn ? 'text-center' : 'ps-1.5 text-start'"
		>
			{{ titulo }}
		</h1>

		<!-- `data-notifications-trigger`: sin él, el clic que abre el panel cuenta
		     como clic fuera del panel y lo vuelve a cerrar en el acto. -->
		<button
			v-if="userResource.data"
			type="button"
			class="taar-barra-boton justify-self-end text-ink-gray-7"
			data-notifications-trigger
			aria-haspopup="dialog"
			:aria-expanded="panelVisible"
			:aria-label="etiquetaAvisos"
			@click="toggleNotifications"
		>
			<Bell class="size-5" :stroke-width="1.75" />
			<span v-if="noLeidas" class="taar-contador absolute end-1.5 top-1.5">
				{{ contador }}
			</span>
		</button>
		<BotonIniciarSesion v-else-if="!session.isLoggedIn" />
	</header>
</template>

<script setup>
import { computed } from 'vue'
import { Avatar } from 'frappe-ui'
import { ArrowLeft, Bell } from 'lucide-vue-next'
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/user'
import { panelVisible, toggleNotifications } from '@/stores/notifications'
import { useAvisosSinLeer } from '@/utils/avisosSinLeer'
import { useTituloMovil } from '@/utils/navegacionMovil'
import BotonIniciarSesion from '@/components/Layouts/BotonIniciarSesion.vue'

const { titulo, volverA } = useTituloMovil()
// El store entero para `isLoggedIn`: desestructurado se queda congelado.
const session = sessionStore()
const { userResource } = usersStore()

const { noLeidas, contador } = useAvisosSinLeer()
const etiquetaAvisos = computed(() =>
	noLeidas.value
		? __('Notifications ({0} unread)').format(noLeidas.value)
		: __('Notifications')
)
</script>

<style>
/* 44px de lado: el mínimo del dedo, aunque el avatar mida 32 y la campana 20. */
.taar-barra-boton {
	position: relative;
	display: grid;
	place-items: center;
	width: 2.75rem;
	height: 2.75rem;
	border-radius: 9999px;
	-webkit-tap-highlight-color: transparent;
}
.taar-barra-boton:active {
	background: var(--surface-gray-2);
}
.taar-barra-boton:focus-visible {
	outline: 2px solid var(--taar-primary);
	outline-offset: -2px;
}

/* El contador de avisos. El aro del color de fondo lo despega de la campana. */
.taar-contador {
	display: grid;
	place-items: center;
	height: 1rem;
	min-width: 1rem;
	padding-inline: 0.25rem;
	border-radius: 9999px;
	background: #605fd8;
	box-shadow: 0 0 0 2px var(--surface-base);
	color: #ffffff;
	font-size: 0.6875rem;
	line-height: 1;
	font-weight: 600;
	font-variant-numeric: tabular-nums;
}
</style>
