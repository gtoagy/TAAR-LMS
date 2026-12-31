<template>
	<!-- Una lección que no se pinta: la introducción, las fotos, una técnica opcional. -->
	<span
		class="relative grid shrink-0 place-items-center rounded-full"
		:class="
			hecho
				? 'bg-[var(--taar-suave)] text-[var(--taar-acento)]'
				: 'border-[1.5px] border-[var(--taar-trazo)] text-ink-gray-6'
		"
		:style="{ width: `${lado}px`, height: `${lado}px` }"
	>
		<component
			:is="icono"
			:size="Math.round(lado * 0.48)"
			:stroke-width="1.8"
			aria-hidden="true"
		/>
		<span
			v-if="hecho"
			class="absolute -bottom-1 -end-1 grid size-[1.125rem] place-items-center rounded-full border-2 border-[var(--surface-base)] bg-[var(--taar-primary)] text-white"
		>
			<Check class="size-2.5" :stroke-width="4" aria-hidden="true" />
		</span>
	</span>
</template>

<script setup>
import { Check } from 'lucide-vue-next'

defineProps({
	icono: { type: [Object, Function], required: true },
	hecho: { type: Boolean, default: false },
	lado: { type: Number, default: 36 },
})
</script>
