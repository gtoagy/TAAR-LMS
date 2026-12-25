<template>
	<!-- La mancha grande con su palomita, y las gotas alrededor. -->
	<div
		class="relative mx-auto h-[min(23rem,46dvh)] w-full"
		:class="{ 'taar-chica': chica }"
		aria-hidden="true"
	>
		<span
			v-for="(s, i) in SALPICADURAS"
			:key="i"
			class="taar-salpica absolute"
			:style="{
				left: `${s[0]}%`,
				top: `${s[1]}%`,
				animationDelay: `${0.15 + (i % 5) * 0.05}s`,
			}"
		>
			<Mancha :orden="i" estado="hecho" :lado="s[2]" mini />
		</span>
		<span class="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2">
			<svg viewBox="0 0 48 48" class="taar-llena size-[min(14.5rem,34dvh)]">
				<path
					d="M24 4c10-1 19 6 19 18 1 12-8 21-20 20C11 43 4 34 5 23 5 12 13 5 24 4z"
					:fill="colorDePintura(orden).color"
				/>
				<path
					d="M14 17c3-5 9-7 14-6"
					stroke="#fff"
					stroke-opacity=".7"
					stroke-width="2.4"
					stroke-linecap="round"
					fill="none"
				/>
				<path
					d="M16 26l7 7 12-15"
					stroke="#07181f"
					stroke-width="3.4"
					stroke-linecap="round"
					stroke-linejoin="round"
					fill="none"
				/>
			</svg>
		</span>
	</div>
</template>

<script setup>
import Mancha from '@/components/Estudio/Mancha.vue'
import { colorDePintura } from '@/utils/pinturas'

defineProps({
	/** Decide el color de la mancha grande. */
	orden: { type: Number, default: 0 },
	/** Para cuando debajo va algo más que los botones. */
	chica: { type: Boolean, default: false },
})

/** Izquierda y arriba en porcentaje, y tamaño. */
const SALPICADURAS = [
	[31, 14, 26],
	[36, 6, 21],
	[43, 8, 14],
	[73, 14, 22],
	[80, 12, 16],
	[93, 4, 30],
	[14, 12, 18],
	[8, 30, 22],
	[88, 31, 26],
	[90, 40, 16],
	[9, 55, 16],
	[6, 68, 24],
	[82, 88, 22],
	[28, 92, 15],
]
</script>

<style scoped>
.taar-chica {
	height: min(18rem, 34dvh);
}
.taar-chica .taar-llena {
	width: min(11rem, 24dvh);
	height: min(11rem, 24dvh);
}
.taar-llena {
	animation: taar-llena 0.55s cubic-bezier(0.2, 1.4, 0.4, 1) both;
}
.taar-salpica {
	animation: taar-llena 0.4s ease-out both;
}
@keyframes taar-llena {
	from {
		opacity: 0;
		transform: scale(0.3);
	}
}
@media (prefers-reduced-motion: reduce) {
	.taar-llena,
	.taar-salpica {
		animation: none;
	}
}
</style>
