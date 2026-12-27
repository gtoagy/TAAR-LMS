<template>
	<button
		type="button"
		class="taar-foco taar-redondo"
		:aria-label="
			puestos
				? __('Filter courses, {0} in use').format(puestos)
				: __('Filter courses')
		"
	>
		<SlidersHorizontal class="size-5" :stroke-width="1.7" aria-hidden="true" />
		<span
			v-if="puestos"
			aria-hidden="true"
			class="absolute -right-1 -top-1 min-w-5 rounded-full bg-[var(--taar-primary)] px-1 text-center text-[0.75rem] font-bold leading-5 text-white"
			>{{ puestos }}</span
		>
	</button>
</template>

<script setup>
import { SlidersHorizontal } from 'lucide-vue-next'

/** Cuántos filtros hay puestos. */
defineProps({ puestos: { type: Number, default: 0 } })
</script>
