<template>
	<!-- Una obra en la pared. Si su foto no abre (un HEIC, un archivo borrado) se
	     enseña la portada: un hueco roto en la pared es peor. -->
	<component
		:is="ruta ? RouterLink : 'span'"
		:to="ruta || undefined"
		class="taar-polaroid taar-foco"
		:style="{ transform: `rotate(${giro}deg)` }"
	>
		<span
			v-if="boceto"
			class="block border-2 border-dashed border-[#a9a899] p-3"
		>
			<Boceto :src="portada" class="aspect-square rounded-full" />
		</span>
		<img
			v-else
			v-foto-entera
			:src="fallo ? portada : foto || portada"
			:alt="alt"
			class="taar-foto aspect-square"
			loading="lazy"
			@sinfoto="fallo = true"
		/>
		<slot />
		<span
			aria-hidden="true"
			class="taar-cinta"
			:style="{ transform: `translateX(-50%) rotate(${giro * -2.2}deg)` }"
		/>
	</component>
</template>

<script setup>
import { ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import Boceto from '@/components/Estudio/Boceto.vue'
import { vFotoEntera } from '@/utils/fotoEntera'

const props = defineProps({
	foto: { type: String, default: null },
	portada: { type: String, default: null },
	alt: { type: String, default: '' },
	giro: { type: Number, default: -1.6 },
	ruta: { type: Object, default: null },
	boceto: { type: Boolean, default: false },
})

const fallo = ref(false)
watch(
	() => props.foto,
	() => (fallo.value = false),
)
</script>
