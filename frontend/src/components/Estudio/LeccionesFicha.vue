<template>
	<!-- El temario en la ficha del curso: numerado de corrido. Uno corto sale entero;
	     en uno largo cada capítulo se abre, y ya viene abierto el que sigue. -->
	<div>
		<section v-for="(c, i) in capitulos" :key="i">
			<h3
				class="text-[0.9375rem] font-bold leading-snug"
				:class="
					largo
						? 'border-b border-[var(--taar-linea)] text-ink-gray-9'
						: 'mb-1 mt-5 text-ink-gray-6'
				"
			>
				<button
					v-if="largo"
					type="button"
					class="taar-foco flex min-h-14 w-full items-center gap-3 py-2 text-start text-[1.0625rem]"
					:aria-expanded="abiertos.has(i)"
					@click="alternar(i)"
				>
					<span class="min-w-0 flex-1 break-words">{{ c.titulo }}</span>
					<span
						class="shrink-0 text-[0.875rem] font-semibold tabular-nums text-ink-gray-6"
					>
						{{
							entra && c.hechas
								? __('{0} of {1}').format(c.hechas, c.lecciones.length)
								: c.lecciones.length
						}}
					</span>
					<ChevronDown
						class="size-5 shrink-0 text-ink-gray-6 transition-transform"
						:class="{ 'rotate-180': abiertos.has(i) }"
						aria-hidden="true"
					/>
				</button>
				<template v-else>{{ c.titulo }}</template>
			</h3>
			<ol v-if="!largo || abiertos.has(i)" :class="{ 'py-2': largo }">
				<li
					v-for="l in c.lecciones"
					:key="l.leccion"
					class="border-b border-[var(--taar-linea)] last:border-b-0"
				>
					<component
						:is="entra || l.muestra ? RouterLink : 'div'"
						:to="
							entra || l.muestra ? rutaDeLeccion(curso, l.numero) : undefined
						"
						:aria-current="l.estado === 'actual' ? 'step' : undefined"
						class="taar-foco -mx-2.5 flex min-h-16 items-center gap-3.5 rounded-[0.875rem] px-2.5 py-2 text-ink-gray-9"
						:class="{
							'bg-[var(--taar-suave)]': l.estado === 'actual',
							'hover:bg-surface-gray-1':
								l.estado !== 'actual' && (entra || l.muestra),
						}"
					>
						<span
							class="grid size-[2.125rem] shrink-0 place-items-center rounded-full border text-[0.9375rem] font-bold tabular-nums"
							:class="TONOS[l.estado]"
						>
							<template v-if="l.estado === 'hecha'">
								<Check
									class="size-[1.125rem]"
									:stroke-width="2.6"
									aria-hidden="true"
								/>
								<span class="sr-only">{{ __('Done') }}</span>
							</template>
							<template v-else>{{ l.orden }}</template>
						</span>
						<span class="min-w-0 flex-1 leading-snug">
							<strong class="block break-words text-[1rem] font-bold">{{
								l.nombre
							}}</strong>
							<span class="block text-[0.875rem] text-ink-gray-6">
								{{ TRAE[l.trae]() }}
								<template v-if="l.opcional"> · {{ __('Optional') }} </template>
							</span>
						</span>
						<span v-if="!entra && l.muestra" class="taar-etiqueta shrink-0">{{
							__('Free sample')
						}}</span>
						<ChevronRight
							v-else-if="l.estado === 'actual'"
							class="size-5 shrink-0 text-ink-gray-7"
							aria-hidden="true"
						/>
					</component>
				</li>
			</ol>
		</section>
	</div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { Check, ChevronDown, ChevronRight } from 'lucide-vue-next'
import { rutaDeLeccion } from '@/utils/estudio'
import { esLargo } from '@/utils/temario'

const props = defineProps({
	curso: { type: String, required: true },
	/** Lo que responde taar_lms.estudio.ficha. */
	ficha: { type: Object, required: true },
	/** Puede abrir las lecciones: es suyo o es del equipo. */
	entra: { type: Boolean, default: false },
})

const TRAE = {
	foto: () => __('Your photo'),
	ejercicio: () => __('Exercise'),
	video: () => __('Video'),
	materiales: () => __('List'),
	cuestionario: () => __('Quiz'),
	archivo: () => __('To download'),
	lectura: () => __('To read'),
}
const TONOS = {
	hecha: 'border-[var(--taar-primary)] bg-[var(--taar-primary)] text-white',
	actual: 'border-[#fffa75] bg-[#fffa75] text-[#07181f]',
	pendiente: 'border-[var(--taar-trazo)] text-ink-gray-9',
}

const capitulos = computed(() => {
	let orden = 0
	return props.ficha.capitulos.map((c) => ({
		...c,
		hechas: c.lecciones.filter((l) => l.hecha).length,
		lecciones: c.lecciones.map((l) => ({
			...l,
			orden: ++orden,
			estado: !props.entra
				? 'pendiente'
				: l.hecha
					? 'hecha'
					: l.numero === props.ficha.sigue
						? 'actual'
						: 'pendiente',
		})),
	}))
})
const largo = computed(() =>
	esLargo({ lecciones: props.ficha.capitulos.flatMap((c) => c.lecciones) }),
)

const abiertos = ref(new Set())
watch(
	() => props.ficha,
	({ capitulos, sigue }) => {
		const i = capitulos.findIndex((c) =>
			c.lecciones.some((l) => l.numero === sigue),
		)
		abiertos.value = new Set([Math.max(i, 0)])
	},
	{ immediate: true },
)
const alternar = (i) => {
	if (!abiertos.value.delete(i)) abiertos.value.add(i)
}
</script>
