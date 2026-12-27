<template>
	<!-- El WhatsApp de soporte dentro de una frase. Mientras no se sabe el enlace
	     queda el texto, que solo ya se entiende. Lo pide quien lo enseña, con
	     `pedirEnlacesDeAyuda`. -->
	<a
		v-if="enlacesDeAyuda.data?.soporte"
		:href="enlacesDeAyuda.data.soporte"
		target="_blank"
		rel="noopener"
		class="taar-foco font-bold text-[var(--taar-acento)] underline"
		><slot
	/></a>
	<span v-else><slot /></span>
</template>

<script setup>
import { enlacesDeAyuda } from '@/utils/ayuda'
</script>
