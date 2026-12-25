<template>
	<!-- El encabezado de las pantallas que se abren desde otra: volver y su nombre. -->
	<header class="flex min-h-11 items-center gap-3.5">
		<router-link
			:to="volver"
			class="taar-foco taar-redondo"
			:aria-label="__('Back')"
		>
			<ChevronLeft class="size-5" :stroke-width="1.7" aria-hidden="true" />
		</router-link>
		<h1 class="taar-titulo min-w-0 flex-1 text-[1.875rem] sm:text-[2.625rem]">
			{{ titulo }}
		</h1>
		<slot />
	</header>
</template>

<script setup>
import { ChevronLeft } from 'lucide-vue-next'

defineProps({
	titulo: { type: String, required: true },
	volver: { type: Object, required: true },
})
</script>
