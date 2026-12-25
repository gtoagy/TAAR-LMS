<template>
	<!-- Una forma de comprar. La amarilla es la que recomendamos. -->
	<section
		class="flex flex-col rounded-[1.125rem] p-5"
		:class="
			destacada
				? 'bg-[#fffa75] text-[#07181f]'
				: 'border border-[var(--taar-linea)] bg-[var(--taar-tarjeta)] text-ink-gray-9'
		"
	>
		<h2 class="taar-titulo !text-current text-[1.5rem]">{{ titulo }}</h2>
		<p v-if="detalle" class="mt-1.5 text-[1rem] leading-snug opacity-90">
			{{ detalle }}
		</p>
		<p v-if="precio" class="mt-3 text-[1.375rem] font-bold leading-tight">
			{{ precio }}
			<span v-if="cada" class="text-[1rem] font-medium">{{ cada }}</span>
		</p>
		<ul
			v-if="incluye.length"
			class="mt-3.5 grid gap-2.5 text-[1rem] leading-snug"
		>
			<li v-for="i in incluye" :key="i" class="flex items-start gap-3">
				<Check
					class="mt-0.5 size-[1.125rem] shrink-0"
					:class="destacada ? 'text-[#4b4ac0]' : 'text-[var(--taar-acento)]'"
					:stroke-width="2.2"
					aria-hidden="true"
				/>
				{{ i }}
			</li>
		</ul>
		<div class="mt-auto pt-4">
			<component
				:is="ruta ? 'router-link' : 'a'"
				:to="ruta || undefined"
				:href="href || undefined"
				class="taar-boton"
				:class="{ 'taar-boton-claro': !destacada }"
			>
				{{ boton }}
			</component>
			<button
				v-if="detalles"
				type="button"
				class="taar-foco mx-auto -mb-3 mt-1 flex min-h-11 items-center px-2 text-[0.9375rem] font-bold underline"
				:class="destacada ? 'text-current' : 'text-[var(--taar-acento)]'"
				@click="$emit('detalles')"
			>
				{{ __('See everything it includes') }}
			</button>
		</div>
	</section>
</template>

<script setup>
import { Check } from 'lucide-vue-next'

defineProps({
	titulo: { type: String, required: true },
	detalle: { type: String, default: '' },
	precio: { type: String, default: '' },
	cada: { type: String, default: '' },
	incluye: { type: Array, default: () => [] },
	boton: { type: String, required: true },
	href: { type: String, default: '' },
	ruta: { type: Object, default: null },
	destacada: { type: Boolean, default: false },
	/** Pinta el enlace que abre todo lo que incluye (HojaIncluye.vue). */
	detalles: { type: Boolean, default: false },
})
defineEmits(['detalles'])
</script>
