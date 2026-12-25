<template>
	<!-- Un campo con su etiqueta. El control va en el slot, con la clase
	     `taar-campo` y el `id` que recibe. -->
	<div class="min-w-0">
		<label
			:for="id"
			class="mb-2 block !text-[0.9375rem] !font-semibold !text-ink-gray-9"
		>
			{{ etiqueta }}
			<span v-if="opcional" class="font-normal text-ink-gray-6"
				>({{ __('optional') }})</span
			>
		</label>
		<slot :id="id" />
		<p v-if="ayuda" class="mt-2 text-[0.875rem] leading-snug text-ink-gray-6">
			{{ ayuda }}
		</p>
	</div>
</template>

<script setup>
import { useId } from 'vue'

defineProps({
	etiqueta: { type: String, required: true },
	opcional: { type: Boolean, default: false },
	ayuda: { type: String, default: '' },
})
const id = useId()
</script>
