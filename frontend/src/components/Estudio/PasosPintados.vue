<template>
	<!-- Los pasos de un proyecto como manchas que se van llenando. -->
	<ol
		class="flex"
		:aria-label="__('{0} of {1} steps painted').format(hechos, pasos.length)"
	>
		<li v-for="(paso, i) in pasos" :key="paso.leccion" class="min-w-0 flex-1">
			<span
				class="flex h-full flex-col items-center gap-1.5 text-center text-[0.75rem] leading-[1.15] tracking-[-0.02em] max-[359px]:text-[0.625rem] min-[360px]:px-0.5"
				:class="
					i === actual
						? 'font-bold text-ink-gray-9'
						: paso.hecho
							? 'font-medium text-ink-gray-9'
							: 'font-medium text-ink-gray-6'
				"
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
			</span>
		</li>
	</ol>
</template>

<script setup>
import { computed } from 'vue'
import Mancha from '@/components/Estudio/Mancha.vue'
import { pasoActual } from '@/utils/caminoDelProyecto'

const props = defineProps({
	pasos: { type: Array, required: true },
	lado: { type: Number, default: 42 },
})

const actual = computed(() => pasoActual(props.pasos))
const hechos = computed(() => props.pasos.filter((p) => p.hecho).length)
</script>
