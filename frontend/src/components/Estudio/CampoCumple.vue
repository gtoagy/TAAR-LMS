<template>
	<!-- Día y mes, sin año. El `id` es el de la etiqueta, en el primero. -->
	<span class="grid grid-cols-2 gap-2.5">
		<select
			:id="id"
			v-model="dia"
			class="taar-campo"
			:aria-label="__('Birthday: day')"
		>
			<option value="">{{ __('Day') }}</option>
			<option v-for="d in diasDelMes(mes)" :key="d" :value="d">{{ d }}</option>
		</select>
		<select
			v-model="mes"
			class="taar-campo"
			:aria-label="__('Birthday: month')"
		>
			<option value="">{{ __('Month') }}</option>
			<option v-for="(m, i) in MESES" :key="m" :value="i + 1">{{ m }}</option>
		</select>
	</span>
</template>

<script setup>
import { watch } from 'vue'
import { diasDelMes, MESES } from '@/utils/bienvenida'

defineProps({ id: { type: String, default: undefined } })
const dia = defineModel('dia', { type: [Number, String], default: '' })
const mes = defineModel('mes', { type: [Number, String], default: '' })

// Si cambia a un mes más corto, el día elegido puede dejar de existir.
watch(mes, (m) => {
	if (dia.value > diasDelMes(m)) dia.value = ''
})
</script>
