<template>
	<!-- Un curso que se vende solo, con sus dos caminos: comprarlo o el pase. -->
	<router-link
		:to="{ name: 'CourseDetail', params: { courseName: curso.curso } }"
		class="taar-foco taar-tarjeta flex gap-3.5 !rounded-[1.125rem] p-[0.6875rem] text-ink-gray-9"
	>
		<span class="relative w-[6.5rem] shrink-0">
			<FotoCurso
				:src="curso.portada"
				class="absolute inset-0 size-full rounded-[0.625rem]"
			/>
		</span>
		<span class="min-w-0 flex-1 py-1 text-[0.9375rem] leading-snug">
			<strong class="block text-[1.125rem] leading-tight">{{
				curso.titulo
			}}</strong>
			<span class="mt-2 block">
				<strong class="text-[1.0625rem]">{{ sinMoneda(curso.precio) }}</strong>
				{{ __('and it is yours forever') }}
			</span>
			<span
				v-if="pase"
				class="mt-2 block border-t border-[var(--taar-linea)] pt-2"
			>
				{{ __('Or with') }}
				<strong class="text-[var(--taar-acento)]">{{ pase.nombre }}</strong
				>, {{ pase.precio }}
			</span>
		</span>
	</router-link>
</template>

<script setup>
import { computed } from 'vue'
import FotoCurso from '@/components/Estudio/FotoCurso.vue'
import { membresia, sinMoneda } from '@/utils/estudio'

const props = defineProps({ curso: { type: Object, required: true } })

/** El pase que lo trae: el anual si está reservado; si no, cualquiera. */
const pase = computed(() => {
	const m = membresia.data
	if (!props.curso.en_membresia || !m) return null
	if (props.curso.solo_anual)
		return (
			m.price_display_anual && {
				nombre: __('the annual pass'),
				precio: __('{0} a year').format(sinMoneda(m.price_display_anual)),
			}
		)
	return (
		m.price_display && {
			nombre: __('any pass'),
			precio: __('from {0} a month').format(sinMoneda(m.price_display)),
		}
	)
})
</script>
