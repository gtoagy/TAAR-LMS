<template>
	<!-- Cuatro fotos de Tan pintando que van cayendo una sobre otra. -->
	<div class="taar-montaje" role="img" :aria-label="__('Tan painting')">
		<span v-for="(f, i) in FOTOS" :key="i" class="taar-foto-cae" :style="f.en">
			<img v-foto-entera :src="f.src" alt="" class="taar-foto" />
		</span>
	</div>
</template>

<script setup>
import noche from '@/assets/bienvenida/pinta-noche.webp'
import nube from '@/assets/bienvenida/cuadro-nube.webp'
import perro from '@/assets/bienvenida/pinta-perro.webp'
import retrato from '@/assets/bienvenida/pinta-retrato.webp'
import { vFotoEntera } from '@/utils/fotoEntera'

const FOTOS = [
	{ src: noche, en: { '--x': 0, '--y': 6, '--giro': '-7deg' } },
	{ src: retrato, en: { '--x': 72, '--y': 0, '--giro': '5deg' } },
	{ src: nube, en: { '--x': 8, '--y': 44, '--giro': '-3deg' } },
	{ src: perro, en: { '--x': 62, '--y': 50, '--giro': '3deg' } },
]
</script>

<style scoped>
.taar-montaje {
	--u: 1px;
	position: relative;
	width: calc(284 * var(--u));
	max-width: 100%;
	height: calc(238 * var(--u));
}
@media (max-width: 1023px) and (max-height: 740px) {
	.taar-montaje {
		--u: 0.8px;
	}
}
@media (min-width: 1024px) {
	.taar-montaje {
		--u: 1.65px;
	}
}
.taar-foto-cae {
	position: absolute;
	left: calc(var(--x) * var(--u));
	top: calc(var(--y) * var(--u));
	width: calc(212 * var(--u));
	padding: calc(8 * var(--u)) calc(8 * var(--u)) calc(22 * var(--u));
	background: #fff;
	box-shadow: 0 8px 20px rgb(3 18 12 / 0.22);
	transform: rotate(var(--giro));
	animation: 12s cubic-bezier(0.2, 0.9, 0.3, 1.1) infinite both;
}
.taar-foto-cae img {
	display: block;
	width: 100%;
	height: calc(147 * var(--u));
	object-fit: cover;
}
.taar-foto-cae:nth-child(1) {
	animation-name: cae-1;
}
.taar-foto-cae:nth-child(2) {
	animation-name: cae-2;
}
.taar-foto-cae:nth-child(3) {
	animation-name: cae-3;
}
.taar-foto-cae:nth-child(4) {
	animation-name: cae-4;
}
/* Caen por turnos y se van juntas: por eso cada una lleva sus tiempos. */
@keyframes cae-1 {
	0%,
	1% {
		opacity: 0;
		transform: translateY(-70px) rotate(7deg) scale(1.12);
	}
	6%,
	93% {
		opacity: 1;
		transform: rotate(var(--giro));
	}
	97%,
	100% {
		opacity: 0;
		transform: rotate(var(--giro));
	}
}
@keyframes cae-2 {
	0%,
	18% {
		opacity: 0;
		transform: translateY(-70px) rotate(19deg) scale(1.12);
	}
	23%,
	93% {
		opacity: 1;
		transform: rotate(var(--giro));
	}
	97%,
	100% {
		opacity: 0;
		transform: rotate(var(--giro));
	}
}
@keyframes cae-3 {
	0%,
	35% {
		opacity: 0;
		transform: translateY(-70px) rotate(11deg) scale(1.12);
	}
	40%,
	93% {
		opacity: 1;
		transform: rotate(var(--giro));
	}
	97%,
	100% {
		opacity: 0;
		transform: rotate(var(--giro));
	}
}
@keyframes cae-4 {
	0%,
	52% {
		opacity: 0;
		transform: translateY(-70px) rotate(17deg) scale(1.12);
	}
	57%,
	93% {
		opacity: 1;
		transform: rotate(var(--giro));
	}
	97%,
	100% {
		opacity: 0;
		transform: rotate(var(--giro));
	}
}
@media (prefers-reduced-motion: reduce) {
	.taar-foto-cae {
		animation: none;
	}
}
</style>
