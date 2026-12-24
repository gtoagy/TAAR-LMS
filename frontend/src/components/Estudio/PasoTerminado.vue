<template>
	<Teleport to="body">
		<section
			role="dialog"
			aria-modal="true"
			aria-labelledby="taar-paso-terminado"
			class="fixed inset-0 z-50 overflow-y-auto bg-surface-base text-ink-gray-9"
			@keydown.esc="$emit('cerrar')"
		>
			<div
				class="mx-auto flex min-h-full max-w-md flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6"
			>
				<div
					class="relative mx-auto h-[min(23rem,46dvh)] w-full"
					aria-hidden="true"
				>
					<span
						v-for="(s, i) in SALPICADURAS"
						:key="i"
						class="taar-salpica absolute"
						:style="{
							left: `${s[0]}%`,
							top: `${s[1]}%`,
							animationDelay: `${0.15 + (i % 5) * 0.05}s`,
						}"
					>
						<Mancha :orden="i" estado="hecho" :lado="s[2]" mini />
					</span>
					<span
						class="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2"
					>
						<svg
							viewBox="0 0 48 48"
							class="taar-llena size-[min(14.5rem,34dvh)]"
						>
							<path
								d="M24 4c10-1 19 6 19 18 1 12-8 21-20 20C11 43 4 34 5 23 5 12 13 5 24 4z"
								:fill="colorDePintura(orden).color"
							/>
							<path
								d="M14 17c3-5 9-7 14-6"
								stroke="#fff"
								stroke-opacity=".7"
								stroke-width="2.4"
								stroke-linecap="round"
								fill="none"
							/>
							<path
								d="M16 26l7 7 12-15"
								stroke="#07181f"
								stroke-width="3.4"
								stroke-linecap="round"
								stroke-linejoin="round"
								fill="none"
							/>
						</svg>
					</span>
				</div>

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
import Mancha from '@/components/Estudio/Mancha.vue'
import PasosPintados from '@/components/Estudio/PasosPintados.vue'
import { colorDePintura } from '@/utils/pinturas'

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

/** Izquierda y arriba en porcentaje, y tamaño. */
const SALPICADURAS = [
	[31, 14, 26],
	[36, 6, 21],
	[43, 8, 14],
	[73, 14, 22],
	[80, 12, 16],
	[93, 4, 30],
	[14, 12, 18],
	[8, 30, 22],
	[88, 31, 26],
	[90, 40, 16],
	[9, 55, 16],
	[6, 68, 24],
	[82, 88, 22],
	[28, 92, 15],
]

const boton = ref(null)
onMounted(() => {
	document.body.style.overflow = 'hidden'
	boton.value?.focus({ preventScroll: true })
})
onBeforeUnmount(() => {
	document.body.style.overflow = ''
})
</script>

<style scoped>
.taar-llena {
	animation: taar-llena 0.55s cubic-bezier(0.2, 1.4, 0.4, 1) both;
}
.taar-salpica {
	animation: taar-llena 0.4s ease-out both;
}
@keyframes taar-llena {
	from {
		opacity: 0;
		transform: scale(0.3);
	}
}
@media (prefers-reduced-motion: reduce) {
	.taar-llena,
	.taar-salpica {
		animation: none;
	}
}
</style>
