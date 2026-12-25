<template>
	<!-- Una mancha de pintura. `mini` es la de los contadores, sin canto. -->
	<svg
		aria-hidden="true"
		:width="lado"
		:height="lado"
		:viewBox="mini ? '0 0 48 48' : '0 0 48 52'"
		class="block shrink-0 overflow-visible"
	>
		<template v-if="mini && estado !== 'hecho'">
			<path
				:d="forma"
				fill="none"
				stroke="currentColor"
				:stroke-width="estado === 'actual' ? 2.6 : 1.6"
				:stroke-dasharray="estado === 'actual' ? null : '3 4'"
			/>
		</template>
		<template v-else>
			<path
				v-if="!mini"
				:d="forma"
				:fill="tono.canto"
				transform="translate(0,5)"
			/>
			<path :d="forma" :fill="tono.color" />
			<path
				v-if="estado !== 'pendiente'"
				d="M14 17c3-5 9-7 14-6"
				stroke="#fff"
				:stroke-opacity="estado === 'actual' ? 0.5 : 0.75"
				stroke-width="2.6"
				stroke-linecap="round"
				fill="none"
			/>
		</template>
	</svg>
</template>

<script setup>
import { computed } from 'vue'
import { colorDePintura } from '@/utils/pinturas'

const props = defineProps({
	/** El lugar del paso: decide forma y color. */
	orden: { type: Number, default: 0 },
	/** 'hecho' | 'actual' | 'pendiente' */
	estado: { type: String, default: 'pendiente' },
	lado: { type: Number, default: 72 },
	mini: { type: Boolean, default: false },
})

const FORMAS = [
	'M24 4c10-1 19 6 19 18 1 12-8 21-20 20C11 43 4 34 5 23 5 12 13 5 24 4z',
	'M22 5c12-3 22 7 21 18-1 13-9 20-19 20C12 44 3 36 5 24 6 14 12 7 22 5z',
	'M26 4c11 1 18 11 17 21-1 11-11 19-21 18C10 42 3 31 6 20 9 10 16 3 26 4z',
]
const forma = computed(() => FORMAS[props.orden % FORMAS.length])
const tono = computed(() => {
	if (props.estado === 'hecho') return colorDePintura(props.orden)
	if (props.estado === 'actual') return { color: '#4b4ac0', canto: '#3b3a9e' }
	return {
		color: 'var(--taar-pendiente)',
		canto: 'var(--taar-pendiente-canto)',
	}
})
</script>
