<template>
	<!-- Las lecciones de un temario, una por renglón. Lo que se practica lleva su
	     mancha (trae `orden`); lo demás, su icono. -->
	<ol>
		<li v-for="r in renglones" :key="r.numero">
			<router-link
				:to="rutaDeLeccion(curso, r.numero)"
				:aria-current="abierto === r.numero ? 'step' : undefined"
				class="taar-foco relative flex min-h-[3.25rem] items-center gap-4 rounded-xl px-3 py-1.5 text-[1rem] leading-tight text-ink-gray-9"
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
					class="shrink-0"
					mini
				/>
				<component
					:is="r.icono"
					v-else
					class="mx-0.5 size-6 shrink-0 text-ink-gray-6"
					:stroke-width="1.6"
					aria-hidden="true"
				/>
				<span class="min-w-0 flex-1 break-words">
					{{ r.nombre }}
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
				<!-- La mancha pintada ya dice que está lista. -->
				<Check
					v-else-if="r.hecho && r.orden === undefined"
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
import { Check } from 'lucide-vue-next'
import Mancha from '@/components/Estudio/Mancha.vue'
import { rutaDeLeccion } from '@/utils/estudio'

defineProps({
	curso: { type: String, required: true },
	/** `[{ numero, nombre, hecho, opcional, orden | icono }]` */
	renglones: { type: Array, required: true },
	/** El número de la lección abierta: «2-3». */
	abierto: { type: String, default: '' },
	/** El `orden` de la que sigue por hacer. */
	actual: { type: Number, default: -1 },
})
</script>
