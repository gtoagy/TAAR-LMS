<template>
	<!-- Lo que acompaña al video en pantalla ancha: la sesión, los materiales y
	     los pasos. En el celular son el botón de arriba y la fila de manchas. -->
	<div class="grid grid-cols-[minmax(0,1fr)] gap-7 text-ink-gray-9">
		<router-link
			v-if="sesion"
			:to="rutaDelEnVivo"
			class="taar-foco taar-tarjeta flex min-h-14 items-center gap-3.5 px-4 py-2.5 text-[0.9375rem] leading-snug"
		>
			<Video
				class="size-[1.375rem] shrink-0 text-[var(--taar-acento)]"
				:stroke-width="1.7"
				aria-hidden="true"
			/>
			<strong v-if="estaAbierta(sesion) && entraAlEnVivo" class="flex-1">{{
				__('Live now')
			}}</strong>
			<span v-else class="min-w-0 flex-1">
				<strong class="block">{{ __('Live') }}:</strong>
				{{ fechaDeRenglon(sesion) }}
				<span
					v-if="!entraAlEnVivo"
					class="block text-[0.875rem] font-semibold text-[var(--taar-acento)]"
				>
					{{ __('It comes with the membership') }}
				</span>
			</span>
			<ChevronRight
				class="size-[1.125rem] shrink-0 text-ink-gray-6"
				aria-hidden="true"
			/>
		</router-link>

		<section v-if="camino.materiales">
			<h2 class="taar-titulo mb-2 text-[1.375rem]">{{ __('Materials') }}</h2>
			<Materiales :curso="camino.curso" :numero="camino.materiales" />
		</section>

		<section>
			<h2 class="taar-titulo mb-2 text-[1.375rem]">{{ __('Steps') }}</h2>
			<ol>
				<li v-for="r in renglones" :key="r.numero">
					<router-link
						:to="rutaDeLeccion(camino.curso, r.numero)"
						:aria-current="abierto === r.numero ? 'step' : undefined"
						class="taar-foco relative flex min-h-[3.25rem] items-center gap-4 rounded-xl px-3 py-1.5 text-[1rem] leading-tight"
						:class="
							abierto === r.numero
								? 'bg-[var(--taar-suave)] font-bold'
								: 'hover:bg-surface-gray-1'
						"
					>
						<Mancha
							v-if="r.orden !== undefined"
							:orden="r.orden"
							:estado="
								r.hecho ? 'hecho' : r.orden === actual ? 'actual' : 'pendiente'
							"
							:lado="28"
							mini
						/>
						<component
							:is="r.icono"
							v-else
							class="mx-0.5 size-6 shrink-0 text-ink-gray-6"
							:stroke-width="1.6"
							aria-hidden="true"
						/>
						<span class="flex-1">{{ r.nombre }}</span>
						<span v-if="r.hecho" class="sr-only">{{ __('Done') }}</span>
						<span
							v-if="abierto === r.numero"
							class="shrink-0 text-[0.8125rem] font-semibold"
						>
							{{ __('You are here') }}
						</span>
					</router-link>
				</li>
			</ol>
		</section>
	</div>
</template>

<script setup>
import { computed } from 'vue'
import { ChevronRight, ImageUp, Play, Video } from 'lucide-vue-next'
import Mancha from '@/components/Estudio/Mancha.vue'
import Materiales from '@/components/Estudio/Materiales.vue'
import { pasoActual } from '@/utils/caminoDelProyecto'
import {
	entraAlEnVivo,
	estaAbierta,
	fechaDeRenglon,
	rutaDelEnVivo,
} from '@/utils/envivo'
import { rutaDeLeccion } from '@/utils/estudio'

const props = defineProps({
	camino: { type: Object, required: true },
	abierto: { type: String, default: '' },
	sesion: { type: Object, default: null },
})

const actual = computed(() => pasoActual(props.camino.pasos))
const renglones = computed(() => {
	const { intro, pasos, final } = props.camino
	return [
		...(intro ? [{ ...intro, nombre: __('Introduction'), icono: Play }] : []),
		...pasos.map((p, orden) => ({ ...p, nombre: p.corto, orden })),
		...(final
			? [
					{
						numero: final.numero,
						hecho: final.entregada,
						nombre: __('Your photo'),
						icono: ImageUp,
					},
				]
			: []),
	]
})
</script>
