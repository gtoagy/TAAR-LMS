<template>
	<!-- Todas las lecciones de un proyecto. Las que no se pintan no cuentan como paso. -->
	<RenglonesTemario
		:curso="camino.curso"
		:renglones="renglones"
		:abierto="abierto"
		:actual="pasoActual(camino.pasos)"
	/>
</template>

<script setup>
import { computed } from 'vue'
import RenglonesTemario from '@/components/Estudio/RenglonesTemario.vue'
import { pasoActual } from '@/utils/caminoDelProyecto'
import { iconoDe } from '@/utils/iconosDeLeccion'
import { temarioDe } from '@/utils/temario'

const props = defineProps({
	/** Lo que responde taar_lms.estudio.camino. */
	camino: { type: Object, required: true },
	/** El número de la lección abierta: «2-3». */
	abierto: { type: String, default: '' },
})

const NOMBRES = {
	intro: () => __('Introduction'),
	materiales: () => __('Materials'),
	final: () => __('Your photo'),
	paso: (r) => r.corto,
}
const renglones = computed(() =>
	temarioDe(props.camino, props.abierto).map((r) => ({
		...r,
		icono: iconoDe(r),
		nombre: NOMBRES[r.tipo]?.(r) || r.nombre,
	})),
)
</script>
