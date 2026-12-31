<template>
	<!-- La lada y el número, cada uno en su casilla. La lada se propone por el país
	     pero se puede cambiar: hay quien vive en uno y conserva el número de otro. -->
	<span class="flex gap-2.5">
		<input
			v-model="lada"
			type="tel"
			autocomplete="tel-country-code"
			placeholder="+00"
			maxlength="5"
			:aria-label="__('Country code')"
			class="taar-campo !w-[4.75rem] shrink-0 !px-2 text-center"
			@input="avisar"
		/>
		<input
			:id="id"
			v-model="local"
			type="tel"
			autocomplete="tel-national"
			class="taar-campo"
			@input="avisar"
		/>
	</span>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ladaDe, partirCelular, unirCelular } from '@/utils/celular'

const props = defineProps({
	id: { type: String, default: undefined },
	pais: { type: String, default: '' },
	prefijos: { type: Object, default: () => ({}) },
})
const modelo = defineModel({ type: String, default: '' })

const lada = ref('')
const local = ref('')
const avisar = () => (modelo.value = unirCelular(lada.value, local.value))

watch(
	modelo,
	(valor) => {
		if (valor === unirCelular(lada.value, local.value)) return
		const partes = partirCelular(valor, props.prefijos)
		lada.value = partes.lada
		local.value = partes.local
	},
	{ immediate: true },
)
// Solo mientras no haya número: mudarse de país no cambia el que ya se tiene.
watch(
	() => props.pais,
	(pais) => {
		if (!local.value) lada.value = ladaDe(pais, props.prefijos)
	},
	{ immediate: true },
)
</script>
