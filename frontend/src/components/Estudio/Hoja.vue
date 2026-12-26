<template>
	<!-- Una hoja que sube desde abajo. Se cierra con la X, con el velo o con Esc.
	     Velo y hoja van en el mismo nivel: la que se abre encima tapa a la de abajo.
	     En `pie` va el botón que se queda a la vista mientras se baja. -->
	<Teleport :to="donde">
		<Transition name="taar-hoja-velo">
			<div
				v-if="modelValue"
				class="fixed inset-0 z-50 bg-black/50"
				@click="cerrar"
			/>
		</Transition>
		<Transition name="taar-hoja">
			<section
				v-if="modelValue"
				role="dialog"
				aria-modal="true"
				:aria-label="titulo"
				class="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85dvh] max-w-xl flex-col rounded-t-[1.5rem] bg-surface-base text-ink-gray-9"
				@keydown.esc="cerrar"
			>
				<header class="flex items-center justify-between gap-3 px-5 pb-2 pt-5">
					<h2 class="taar-titulo text-[1.75rem]">{{ titulo }}</h2>
					<button
						ref="botonCerrar"
						type="button"
						class="taar-foco taar-redondo"
						:aria-label="__('Close')"
						@click="cerrar"
					>
						<X class="size-5" :stroke-width="1.7" aria-hidden="true" />
					</button>
				</header>
				<div
					class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
				>
					<slot />
				</div>
				<footer
					v-if="$slots.pie"
					class="border-t border-[var(--taar-linea)] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3.5"
				>
					<slot name="pie" />
				</footer>
			</section>
		</Transition>
	</Teleport>
</template>

<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
	modelValue: { type: Boolean, default: false },
	titulo: { type: String, required: true },
	// En pantalla completa solo se ve lo que está dentro del video.
	donde: { type: [String, Object], default: 'body' },
})
const emit = defineEmits(['update:modelValue'])
const cerrar = () => emit('update:modelValue', false)

// Con una hoja sobre otra, cerrar la de arriba no suelta la página.
let contada = false
const contar = (si) => {
	if (si === contada) return
	contada = si
	abiertas += si ? 1 : -1
	document.body.style.overflow = abiertas ? 'hidden' : ''
}

const botonCerrar = ref(null)
let desde = null
watch(
	() => props.modelValue,
	async (abierta) => {
		contar(abierta)
		if (abierta) {
			desde = document.activeElement
			await nextTick()
			botonCerrar.value?.focus()
		} else desde?.focus?.()
	},
)
onBeforeUnmount(() => contar(false))
</script>

<script>
let abiertas = 0
</script>

<style>
.taar-hoja-enter-active,
.taar-hoja-leave-active {
	transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.taar-hoja-enter-from,
.taar-hoja-leave-to {
	transform: translateY(100%);
}
.taar-hoja-velo-enter-active,
.taar-hoja-velo-leave-active {
	transition: opacity 0.25s ease;
}
.taar-hoja-velo-enter-from,
.taar-hoja-velo-leave-to {
	opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
	.taar-hoja-enter-active,
	.taar-hoja-leave-active {
		transition: none;
	}
}
</style>
