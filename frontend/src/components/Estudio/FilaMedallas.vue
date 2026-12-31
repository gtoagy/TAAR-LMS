<template>
	<!-- Las medallas en «Yo», en una fila: primero la que sigue y luego las ganadas. -->
	<section v-if="sigue || ganadas.length">
		<div class="flex min-h-11 items-center justify-between gap-3">
			<h1 class="taar-titulo text-[2rem] lg:text-[2.625rem]">
				{{ __('Your medals') }}
			</h1>
			<router-link
				:to="{ name: 'Logros' }"
				class="taar-foco flex min-h-11 shrink-0 items-center text-[0.9375rem] font-bold text-[var(--taar-acento)] underline"
			>
				{{ __('See all medals') }}
			</router-link>
		</div>
		<ul
			class="taar-tira -mx-5 mt-3 flex gap-3.5 overflow-x-auto px-5 sm:-mx-10 sm:px-10 lg:mx-0 lg:gap-9 lg:px-0"
		>
			<li v-if="sigue" class="w-24 shrink-0 lg:w-32">
				<router-link
					:to="{ name: 'CourseDetail', params: { courseName: sigue.curso } }"
					class="taar-foco block rounded-2xl text-center text-[0.875rem] leading-snug text-ink-gray-6"
				>
					<Medalla :medalla="sigue" gris />
					<strong
						class="mt-2 block text-[0.9375rem] leading-tight text-ink-gray-9"
						>{{ sigue.nombre }}</strong
					>
					{{ cuantoFalta }}
				</router-link>
			</li>
			<li v-for="m in ganadas" :key="m.curso" class="w-24 shrink-0 lg:w-32">
				<button
					type="button"
					class="taar-foco block w-full rounded-2xl text-center text-[0.875rem] leading-snug text-ink-gray-6"
					@click="abierta = m"
				>
					<Medalla :medalla="m" />
					<strong
						class="mt-2 block text-[0.9375rem] leading-tight text-ink-gray-9"
						>{{ m.nombre }}</strong
					>
					{{ delServidor(m.fecha).format('D MMM') }}
				</button>
			</li>
		</ul>
		<MedallaGanada
			v-if="abierta"
			:medalla="abierta"
			en-logros
			@cerrar="abierta = null"
		/>
	</section>
</template>

<script setup>
import { computed, defineAsyncComponent, ref } from 'vue'
import Medalla from '@/components/Estudio/Medalla.vue'
import { delServidor, medallas } from '@/utils/estudio'

const MedallaGanada = defineAsyncComponent(
	() => import('@/components/Estudio/MedallaGanada.vue'),
)

const ganadas = computed(() => (medallas.data?.ganadas || []).slice(0, 8))
/** Solo se anuncia la de un curso que ya es suyo. */
const sigue = computed(() => medallas.data?.faltan.find((m) => m.inscrito))
const abierta = ref(null)

const cuantoFalta = computed(() => {
	const { pasos, con } = sigue.value
	// Un servidor anterior no dice cuántos faltan.
	if (pasos === undefined) return __('Up next')
	if (pasos === 0)
		return con === 'foto' ? __('Upload your photo') : __('Up next')
	return pasos === 1 ? __('1 step left') : __('{0} steps left').format(pasos)
})
</script>
