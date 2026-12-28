<template>
	<!-- La cara de alguien, o su inicial. El tamaño lo pone quien lo usa. -->
	<img
		v-if="foto"
		v-foto-entera
		:src="foto"
		alt=""
		class="shrink-0 rounded-full object-cover"
	/>
	<span
		v-else
		aria-hidden="true"
		class="grid shrink-0 place-items-center rounded-full bg-[#c5b7ff] pt-[0.12em] font-[League_Spartan] font-bold leading-none text-[#07181f]"
	>
		{{ (nombre || '?').charAt(0).toUpperCase() }}
	</span>
</template>

<script setup>
import { vFotoEntera } from '@/utils/fotoEntera'

defineProps({
	foto: { type: String, default: '' },
	nombre: { type: String, default: '' },
})
</script>
