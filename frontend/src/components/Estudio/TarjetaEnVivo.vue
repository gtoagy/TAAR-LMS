<template>
	<router-link
		:to="rutaDelEnVivo"
		class="taar-foco flex items-center gap-3.5 rounded-[0.875rem] bg-[#c5b7ff] p-3.5 text-[#07181f]"
	>
		<img
			v-foto-entera
			src="@/assets/tan-en-vivo.webp"
			alt=""
			loading="lazy"
			class="taar-foto size-[3.75rem] shrink-0 rounded-full object-cover"
			style="object-position: 52% 30%"
		/>
		<span class="min-w-0 flex-1">
			<strong class="block text-[1rem] font-bold leading-tight">
				{{ abierta ? __('Live now') : __('Paint live with Tan') }}
			</strong>
			<span class="mt-1 block text-[0.875rem] leading-snug">
				{{
					abierta && entraAlEnVivo
						? __('Come in, we already started')
						: fechaDeTarjeta(sesion)
				}}
				<strong v-if="!entraAlEnVivo" class="mt-0.5 block font-bold">{{
					__('It comes with the membership')
				}}</strong>
			</span>
		</span>
		<ArrowRight
			class="size-5 shrink-0"
			:stroke-width="1.8"
			aria-hidden="true"
		/>
	</router-link>
</template>

<script setup>
import { computed } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import {
	entraAlEnVivo,
	estaAbierta,
	fechaDeTarjeta,
	rutaDelEnVivo,
} from '@/utils/envivo'
import { vFotoEntera } from '@/utils/fotoEntera'

const props = defineProps({ sesion: { type: Object, required: true } })
const abierta = computed(() => estaAbierta(props.sesion))
</script>
