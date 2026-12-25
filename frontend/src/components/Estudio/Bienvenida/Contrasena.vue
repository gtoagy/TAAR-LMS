<template>
	<Campo :etiqueta="__('Password')" :ayuda="ayuda">
		<template #default="{ id }">
			<span class="relative block">
				<input
					:id="id"
					v-model="valor"
					:type="ver ? 'text' : 'password'"
					:autocomplete="nueva ? 'new-password' : 'current-password'"
					autocapitalize="none"
					class="taar-campo pe-14"
				/>
				<button
					type="button"
					class="taar-foco absolute inset-y-1 end-1 grid w-11 place-items-center rounded-xl text-ink-gray-9"
					:aria-label="ver ? __('Hide password') : __('Show password')"
					@click="ver = !ver"
				>
					<component :is="ver ? EyeOff : Eye" class="size-5" />
				</button>
			</span>
		</template>
	</Campo>
</template>

<script setup>
import { ref } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'
import Campo from '@/components/Estudio/Campo.vue'

defineProps({
	ayuda: { type: String, default: '' },
	nueva: { type: Boolean, default: false },
})
const valor = defineModel({ type: String, default: '' })
const ver = ref(false)
</script>
