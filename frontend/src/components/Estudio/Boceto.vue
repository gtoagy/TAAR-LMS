<template>
	<!-- La obra que todavía no existe: la portada dibujada a lápiz. Son dos copias
	     de la misma imagen: la de abajo en gris y la de arriba en negativo y
	     borrosa, fundidas. Donde coinciden queda papel; en los bordes, trazo. -->
	<span
		class="taar-boceto relative isolate block overflow-hidden bg-white"
		aria-hidden="true"
	>
		<img v-foto-entera :src="src" alt="" loading="lazy" />
		<img v-foto-entera :src="src" alt="" loading="lazy" />
	</span>
</template>

<script setup>
import { vFotoEntera } from '@/utils/fotoEntera'

defineProps({ src: { type: String, default: null } })
</script>

<style>
.taar-boceto img {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	object-fit: cover;
}
/* Con el tema delante para ganarle a la regla de fotos oscuras de frappe-ui. */
[data-theme] .taar-boceto img {
	filter: grayscale(1);
}
[data-theme] .taar-boceto img + img {
	filter: grayscale(1) invert(1) blur(3px);
	mix-blend-mode: color-dodge;
}
/* Un velo de papel: es un boceto, no la obra. */
.taar-boceto::after {
	content: '';
	position: absolute;
	inset: 0;
	background: rgb(255 255 254 / 0.35);
}
</style>
