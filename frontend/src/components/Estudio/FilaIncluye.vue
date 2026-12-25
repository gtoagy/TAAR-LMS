<template>
	<li
		class="flex items-center gap-3.5 border-b border-[var(--taar-linea)] py-3"
	>
		<FotoCurso
			v-if="foto"
			:src="foto"
			class="size-[3.625rem] shrink-0 rounded-[0.625rem]"
		/>
		<span
			v-else
			class="grid size-[3.625rem] shrink-0 place-items-center rounded-[0.625rem] bg-[var(--taar-suave)] text-[var(--taar-acento)]"
		>
			<component
				:is="ICONOS[icono]"
				class="size-6"
				:stroke-width="1.7"
				aria-hidden="true"
			/>
		</span>
		<span class="min-w-0 flex-1">
			<strong class="block text-[1.0625rem] font-bold leading-tight">{{
				titulo
			}}</strong>
			<span
				v-if="detalle"
				class="mt-1 block text-[0.9375rem] leading-snug text-ink-gray-6"
				>{{ detalle }}</span
			>
		</span>
	</li>
</template>

<script setup>
import { BookOpen, Paintbrush, Users } from 'lucide-vue-next'
import FotoCurso from '@/components/Estudio/FotoCurso.vue'

const ICONOS = { BookOpen, Paintbrush, Users }
defineProps({
	foto: { type: String, default: '' },
	icono: { type: String, default: 'BookOpen' },
	titulo: { type: String, required: true },
	detalle: { type: String, default: '' },
})
</script>
