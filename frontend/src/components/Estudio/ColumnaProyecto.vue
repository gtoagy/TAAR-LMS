<template>
	<!-- Lo que acompaña al video en pantalla ancha: la sesión y el temario, siempre a
	     la vista. Los materiales van en su botón: abiertos aquí, lo empujaban dos
	     pantallas abajo. -->
	<div class="grid grid-cols-[minmax(0,1fr)] gap-7 text-ink-gray-9">
		<router-link
			v-if="sesion"
			:to="rutaDelEnVivo"
			class="taar-foco taar-tarjeta flex min-h-14 items-center gap-3.5 px-4 py-2.5 text-[0.9375rem] leading-snug"
		>
			<Video
				class="size-[1.375rem] shrink-0 text-[var(--taar-acento)]"
				:stroke-width="1.7"
				aria-hidden="true"
			/>
			<strong v-if="estaAbierta(sesion) && entraAlEnVivo" class="flex-1">{{
				__('Live now')
			}}</strong>
			<span v-else class="min-w-0 flex-1">
				<strong class="block">{{ __('Live') }}:</strong>
				{{ fechaDeRenglon(sesion) }}
				<span
					v-if="!entraAlEnVivo"
					class="block text-[0.875rem] font-semibold text-[var(--taar-acento)]"
				>
					{{ __('It comes with the membership') }}
				</span>
			</span>
			<ChevronRight
				class="size-[1.125rem] shrink-0 text-ink-gray-6"
				aria-hidden="true"
			/>
		</router-link>

		<section>
			<h2 class="taar-titulo mb-2 text-[1.375rem]">{{ __('Lessons') }}</h2>
			<TemarioProyecto :camino="camino" :abierto="abierto" />
		</section>
	</div>
</template>

<script setup>
import { ChevronRight, Video } from 'lucide-vue-next'
import TemarioProyecto from '@/components/Estudio/TemarioProyecto.vue'
import {
	entraAlEnVivo,
	estaAbierta,
	fechaDeRenglon,
	rutaDelEnVivo,
} from '@/utils/envivo'

defineProps({
	camino: { type: Object, required: true },
	abierto: { type: String, default: '' },
	sesion: { type: Object, default: null },
})
</script>
