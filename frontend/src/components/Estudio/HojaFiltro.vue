<template>
	<!-- El filtro de Cursos. Lo que se toca no cambia la página hasta pedirlo: el
	     botón dice cuántos cursos quedan, y lo que dejaría cero sale apagado. -->
	<Hoja v-model="abierta" :titulo="__('Filter courses')">
		<fieldset v-for="g in grupos" :key="g.id" class="mt-6 first:mt-2">
			<legend class="taar-titulo mb-2.5 text-[1.25rem]">
				{{ tituloDe(g.id) }}
			</legend>
			<div class="flex flex-wrap gap-2">
				<button
					v-for="o in conCuenta(g)"
					:key="o.id"
					type="button"
					class="taar-foco min-h-11 rounded-full border px-4 text-[0.9375rem] font-bold disabled:opacity-40"
					:class="
						borrador.includes(o.id)
							? 'border-[var(--ink-gray-9)] bg-[var(--ink-gray-9)] text-[var(--surface-base)]'
							: 'border-[var(--taar-trazo)] text-ink-gray-9'
					"
					:aria-pressed="borrador.includes(o.id)"
					:disabled="!o.cuantos && !borrador.includes(o.id)"
					@click="borrador = alternar(cursos, grupos, borrador, g, o.id)"
				>
					{{ nombreDe(o) }}
					<span class="ms-1 text-[0.875rem] font-medium opacity-75">{{
						o.cuantos
					}}</span>
				</button>
			</div>
		</fieldset>
		<template #pie>
			<div class="flex items-center gap-4">
				<button
					v-if="borrador.length"
					type="button"
					class="taar-foco min-h-11 shrink-0 text-[0.9375rem] font-bold text-[var(--taar-acento)] underline"
					@click="borrador = []"
				>
					{{ __('Remove all') }}
				</button>
				<button type="button" class="taar-boton !px-4" @click="aplicar">
					{{
						!borrador.length
							? __('See them all')
							: quedan === 1
								? __('See 1 course')
								: __('See {0} courses').format(quedan)
					}}
				</button>
			</div>
		</template>
	</Hoja>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import {
	alternar,
	cuantosDaria,
	filtrar,
	nombreDe,
	tituloDe,
} from '@/utils/catalogo'

const props = defineProps({
	cursos: { type: Array, required: true },
	grupos: { type: Array, required: true },
})
const abierta = defineModel('abierta', { type: Boolean, default: false })
const elegidas = defineModel('elegidas', { type: Array, default: () => [] })

const borrador = ref([])
watch(abierta, (si) => si && (borrador.value = [...elegidas.value]), {
	immediate: true,
})

const quedan = computed(
	() => filtrar(props.cursos, props.grupos, borrador.value).length,
)
const conCuenta = (g) =>
	g.opciones.map((o) => ({
		...o,
		cuantos: cuantosDaria(props.cursos, props.grupos, borrador.value, g, o.id),
	}))

function aplicar() {
	elegidas.value = borrador.value
	abierta.value = false
}
</script>
