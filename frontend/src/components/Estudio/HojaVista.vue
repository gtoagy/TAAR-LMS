<template>
	<!-- Con qué estudiante mirar la escuela (utils/vistaEstudiante.js). -->
	<Hoja v-model="eligiendoVista" :titulo="__('View as a student')">
		<p class="text-[1rem] text-ink-gray-6">
			{{
				__(
					'You will see the school with a test account. Nothing you do there changes yours.',
				)
			}}
		</p>
		<ul class="mt-3">
			<FilaYo
				v-for="(t, tipo) in TIPOS"
				:key="tipo"
				:icono="ICONOS[tipo]"
				:titulo="__(t.nombre)"
				:detalle="__(t.detalle)"
				:accion="() => entrar(tipo)"
			>
				<LoadingIndicator
					v-if="entrando === tipo"
					class="size-5 shrink-0 text-ink-gray-5"
				/>
			</FilaYo>
		</ul>
		<label
			class="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-[1rem] text-ink-gray-9"
		>
			<input
				v-model="deCero"
				type="checkbox"
				class="taar-foco size-5 rounded border-[var(--taar-linea)] text-[var(--taar-primary)]"
			/>
			{{ __('Erase their progress and start over') }}
		</label>
	</Hoja>
</template>

<script setup>
import { ref } from 'vue'
import { LoadingIndicator, toast } from 'frappe-ui'
import FilaYo from '@/components/Estudio/FilaYo.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import {
	eligiendoVista,
	TIPOS,
	verComoEstudiante,
} from '@/utils/vistaEstudiante'

const ICONOS = {
	mensual: 'CalendarDays',
	anual: 'CalendarCheck',
	suelto: 'BookOpen',
	nuevo: 'Lock',
}
const deCero = ref(false)
const entrando = ref('')

const entrar = async (tipo) => {
	if (entrando.value) return
	entrando.value = tipo
	try {
		await verComoEstudiante(tipo, deCero.value)
	} catch {
		entrando.value = ''
		toast.error(__('The student view could not be opened'))
	}
}
</script>
