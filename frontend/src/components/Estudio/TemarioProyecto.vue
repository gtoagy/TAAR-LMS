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
import { Image, ImageUp, Package, Play } from 'lucide-vue-next'
import RenglonesTemario from '@/components/Estudio/RenglonesTemario.vue'
import { pasoActual } from '@/utils/caminoDelProyecto'
import { temarioDe } from '@/utils/temario'

const props = defineProps({
	/** Lo que responde taar_lms.estudio.camino. */
	camino: { type: Object, required: true },
	/** El número de la lección abierta: «2-3». */
	abierto: { type: String, default: '' },
})

const SUYO = {
	intro: () => ({ icono: Play, nombre: __('Introduction') }),
	materiales: () => ({ icono: Package, nombre: __('Materials') }),
	final: () => ({ icono: ImageUp, nombre: __('Your photo') }),
	paso: (r) => ({ nombre: r.corto }),
	otra: (r) => ({ icono: r.video ? Play : Image }),
}
const renglones = computed(() =>
	temarioDe(props.camino, props.abierto).map((r) => ({
		...r,
		...SUYO[r.tipo](r),
	}))
)
</script>
