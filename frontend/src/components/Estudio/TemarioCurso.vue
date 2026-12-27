<template>
	<!-- El temario de un curso, por capítulos. En uno corto salen todos abiertos; en
	     uno largo, solo el de la lección abierta, y los demás en un renglón. -->
	<div ref="raiz" class="text-ink-gray-9">
		<div
			v-if="progreso !== null"
			class="mx-3 mb-3 h-1.5 overflow-hidden rounded-full bg-[var(--taar-linea)]"
			role="progressbar"
			aria-valuemin="0"
			aria-valuemax="100"
			:aria-valuenow="Math.ceil(progreso)"
			:aria-label="__('Completed')"
		>
			<div
				class="h-full rounded-full bg-[var(--taar-primary)] transition-[width]"
				:style="{ width: `${Math.ceil(progreso)}%` }"
			/>
		</div>
		<section v-for="c in capitulos" :key="c.numero">
			<h3 class="text-[1rem] font-bold leading-tight">
				<button
					v-if="largo"
					type="button"
					class="taar-foco flex min-h-[3.25rem] w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-start hover:bg-surface-gray-1"
					:aria-expanded="abiertos.has(c.numero)"
					@click="alternar(c.numero)"
				>
					<span class="min-w-0 flex-1 break-words">{{ c.titulo }}</span>
					<span class="shrink-0 text-[0.8125rem] font-semibold text-ink-gray-6">
						{{ avance(c) }}
					</span>
					<ChevronDown
						class="size-[1.125rem] shrink-0 text-ink-gray-6 transition-transform"
						:class="{ 'rotate-180': abiertos.has(c.numero) }"
						aria-hidden="true"
					/>
				</button>
				<span v-else class="flex items-baseline gap-2.5 px-3 pb-1 pt-4">
					<span class="min-w-0 flex-1 break-words">{{ c.titulo }}</span>
					<span class="shrink-0 text-[0.8125rem] font-semibold text-ink-gray-6">
						{{ avance(c) }}
					</span>
				</span>
			</h3>
			<RenglonesTemario
				v-if="!largo || abiertos.has(c.numero)"
				:curso="camino.curso"
				:renglones="c.lecciones"
				:abierto="abierto"
				:actual="actual"
			/>
		</section>
	</div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import {
	BookOpen,
	ChevronDown,
	Image,
	ImageUp,
	Package,
	Play,
} from 'lucide-vue-next'
import RenglonesTemario from '@/components/Estudio/RenglonesTemario.vue'
import { capitulosDe, esLargo } from '@/utils/temario'

const props = defineProps({
	/** Lo que responde taar_lms.estudio.camino, con `capitulos`. */
	camino: { type: Object, required: true },
	/** El número de la lección abierta: «2-3». */
	abierto: { type: String, default: '' },
	/** De 0 a 100, o null para quien no está inscrito. */
	progreso: { type: Number, default: null },
})

const ICONOS = {
	intro: Play,
	materiales: Package,
	archivo: Image,
	lectura: BookOpen,
	entrega: ImageUp,
}
const capitulos = computed(() =>
	capitulosDe(props.camino, props.abierto).map((c) => ({
		...c,
		lecciones: c.lecciones.map((l) => ({ ...l, icono: ICONOS[l.tipo] })),
	}))
)
const largo = computed(() => esLargo(props.camino))
const actual = computed(
	() =>
		capitulos.value
			.flatMap((c) => c.lecciones)
			.find((l) => l.orden !== undefined && !l.hecho)?.orden ?? -1
)
const avance = ({ hechas, lecciones: { length } }) =>
	hechas === length
		? __('Done')
		: hechas
			? __('{0} of {1}').format(hechas, length)
			: length

const abiertos = ref(new Set())
const alternar = (numero) => {
	if (!abiertos.value.delete(numero)) abiertos.value.add(numero)
}

// Abre en el capítulo de la lección y la deja a la vista, moviendo solo su caja.
const raiz = ref(null)
const situar = async () => {
	const suyo = capitulos.value.find((c) =>
		c.lecciones.some((l) => l.numero === props.abierto)
	)
	if (suyo) abiertos.value.add(suyo.numero)
	await nextTick()
	const caja = raiz.value?.parentElement
	const renglon = raiz.value?.querySelector('[aria-current]')
	if (!caja || !renglon) return
	const [r, c] = [renglon, caja].map((e) => e.getBoundingClientRect())
	if (r.top < c.top || r.bottom > c.bottom)
		caja.scrollTop += r.top - c.top - (c.height - r.height) / 2
}
onMounted(situar)
watch(() => props.abierto, situar)
</script>
