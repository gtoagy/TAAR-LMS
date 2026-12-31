<template>
	<!-- Todas las lecciones de un proyecto en una tira que se desliza: manchas para lo
	     que se pinta y círculos para lo demás. Abre en la lección donde está. -->
	<div class="relative">
		<ol ref="tira" class="taar-tira flex snap-x gap-0.5 overflow-x-auto px-3">
			<li
				v-for="r in renglones"
				:key="r.numero"
				class="w-[4.25rem] shrink-0 snap-center"
			>
				<router-link
					:to="rutaDeLeccion(camino.curso, r.numero)"
					:aria-current="abierto === r.numero ? 'step' : undefined"
					class="taar-foco flex h-full flex-col items-center gap-1.5 rounded-xl px-0.5 py-2 text-center text-[0.75rem] leading-[1.15] tracking-[-0.02em] text-ink-gray-9"
					:class="
						abierto === r.numero
							? 'bg-[var(--taar-suave)] font-bold'
							: 'font-medium'
					"
				>
					<Mancha
						v-if="r.orden !== undefined"
						:orden="r.orden"
						:estado="
							r.hecho ? 'hecho' : r.orden === actual ? 'actual' : 'pendiente'
						"
						:lado="36"
						mini
					/>
					<CirculoLeccion v-else :icono="r.icono" :hecho="r.hecho" :lado="36" />
					<span class="line-clamp-2 max-w-full break-words">{{
						r.nombre
					}}</span>
					<span v-if="r.opcional" class="sr-only">{{ __('Optional') }}</span>
					<span v-if="r.hecho" class="sr-only">{{ __('Done') }}</span>
				</router-link>
			</li>
		</ol>
		<!-- El borde se desvanece del lado donde queda más por ver. -->
		<span
			v-if="!arrivedState.left"
			aria-hidden="true"
			class="taar-tira-borde left-0 rotate-180"
		/>
		<span
			v-if="!arrivedState.right"
			aria-hidden="true"
			class="taar-tira-borde right-0"
		/>
	</div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useScroll } from '@vueuse/core'
import CirculoLeccion from '@/components/Estudio/CirculoLeccion.vue'
import Mancha from '@/components/Estudio/Mancha.vue'
import { pasoActual } from '@/utils/caminoDelProyecto'
import { rutaDeLeccion } from '@/utils/estudio'
import { iconoDe } from '@/utils/iconosDeLeccion'
import { temarioDe } from '@/utils/temario'

const props = defineProps({
	/** Lo que responde taar_lms.estudio.camino. */
	camino: { type: Object, required: true },
	/** El número de la lección abierta: «2-3». */
	abierto: { type: String, default: '' },
})

const NOMBRES = {
	intro: () => __('Intro'),
	materiales: () => __('Materials'),
	final: () => __('Your photo'),
}
const renglones = computed(() =>
	temarioDe(props.camino, props.abierto, true).map((r) => ({
		...r,
		icono: iconoDe(r),
		nombre: NOMBRES[r.tipo]?.() || r.corto || r.nombre,
	})),
)
const actual = computed(() => pasoActual(props.camino.pasos))

const tira = ref(null)
const { arrivedState, measure } = useScroll(tira, {
	offset: { left: 8, right: 8 },
})

// Solo se mueve la tira: `scrollIntoView` movería también la página.
const centrar = async () => {
	await nextTick()
	const abierta = tira.value?.querySelector('[aria-current]')?.parentElement
	if (!abierta) return
	tira.value.scrollLeft =
		abierta.offsetLeft - (tira.value.clientWidth - abierta.offsetWidth) / 2
	measure()
}
onMounted(centrar)
watch(() => props.abierto, centrar)
</script>

<style>
.taar-tira-borde {
	position: absolute;
	inset-block: 0;
	width: 2rem;
	background: linear-gradient(90deg, transparent, var(--surface-base));
	pointer-events: none;
}
</style>
