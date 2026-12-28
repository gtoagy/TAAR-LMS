<template>
	<!-- El momento de ganarla, a pantalla completa. -->
	<Teleport to="body">
		<section
			ref="pantalla"
			tabindex="-1"
			role="dialog"
			aria-modal="true"
			aria-labelledby="taar-medalla-ganada"
			class="taar-bajo-borde fixed inset-0 z-50 overflow-y-auto overflow-x-hidden bg-[#605fd8] text-white outline-none"
			@keydown.esc="$emit('cerrar')"
		>
			<button
				type="button"
				class="taar-foco absolute end-4 top-[max(1rem,env(safe-area-inset-top))] z-10 grid size-11 place-items-center rounded-full !outline-white"
				:aria-label="__('Close')"
				@click="$emit('cerrar')"
			>
				<X class="size-6" :stroke-width="1.8" aria-hidden="true" />
			</button>
			<div
				class="mx-auto flex min-h-full max-w-sm flex-col items-center justify-center px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-16 text-center"
			>
				<div class="relative w-60">
					<div class="absolute inset-0" aria-hidden="true">
						<i
							v-for="(m, i) in MANCHAS"
							:key="i"
							class="taar-confeti"
							:style="m"
						/>
					</div>
					<Medalla
						:medalla="medalla"
						viva
						class="taar-medalla-entra relative"
					/>
				</div>
				<div class="taar-medalla-dice w-full">
					<h1
						id="taar-medalla-ganada"
						class="taar-titulo mt-8 !text-white text-[2.25rem]"
					>
						{{ __('{0} medal!').format(medalla.nombre) }}
					</h1>
					<p class="mt-2.5 text-[1.0625rem] leading-normal">
						{{
							medalla.con === 'foto'
								? __('You uploaded your piece.')
								: __('You finished every lesson.')
						}}
						{{ __('It is now part of your collection.') }}
					</p>
					<div class="mt-9 grid gap-3">
						<button
							v-if="!sinImagen"
							type="button"
							class="taar-boton !bg-[#fffa75] !text-[#07181f] focus-visible:!outline-white"
							:disabled="!archivo"
							@click="mandar"
						>
							<Share class="size-5" :stroke-width="1.9" aria-hidden="true" />
							{{ __('Share') }}
						</button>
						<router-link
							v-if="!enLogros"
							:to="{ name: 'Logros' }"
							class="taar-boton !bg-transparent !text-white shadow-[inset_0_0_0_1px_#fff] focus-visible:!outline-white"
						>
							{{ __('See my achievements') }}
						</router-link>
					</div>
				</div>
			</div>
		</section>
	</Teleport>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { toast } from 'frappe-ui'
import { Share, X } from 'lucide-vue-next'
import Medalla from '@/components/Estudio/Medalla.vue'
import { compartir, imagenDeMedalla } from '@/utils/compartirMedalla'

const props = defineProps({
	/** `{ curso, nombre, seccion, portada, con }`, con `con` 'foto' o 'lecciones'. */
	medalla: { type: Object, required: true },
	/** Se abrió desde Logros: el botón para ir ahí sobra. */
	enLogros: { type: Boolean, default: false },
})
defineEmits(['cerrar'])

const COLORES = ['#fffa75', '#f4a0b5', '#7fd0cf', '#fff', '#ee8a3c', '#c9bdf7']
/** Repartidas en círculo, cada una a su distancia: siempre las mismas. Las que
    caerían sobre el nombre de la medalla se van arriba. */
const MANCHAS = Array.from({ length: 22 }, (_, i) => {
	const vuelta = (i * 137.5 * Math.PI) / 180
	const lejos = 128 + ((i * 47) % 66)
	const alto = Math.round(Math.sin(vuelta) * lejos)
	return {
		'--dx': `${Math.round(Math.cos(vuelta) * lejos)}px`,
		'--dy': `${alto > 115 ? -alto : alto}px`,
		'--g': `${(i * 53) % 180}deg`,
		width: `${10 + ((i * 7) % 13)}px`,
		height: `${8 + ((i * 5) % 9)}px`,
		background: COLORES[i % COLORES.length],
	}
})

const archivo = shallowRef(null)
const sinImagen = ref(false)
const mandar = async () => {
	try {
		await compartir(
			archivo.value,
			__('I earned the {0} medal at TanArtistic').format(props.medalla.nombre),
		)
	} catch (err) {
		console.error(err)
		toast.error(__('We could not share your medal. Please try again.'))
	}
}

const pantalla = ref(null)
let desde = null
onMounted(async () => {
	desde = document.activeElement
	document.body.style.overflow = 'hidden'
	// A la pantalla y no a un botón, que abriría con el aro de foco puesto.
	pantalla.value?.focus({ preventScroll: true })
	try {
		archivo.value = await imagenDeMedalla(props.medalla)
	} catch (err) {
		console.error(err)
		sinImagen.value = true
	}
})
onBeforeUnmount(() => {
	document.body.style.overflow = ''
	desde?.focus?.({ preventScroll: true })
})
</script>

<style>
.taar-confeti {
	position: absolute;
	top: 50%;
	left: 50%;
	border-radius: 55% 45% 60% 40% / 60% 50% 50% 40%;
	transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy)))
		rotate(var(--g));
}
@media (prefers-reduced-motion: no-preference) {
	.taar-medalla-entra {
		animation: taar-m-entra 1.1s cubic-bezier(0.2, 0.9, 0.3, 1.2) both;
	}
	.taar-confeti {
		animation: taar-m-mancha 0.9s 0.45s cubic-bezier(0.1, 0.8, 0.3, 1) both;
	}
	.taar-medalla-dice {
		animation: taar-m-sale 0.5s 0.7s both;
	}
}
@keyframes taar-m-entra {
	0% {
		transform: perspective(700px) rotateY(-540deg) scale(0.2);
		opacity: 0;
	}
	40% {
		opacity: 1;
	}
	100% {
		transform: perspective(700px) rotateY(0) scale(1);
	}
}
@keyframes taar-m-mancha {
	from {
		transform: translate(-50%, -50%) scale(0);
	}
}
@keyframes taar-m-sale {
	from {
		transform: translateY(14px);
		opacity: 0;
	}
}
</style>
