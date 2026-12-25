<template>
	<!-- Un curso en un renglón: su foto, qué sigue y cuánto lleva. Sin avance (un
	     curso que no tiene) va el `detalle` y la flecha. -->
	<router-link
		:to="ruta || rutaParaSeguir(curso)"
		class="taar-foco taar-tarjeta flex items-center gap-3.5 p-2.5 text-ink-gray-9"
	>
		<FotoCurso
			:src="curso.portada"
			class="size-[5.25rem] shrink-0 rounded-lg"
		/>
		<span class="flex min-w-0 flex-1 flex-col gap-1.5">
			<strong class="text-[1rem] font-bold leading-tight">{{
				curso.titulo
			}}</strong>
			<span class="line-clamp-2 text-[0.875rem] leading-snug text-ink-gray-6">
				{{ detalle || queSigue }}
			</span>
			<BarraAvance v-if="!detalle" :avance="curso.avance" />
		</span>
		<ChevronRight
			v-if="detalle"
			aria-hidden="true"
			class="me-1 size-[1.125rem] shrink-0 text-ink-gray-6"
		/>
	</router-link>
</template>

<script setup>
import { computed } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import BarraAvance from '@/components/Estudio/BarraAvance.vue'
import FotoCurso from '@/components/Estudio/FotoCurso.vue'
import { rutaParaSeguir } from '@/utils/estudio'

const props = defineProps({
	curso: { type: Object, required: true },
	detalle: { type: String, default: '' },
	ruta: { type: Object, default: null },
})

const queSigue = computed(() => {
	if (!props.curso.avance) return __('Not started')
	return props.curso.sigue
		? __('Next: {0}').format(props.curso.sigue.nombre)
		: __('Finished')
})
</script>
