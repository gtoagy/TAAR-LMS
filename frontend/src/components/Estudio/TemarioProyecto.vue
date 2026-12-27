<template>
	<!-- Todas las lecciones de un proyecto. Las que se pintan llevan su mancha; las
	     demás, su icono, y no cuentan como paso. -->
	<ol>
		<li v-for="r in temarioDe(camino, abierto)" :key="r.numero">
			<router-link
				:to="rutaDeLeccion(camino.curso, r.numero)"
				:aria-current="abierto === r.numero ? 'step' : undefined"
				class="taar-foco relative flex min-h-[3.25rem] items-center gap-4 rounded-xl px-3 py-1.5 text-[1rem] leading-tight text-ink-gray-9"
				:class="
					abierto === r.numero
						? 'bg-[var(--taar-suave)] font-bold'
						: 'hover:bg-surface-gray-1'
				"
			>
				<Mancha
					v-if="r.tipo === 'paso'"
					:orden="r.orden"
					:estado="
						r.hecho ? 'hecho' : r.orden === actual ? 'actual' : 'pendiente'
					"
					:lado="28"
					mini
				/>
				<component
					:is="iconoDe(r)"
					v-else
					class="mx-0.5 size-6 shrink-0 text-ink-gray-6"
					:stroke-width="1.6"
					aria-hidden="true"
				/>
				<span class="min-w-0 flex-1 break-words">
					{{ nombreDe(r) }}
					<span
						v-if="r.opcional"
						class="mt-0.5 block text-[0.8125rem] font-medium text-ink-gray-6"
					>
						{{ __('Optional') }}
					</span>
				</span>
				<span
					v-if="abierto === r.numero"
					class="shrink-0 text-[0.8125rem] font-semibold"
				>
					{{ __('You are here') }}
				</span>
				<!-- La mancha pintada ya dice que el paso está listo. -->
				<Check
					v-else-if="r.hecho && r.tipo !== 'paso'"
					class="size-[1.125rem] shrink-0 text-[var(--taar-acento)]"
					:stroke-width="2.2"
					aria-hidden="true"
				/>
				<span v-if="r.hecho" class="sr-only">{{ __('Done') }}</span>
			</router-link>
		</li>
	</ol>
</template>

<script setup>
import { computed } from 'vue'
import { Check, Image, ImageUp, Package, Play } from 'lucide-vue-next'
import Mancha from '@/components/Estudio/Mancha.vue'
import { pasoActual } from '@/utils/caminoDelProyecto'
import { rutaDeLeccion } from '@/utils/estudio'
import { temarioDe } from '@/utils/temario'

const props = defineProps({
	/** Lo que responde taar_lms.estudio.camino. */
	camino: { type: Object, required: true },
	/** El número de la lección abierta: «2-3». */
	abierto: { type: String, default: '' },
})

const actual = computed(() => pasoActual(props.camino.pasos))

const iconoDe = (r) =>
	({ intro: Play, materiales: Package, final: ImageUp })[r.tipo] ||
	(r.video ? Play : Image)
const nombreDe = (r) =>
	({
		intro: __('Introduction'),
		materiales: __('Materials'),
		final: __('Your photo'),
		paso: r.corto,
	})[r.tipo] || r.nombre
</script>
