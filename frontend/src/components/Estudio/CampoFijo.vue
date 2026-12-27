<template>
	<!-- Un dato que se ve pero no se edita. Es un campo de solo lectura y no un
	     texto: así se puede copiar y el lector de pantalla dice que está fijo. -->
	<span class="relative block">
		<input
			:id="id"
			:value="valor"
			readonly
			class="taar-campo text-ellipsis !border-transparent !bg-surface-gray-2 !pe-12 !text-ink-gray-7"
		/>
		<Lock
			class="pointer-events-none absolute end-4 top-1/2 size-5 -translate-y-1/2 text-ink-gray-6"
			:stroke-width="1.7"
			aria-hidden="true"
		/>
	</span>
</template>

<script setup>
import { Lock } from 'lucide-vue-next'

defineProps({
	id: { type: String, default: undefined },
	valor: { type: String, default: '' },
})
</script>
