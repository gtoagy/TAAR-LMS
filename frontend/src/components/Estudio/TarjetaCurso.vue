<template>
	<!-- Un curso en la cuadrícula de quien todavía no tiene la membresía. -->
	<router-link
		:to="ruta || { name: 'CourseDetail', params: { courseName: curso.curso } }"
		class="taar-foco flex min-w-0 flex-col items-start gap-2.5 rounded-[0.875rem] text-ink-gray-9"
	>
		<FotoCurso
			:src="curso.portada"
			class="aspect-[4/3] w-full rounded-[0.875rem]"
		/>
		<strong class="text-[1.0625rem] font-bold leading-tight">{{
			curso.corto
		}}</strong>
		<slot />
	</router-link>
</template>

<script setup>
import FotoCurso from '@/components/Estudio/FotoCurso.vue'

defineProps({
	curso: { type: Object, required: true },
	ruta: { type: Object, default: null },
})
</script>
