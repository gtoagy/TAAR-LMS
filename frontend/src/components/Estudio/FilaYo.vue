<template>
	<li class="border-b border-[var(--taar-linea)]">
		<component
			:is="etiqueta"
			v-bind="atributos"
			class="taar-foco flex min-h-[3.75rem] w-full items-center gap-3.5 py-2.5 text-start text-ink-gray-9"
		>
			<component
				:is="typeof icono === 'string' ? icons[icono] : icono"
				aria-hidden="true"
				class="size-[1.375rem] shrink-0 text-[var(--taar-acento)]"
				:stroke-width="1.7"
			/>
			<span class="min-w-0 flex-1">
				<strong class="block text-[1rem] font-bold leading-tight">{{
					titulo
				}}</strong>
				<span
					v-if="detalle"
					class="mt-0.5 block text-[0.875rem] leading-snug text-ink-gray-6"
				>
					{{ detalle }}
				</span>
			</span>
			<slot>
				<ChevronRight
					v-if="flecha"
					aria-hidden="true"
					class="size-[1.125rem] shrink-0 text-ink-gray-6"
				/>
			</slot>
		</component>
	</li>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import * as icons from 'lucide-vue-next'
import { ChevronRight } from 'lucide-vue-next'

/**
 * Un renglón de la lista de «Yo». Con `ruta` es un enlace de la app; con `href`,
 * uno que sale de ella; con `accion`, un botón; sin nada, solo un renglón.
 */
const props = defineProps({
	icono: { type: [String, Object, Function], required: true },
	titulo: { type: String, required: true },
	detalle: { type: String, default: '' },
	ruta: { type: Object, default: null },
	href: { type: String, default: '' },
	accion: { type: Function, default: null },
	flecha: { type: Boolean, default: true },
})

const etiqueta = computed(() => {
	if (props.ruta) return RouterLink
	if (props.href) return 'a'
	return props.accion ? 'button' : 'div'
})
const atributos = computed(() => {
	if (props.ruta) return { to: props.ruta }
	if (props.href)
		return props.href.startsWith('http')
			? { href: props.href, target: '_blank', rel: 'noopener' }
			: { href: props.href }
	return props.accion ? { type: 'button', onClick: props.accion } : {}
})
</script>
