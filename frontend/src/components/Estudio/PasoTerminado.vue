<template>
	<Teleport to="body">
		<section
			role="dialog"
			aria-modal="true"
			aria-labelledby="taar-paso-terminado"
			class="taar-bajo-borde fixed inset-0 z-50 overflow-y-auto bg-surface-base text-ink-gray-9"
			@keydown.esc="$emit('cerrar')"
		>
			<div
				class="mx-auto flex min-h-full max-w-md flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6"
			>
				<Salpicadura :orden="orden" />

				<h1
					id="taar-paso-terminado"
					class="taar-titulo text-center text-[2.75rem] sm:text-[3.125rem]"
				>
					{{
						faltan
							? __('Step {0} done!').format(orden + 1)
							: __('You painted it all!')
					}}
				</h1>
				<p
					class="mb-6 mt-3 text-center text-[1.125rem] leading-snug text-ink-gray-7"
				>
					{{
						__('You have filled {0} of {1} spots').format(hechos, pasos.length)
					}}
				</p>
				<PasosPintados :pasos="pasos" />

				<div class="mt-auto grid gap-1.5 pt-8">
					<button
						ref="boton"
						type="button"
						class="taar-boton"
						@click="$emit('seguir')"
					>
						{{ siguiente }}
					</button>
					<button
						type="button"
						class="taar-foco min-h-[3.25rem] rounded-full text-[1rem] font-bold text-ink-gray-9"
						@click="$emit('terminar')"
					>
						{{ __('That is all for today') }}
					</button>
				</div>
			</div>
		</section>
	</Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import PasosPintados from '@/components/Estudio/PasosPintados.vue'
import Salpicadura from '@/components/Estudio/Salpicadura.vue'

const props = defineProps({
	pasos: { type: Array, required: true },
	/** El lugar del paso que se acaba de terminar. */
	orden: { type: Number, required: true },
	/** Lo que dice el botón: a dónde sigue. */
	siguiente: { type: String, required: true },
})
defineEmits(['seguir', 'terminar', 'cerrar'])

const hechos = computed(() => props.pasos.filter((p) => p.hecho).length)
const faltan = computed(() => props.pasos.length - hechos.value)

const boton = ref(null)
onMounted(() => {
	document.body.style.overflow = 'hidden'
	boton.value?.focus({ preventScroll: true })
})
onBeforeUnmount(() => {
	document.body.style.overflow = ''
})
</script>
