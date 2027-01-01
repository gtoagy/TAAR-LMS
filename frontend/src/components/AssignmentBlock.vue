<template>
	<!-- Una tarea dentro de la lección (utils/assignment.js). -->
	<Assignment
		:assignmentID="assignment"
		:submissionName="nombre"
		:showTitle="false"
		@entregada="(nueva) => (nombre = nueva)"
	/>
</template>

<script setup>
import { ref } from 'vue'
import Assignment from '@/components/Assignment.vue'

const props = defineProps({
	assignment: { type: String, required: true },
	entrega: { type: String, default: 'new' },
})
const nombre = ref(props.entrega)
</script>
