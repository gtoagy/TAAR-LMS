<template>
	<!-- Un curso en la cuadrícula. El que todavía no abre se ve, pero no es un
	     enlace: prometer una puerta que da a una ficha vacía es peor. -->
	<component
		:is="curso.proximamente ? 'div' : 'router-link'"
		:to="curso.proximamente ? undefined : ruta || fichaDe(curso)"
		class="taar-foco flex min-w-0 flex-col items-start gap-2.5 rounded-[0.875rem] text-ink-gray-9"
	>
		<img
			:src="curso.portada"
			alt=""
			loading="lazy"
			decoding="async"
			class="taar-foto w-full rounded-[0.875rem] bg-surface-gray-2 object-cover"
			:class="alta ? 'aspect-[4/5]' : 'aspect-[4/3]'"
		/>
		<strong class="text-[1.0625rem] font-bold leading-tight">{{
			curso.corto
		}}</strong>
		<slot>
			<span v-if="curso.proximamente" class="text-[0.875rem] text-ink-gray-6">
				{{ __('Coming soon') }}
			</span>
			<span v-else-if="curso.del_mes" class="taar-etiqueta taar-etiqueta-viva">
				{{ __('This month') }}
			</span>
			<span
				v-else-if="curso.inscrito && curso.avance === 100"
				class="inline-flex items-center gap-1.5 text-[0.875rem] text-ink-gray-6"
			>
				<Check
					class="size-4 text-[var(--taar-acento)]"
					:stroke-width="2.2"
					aria-hidden="true"
				/>
				{{ __('Finished') }}
			</span>
			<template v-else-if="curso.inscrito && curso.avance">
				<BarraAvance :avance="curso.avance" />
				<span class="text-[0.875rem] text-ink-gray-6">
					{{ __('You are {0}% through').format(curso.avance) }}
				</span>
			</template>
			<span
				v-else-if="curso.inscrito || (suya && !curso.solo_anual)"
				class="text-[0.875rem] text-ink-gray-6"
			>
				{{ __('Begin') }}
			</span>
			<span v-else class="text-[0.875rem] leading-snug text-ink-gray-6">
				<template v-if="curso.precio">
					<strong class="text-ink-gray-9">{{ curso.precio }}</strong>
					<template v-if="curso.en_membresia">{{ ` ${__('or')} ` }}</template>
				</template>
				<strong v-if="curso.en_membresia" class="text-[var(--taar-acento)]">{{
					curso.solo_anual ? __('with the annual pass') : __('with a pass')
				}}</strong>
			</span>
		</slot>
	</component>
</template>

<script setup>
import { Check } from 'lucide-vue-next'
import BarraAvance from '@/components/Estudio/BarraAvance.vue'

defineProps({
	curso: { type: Object, required: true },
	ruta: { type: Object, default: null },
	/** Las de los proyectos del mes son verticales. */
	alta: { type: Boolean, default: false },
	/** Quien mira tiene membresía: lo que ella cubre ya es suyo. */
	suya: { type: Boolean, default: false },
})

const fichaDe = (curso) => ({
	name: 'CourseDetail',
	params: { courseName: curso.curso },
})
</script>
