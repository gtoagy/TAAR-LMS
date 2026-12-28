<template>
	<!-- La foto grande de Inicio y de En vivo, pegada con dos cintas (o una). -->
	<span
		class="relative block bg-white p-2.5 shadow-[0_14px_30px_rgb(3_18_12/0.32)]"
		:style="{ transform: `rotate(${giro}deg)` }"
	>
		<img
			v-foto-entera
			:src="foto"
			:alt="alt"
			class="taar-foto block w-full object-cover"
			:class="proporcion"
		/>
		<template v-if="cintas === 2">
			<span
				aria-hidden="true"
				class="taar-cinta-grande -left-[1.6rem] -top-1.5 -rotate-[34deg]"
			/>
			<span
				aria-hidden="true"
				class="taar-cinta-grande -right-[1.6rem] -top-1 rotate-[32deg]"
			/>
		</template>
		<span
			v-else
			aria-hidden="true"
			class="taar-cinta-grande -top-3 left-1/2 -translate-x-1/2 -rotate-3"
		/>
	</span>
</template>

<script setup>
import { vFotoEntera } from '@/utils/fotoEntera'

defineProps({
	foto: { type: String, default: null },
	alt: { type: String, default: '' },
	giro: { type: Number, default: -2.5 },
	cintas: { type: Number, default: 2 },
	/** La clase con la proporción de la foto. */
	proporcion: { type: String, default: 'aspect-[5/6]' },
})
</script>
