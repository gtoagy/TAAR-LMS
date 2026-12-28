<template>
	<!-- «¿Cómo te va?», en una tarjeta que flota y no detiene nada. Sale en las
	     pantallas de paso, nunca mientras alguien pinta. -->
	<Transition name="taar-opinion">
		<section
			v-if="visible"
			class="taar-pide-opinion fixed inset-x-3 z-30 rounded-[1.375rem] border border-[var(--taar-linea)] bg-[var(--taar-tarjeta)] p-5 text-ink-gray-9 shadow-[0_14px_34px_rgb(3_18_12/0.26)]"
			:aria-label="__('How is TanArtistic going for you?')"
		>
			<h2 class="taar-titulo mb-3.5 me-10 text-[1.4375rem]">
				{{ __('How is TanArtistic going for you?') }}
			</h2>
			<button
				type="button"
				class="taar-foco absolute end-2 top-2 grid size-11 place-items-center rounded-full"
				:aria-label="__('Close')"
				@click="cerrar"
			>
				<X class="size-5" :stroke-width="1.8" aria-hidden="true" />
			</button>
			<FormularioOpinion
				origen="Tarjeta"
				@elegida="contesto = true"
				@listo="cerrada = true"
			/>
		</section>
	</Transition>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { call } from 'frappe-ui'
import { X } from 'lucide-vue-next'
import FormularioOpinion from '@/components/Estudio/FormularioOpinion.vue'
import { sessionStore } from '@/stores/session'
import { avisoDeArriba } from '@/utils/avisosDeArriba'
import { miTurno } from '@/utils/opiniones'

const props = defineProps({
	/** Hay algo más importante en pantalla (el asistente de bienvenida). */
	callada: { type: Boolean, default: false },
})

/** En «Yo» no: ahí está la fila «Cuéntanos qué mejorar», y la taparía. */
const PANTALLAS = ['Home', 'Courses', 'Proyecto', 'Logros']

const session = sessionStore()
const route = useRoute()
const cerrada = ref(false)
const contesto = ref(false)

const aqui = computed(
	() => session.isLoggedIn && !props.callada && PANTALLAS.includes(route.name),
)
watch(
	aqui,
	(si) => {
		if (si && !miTurno.fetched && !miTurno.loading) miTurno.fetch()
	},
	{ immediate: true },
)

const visible = avisoDeArriba(
	'opinion',
	computed(() => aqui.value && !cerrada.value && miTurno.data === true),
)

const cerrar = () => {
	cerrada.value = true
	if (!contesto.value) call('taar_lms.opiniones.ahora_no').catch(console.error)
}
</script>

<style>
.taar-pide-opinion {
	bottom: calc(var(--nav-safe, 0px) + 0.25rem);
}
@media (min-width: 640px) {
	.taar-pide-opinion {
		inset-inline: auto 1.75rem;
		bottom: 1.75rem;
		width: 22.5rem;
	}
}
.taar-opinion-enter-active,
.taar-opinion-leave-active {
	transition:
		transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1),
		opacity 0.2s ease;
}
.taar-opinion-enter-from,
.taar-opinion-leave-to {
	opacity: 0;
	transform: translateY(1.5rem);
}
@media (prefers-reduced-motion: reduce) {
	.taar-opinion-enter-active,
	.taar-opinion-leave-active {
		transition: none;
	}
}
</style>
