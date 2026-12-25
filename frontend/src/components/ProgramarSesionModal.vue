<!--
	Programar una sesión en vivo de la escuela, o editar la que se pase en `original`.

	La reunión se crea de verdad al guardar, el enlace no se pega a mano: desde el
	8-nov-2026 en Google Meet, y en Zoom solo si no hay cuenta de Meet conectada.
	Cuál toca y quién puede programar lo dice el servidor (taar_lms.envivo).
-->
<template>
	<Hoja
		v-model="show"
		:titulo="original ? __('Edit the session') : __('New session')"
	>
		<form class="grid gap-5 pb-2 pt-3" @submit.prevent="guardar">
			<Campo v-slot="{ id }" :etiqueta="__('Title')">
				<input
					:id="id"
					v-model.trim="sesion.titulo"
					required
					maxlength="140"
					class="taar-campo"
				/>
			</Campo>
			<div class="grid grid-cols-2 gap-3">
				<Campo v-slot="{ id }" :etiqueta="__('Date')">
					<input
						:id="id"
						v-model="sesion.fecha"
						type="date"
						required
						class="taar-campo"
					/>
				</Campo>
				<Campo v-slot="{ id }" :etiqueta="__('Time')">
					<input
						:id="id"
						v-model="sesion.hora"
						type="time"
						required
						class="taar-campo"
					/>
				</Campo>
			</div>
			<Campo v-slot="{ id }" :etiqueta="__('Duration')">
				<select :id="id" v-model.number="sesion.minutos" class="taar-campo">
					<option v-for="d in duraciones" :key="d" :value="d">
						{{ duracionEscrita(d) }}
					</option>
				</select>
			</Campo>
			<Campo v-slot="{ id }" :etiqueta="__('What you will see')" opcional>
				<textarea
					:id="id"
					v-model.trim="sesion.descripcion"
					rows="3"
					class="taar-campo"
				/>
			</Campo>
			<p class="text-[0.9375rem] leading-normal text-ink-gray-6">
				{{ __('{0} time.').format(nombreDeZona(sesion.zona)) }}
				{{
					original
						? __(
								'If you change the date or time, the {0} meeting moves with it.',
							).format(original.proveedor || proveedor)
						: __(
								'The meeting is created by itself in {0} and the link shows up 15 minutes before.',
							).format(proveedor)
				}}
			</p>
			<button type="submit" class="taar-boton" :disabled="enviar.loading">
				{{ original ? __('Save changes') : __('Schedule session') }}
			</button>
		</form>
	</Hoja>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { createResource, toast } from 'frappe-ui'
import Campo from '@/components/Estudio/Campo.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import {
	nombreDeZona,
	refrescarSesiones,
	sesionesEnVivo,
	zonaDeLaEscuela,
} from '@/utils/envivo'

const show = defineModel()
const props = defineProps({
	/** La sesión tal como la pinta su tarjeta. Si llega, se edita esa. */
	original: { type: Object, default: null },
})

const proveedor = computed(
	() => sesionesEnVivo.data?.proveedor || 'Google Meet',
)

// `inicio` viene en la zona de la sesión («2026-09-30T17:00:00-06:00»), así que la
// fecha y la hora se leen tal cual del texto: pasarlas por `Date` las convertiría
// a la hora de quien edita, y guardaría otra.
const inicio = props.original?.inicio || ''
const sesion = reactive({
	titulo: props.original?.titulo || __('Paint live with Tan'),
	fecha: inicio.slice(0, 10),
	hora: inicio.slice(11, 16),
	minutos: props.original?.minutos || 90,
	zona: props.original?.zona || zonaDeLaEscuela(),
	descripcion: props.original?.descripcion || '',
})

const duraciones = computed(() =>
	[...new Set([30, 45, 60, 90, 120, 180, props.original?.minutos || 90])].sort(
		(a, b) => a - b,
	),
)
const duracionEscrita = (minutos) => {
	if (minutos === 60) return __('1 hour')
	if (minutos === 90) return __('1 hour and a half')
	return minutos % 60
		? __('{0} minutes').format(minutos)
		: __('{0} hours').format(minutos / 60)
}

const enviar = createResource({
	url: props.original
		? 'taar_lms.envivo.editar_sesion'
		: 'taar_lms.envivo.crear_sesion',
})

/** Los campos obligatorios los pide el formulario antes: guardar crea una reunión de verdad. */
function guardar() {
	if (enviar.loading) return
	enviar.submit(
		props.original
			? { nombre: props.original.nombre, ...sesion }
			: { ...sesion, grabar: 'No Recording' },
		{
			onSuccess() {
				refrescarSesiones()
				toast.success(
					props.original ? __('Session updated.') : __('Session scheduled.'),
				)
				show.value = false
			},
			onError(err) {
				toast.error(
					err.messages?.[0] || err.message || __('The session was not saved.'),
				)
			},
		},
	)
}
</script>
