<template>
	<!-- Lo que se busca a media pintura: primero las fotos de referencia, que además
	     tienen su lección, y luego la lista. -->
	<div>
		<template v-if="referencias.length">
			<h3 class="taar-titulo mb-1 mt-3 text-[1.375rem]">
				{{ __('Reference photos') }}
			</h3>
			<ListaDeLeccion
				v-for="r in referencias"
				:key="r"
				:curso="curso"
				:numero="r"
				completa
			/>
			<h3 class="taar-titulo mb-1 mt-8 text-[1.375rem]">
				{{ __('To paint') }}
			</h3>
		</template>
		<ListaDeLeccion :curso="curso" :numero="numero" />
	</div>
</template>

<script setup>
import ListaDeLeccion from '@/components/Estudio/ListaDeLeccion.vue'

defineProps({
	curso: { type: String, required: true },
	/** El número de la lección con la lista: «1-2». */
	numero: { type: String, required: true },
	/** Los de las lecciones con las fotos de referencia. */
	referencias: { type: Array, default: () => [] },
})
</script>
