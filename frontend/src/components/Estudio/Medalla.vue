<template>
	<!-- El nombre va escrito al lado: aquí solo el dibujo (utils/medallas.js). -->
	<span
		class="taar-medalla"
		:class="{ 'taar-medalla-gris': gris, 'taar-medalla-viva': viva && !gris }"
		aria-hidden="true"
		v-html="svg"
	/>
</template>

<script setup>
import { computed } from 'vue'
import { medallaSvg } from '@/utils/medallas'

const props = defineProps({
	/** `{ curso, seccion, portada }`. */
	medalla: { type: Object, required: true },
	/** Todavía no la gana. */
	gris: { type: Boolean, default: false },
	/** Se mueve. */
	viva: { type: Boolean, default: false },
})

const svg = computed(() => medallaSvg(props.medalla))
</script>

<style>
.taar-medalla {
	display: block;
}
.taar-medalla svg {
	display: block;
	width: 100%;
	height: auto;
	overflow: visible;
}
.taar-medalla-gris {
	filter: grayscale(1) opacity(0.5);
}
.taar-medalla .bri {
	opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
	.taar-medalla-viva .mece {
		animation: taar-m-mece 3.4s ease-in-out infinite;
	}
	.taar-medalla-viva .mece2 {
		animation: taar-m-mece 3.9s ease-in-out -1s infinite;
	}
	.taar-medalla-viva .vaA {
		animation: taar-m-va 5s ease-in-out infinite alternate;
	}
	.taar-medalla-viva .vaB {
		animation: taar-m-va 6.5s ease-in-out infinite alternate-reverse;
	}
	.taar-medalla-viva .pelo {
		animation: taar-m-va 3.6s ease-in-out infinite alternate;
	}
	.taar-medalla-viva .pelo2 {
		animation: taar-m-va 4.2s ease-in-out infinite alternate-reverse;
	}
	.taar-medalla-viva .giro {
		transform-origin: 100px 100px;
		animation: taar-m-giro 24s linear infinite;
	}
	.taar-medalla-viva .ola {
		animation: taar-m-ola 4.4s ease-in-out infinite alternate;
	}
	.taar-medalla-viva .lad {
		transform-origin: 100px 150px;
		animation: taar-m-lad 4.2s ease-in-out infinite;
	}
	.taar-medalla-viva .parp {
		transform-box: fill-box;
		transform-origin: center;
		animation: taar-m-parp 4.2s infinite;
	}
	.taar-medalla-viva :is(.titi, .late) {
		animation: taar-m-late 2.4s ease-in-out infinite alternate;
	}
	.taar-medalla-viva .sube {
		animation: taar-m-sube 2.6s ease-in infinite;
	}
	.taar-medalla-viva .s2 {
		animation-delay: -0.9s;
	}
	.taar-medalla-viva .s3 {
		animation-delay: -1.7s;
	}
	.taar-medalla-viva .cae {
		animation: taar-m-cae 3.6s ease-in infinite;
	}
	.taar-medalla-viva .bri {
		animation: taar-m-bri 5s ease-in-out infinite;
	}
}
@keyframes taar-m-mece {
	0%,
	100% {
		transform: rotate(-3deg);
	}
	50% {
		transform: rotate(3deg);
	}
}
@keyframes taar-m-va {
	from {
		transform: translateX(-5px);
	}
	to {
		transform: translateX(6px);
	}
}
@keyframes taar-m-giro {
	to {
		transform: rotate(360deg);
	}
}
@keyframes taar-m-ola {
	from {
		transform: translate(5px, -6px);
	}
	to {
		transform: translate(-5px, 6px);
	}
}
@keyframes taar-m-lad {
	0%,
	55%,
	100% {
		transform: rotate(0);
	}
	65%,
	85% {
		transform: rotate(-6deg);
	}
}
@keyframes taar-m-parp {
	0%,
	44%,
	50%,
	100% {
		transform: scaleY(1);
	}
	47% {
		transform: scaleY(0.08);
	}
}
@keyframes taar-m-late {
	from {
		opacity: 0.65;
	}
	to {
		opacity: 1;
	}
}
@keyframes taar-m-sube {
	0% {
		transform: translateY(14px);
		opacity: 0;
	}
	30% {
		opacity: 1;
	}
	100% {
		transform: translateY(-16px);
		opacity: 0;
	}
}
@keyframes taar-m-cae {
	0%,
	40% {
		transform: translateY(0);
		opacity: 1;
	}
	80%,
	100% {
		transform: translateY(20px);
		opacity: 0;
	}
}
@keyframes taar-m-bri {
	0%,
	55% {
		transform: translateX(0) skewX(-18deg);
		opacity: 1;
	}
	85%,
	100% {
		transform: translateX(330px) skewX(-18deg);
		opacity: 1;
	}
}
</style>
