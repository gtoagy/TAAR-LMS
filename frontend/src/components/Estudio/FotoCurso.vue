<template>
	<!-- La portada de un curso. En el celular la descarga a veces se corta y Safari
	     deja la foto a medias para siempre, sin reintentar. Aquí no se enseña hasta
	     que está entera, y si falla se vuelve a pedir una vez. Si tampoco llega,
	     queda el fondo liso del hueco. -->
	<span class="block overflow-hidden bg-surface-gray-2">
		<img
			v-if="src && intento < 2"
			:key="direccion"
			:src="direccion"
			alt=""
			loading="lazy"
			decoding="async"
			class="taar-foto block size-full object-cover transition-opacity duration-300 motion-reduce:transition-none"
			:class="entera ? 'opacity-100' : 'opacity-0'"
			@load="entera = true"
			@error="fallo"
		/>
	</span>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({ src: { type: String, default: '' } })

const intento = ref(0)
const entera = ref(false)

// El reintento va a otra dirección: si no, el navegador puede devolver la copia
// rota que guardó.
const direccion = computed(() =>
	intento.value
		? `${props.src}${props.src.includes('?') ? '&' : '?'}reintento=${Date.now()}`
		: props.src,
)

function fallo() {
	entera.value = false
	intento.value += 1
}

watch(
	() => props.src,
	() => {
		intento.value = 0
		entera.value = false
	},
)
</script>
