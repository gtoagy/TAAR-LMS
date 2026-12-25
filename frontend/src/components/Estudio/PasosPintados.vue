<template>
	<!-- Los pasos de un proyecto como manchas que se van llenando. Con `enlazan`,
	     cada una lleva a su lección y se marca la que está abierta. -->
	<ol
		class="flex"
		:aria-label="__('{0} of {1} steps painted').format(hechos, pasos.length)"
	>
		<li v-for="(paso, i) in pasos" :key="paso.leccion" class="min-w-0 flex-1">
			<component
				:is="enlazan ? 'router-link' : 'span'"
				:to="enlazan ? rutaDeLeccion(curso, paso.numero) : undefined"
				:aria-current="abierto === paso.numero ? 'step' : undefined"
				class="taar-foco flex h-full flex-col items-center gap-1.5 px-0.5 text-center text-[0.75rem] leading-[1.15] tracking-[-0.02em]"
				:class="[
					enlazan ? 'rounded-xl py-2' : '',
					abierto === paso.numero ? 'bg-[var(--taar-suave)]' : '',
					i === marcado
						? 'font-bold text-ink-gray-9'
						: paso.hecho
							? 'font-medium text-ink-gray-9'
							: 'font-medium text-ink-gray-6',
				]"
			>
				<Mancha
					:orden="i"
					:estado="paso.hecho ? 'hecho' : i === actual ? 'actual' : 'pendiente'"
					:lado="lado"
					mini
				/>
				<span class="line-clamp-2 max-w-full break-words">{{
					paso.corto
				}}</span>
				<span v-if="paso.hecho" class="sr-only">{{ __('Done') }}</span>
			</component>
		</li>
	</ol>
</template>

<script setup>
import { computed } from 'vue'
import Mancha from '@/components/Estudio/Mancha.vue'
import { rutaDeLeccion } from '@/utils/estudio'
import { pasoActual } from '@/utils/caminoDelProyecto'

const props = defineProps({
	pasos: { type: Array, required: true },
	curso: { type: String, default: '' },
	lado: { type: Number, default: 42 },
	enlazan: { type: Boolean, default: false },
	/** El número de la lección abierta: «2-3». */
	abierto: { type: String, default: '' },
})

const actual = computed(() => pasoActual(props.pasos))
const hechos = computed(() => props.pasos.filter((p) => p.hecho).length)
const marcado = computed(() => {
	const i = props.pasos.findIndex((p) => p.numero === props.abierto)
	return i === -1 ? actual.value : i
})
</script>
