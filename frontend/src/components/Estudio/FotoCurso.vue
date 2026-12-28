<template>
	<!-- La portada de un curso. No se enseña hasta que está entera
	     (utils/fotoEntera.js); mientras, o si no llega, queda el fondo liso. -->
	<span class="block overflow-hidden bg-surface-gray-2">
		<img
			v-if="src"
			v-foto-entera
			:src="src"
			alt=""
			loading="lazy"
			decoding="async"
			class="taar-foto block size-full object-cover transition-opacity duration-300 motion-reduce:transition-none"
		/>
	</span>
</template>

<script setup>
import { vFotoEntera } from '@/utils/fotoEntera'

defineProps({ src: { type: String, default: '' } })
</script>
