<template>
	<!-- Un curso en la lista de Cursos: su portada, el nombre y cómo va quien
	     mira. El que todavía no abre se ve, pero no es un enlace: prometer una
	     puerta que da a una ficha vacía es peor. -->
	<component
		:is="curso.proximamente ? 'div' : 'router-link'"
		:to="curso.proximamente ? undefined : ruta"
		class="taar-foco flex items-center gap-3.5 rounded-[0.625rem] py-2.5 text-ink-gray-9"
	>
		<FotoCurso
			:src="curso.portada"
			class="aspect-video w-[7.75rem] shrink-0 rounded-[0.625rem] lg:w-[9.375rem]"
		/>
		<span class="min-w-0 flex-1 text-[0.875rem] leading-snug text-ink-gray-6">
			<span
				v-if="curso.del_mes"
				class="taar-etiqueta taar-etiqueta-viva mb-1 !min-h-[1.375rem] !px-2.5"
			>
				{{ __('This month') }}
			</span>
			<strong
				class="block text-[1rem] font-bold leading-tight text-ink-gray-9"
				>{{ curso.corto }}</strong
			>
			<span v-if="curso.proximamente" class="mt-0.5 block">
				{{ __('Coming soon') }}
			</span>
			<span
				v-else-if="curso.inscrito && curso.avance === 100"
				class="mt-0.5 flex items-center gap-1.5"
			>
				<Check
					class="size-4 text-[var(--taar-acento)]"
					:stroke-width="2.2"
					aria-hidden="true"
				/>
				{{ __('Finished') }}
			</span>
			<template v-else-if="curso.inscrito && curso.avance">
				<BarraAvance :avance="curso.avance" class="mb-1 mt-1.5" />
				{{ __('You are {0}% through').format(curso.avance) }}
			</template>
			<span v-else-if="curso.inscrito || abierto" class="mt-0.5 block">
				{{ detalle }}
			</span>
			<span v-else class="mt-0.5 block">
				<template v-if="curso.precio">
					<strong class="text-ink-gray-9">{{ curso.precio }}</strong>
					<template v-if="curso.en_membresia">{{ ` ${__('or')} ` }}</template>
				</template>
				<strong v-if="curso.en_membresia" class="text-[var(--taar-acento)]">{{
					curso.solo_anual ? __('with the annual pass') : __('with a pass')
				}}</strong>
			</span>
		</span>
	</component>
</template>

<script setup>
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'
import BarraAvance from '@/components/Estudio/BarraAvance.vue'
import FotoCurso from '@/components/Estudio/FotoCurso.vue'
import { WORKSHOP } from '@/utils/catalogo'

const props = defineProps({
	curso: { type: Object, required: true },
	/** Quien mira tiene membresía: lo que ella cubre ya es suyo. */
	suya: { type: Boolean, default: false },
})

const abierto = computed(() => props.suya && !props.curso.solo_anual)
const ruta = computed(() =>
	props.curso.del_mes
		? { name: 'Proyecto' }
		: { name: 'CourseDetail', params: { courseName: props.curso.curso } },
)
const detalle = computed(() => {
	const n = props.curso.lecciones
	return [
		props.curso.etiquetas.includes(WORKSHOP) && __('Workshop'),
		n && (n === 1 ? __('1 lesson') : __('{0} lessons').format(n)),
	]
		.filter(Boolean)
		.join(' · ')
})
</script>
