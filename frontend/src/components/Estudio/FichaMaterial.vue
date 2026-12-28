<template>
	<!-- Un material de cerca: su foto, o su dibujo mientras no la haya, y el consejo
	     completo. En el celular sube desde abajo; en la computadora va al centro. -->
	<Teleport to="body">
		<Transition name="taar-hoja-velo">
			<div
				v-if="material"
				class="fixed inset-0 z-50 bg-black/50"
				@click="cerrar"
			/>
		</Transition>
		<Transition name="taar-hoja">
			<section
				v-if="material"
				role="dialog"
				aria-modal="true"
				aria-labelledby="taar-material"
				class="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85dvh] max-w-xl flex-col overflow-hidden rounded-t-[1.5rem] bg-surface-base text-ink-gray-9 md:inset-y-0 md:my-auto md:h-fit md:max-w-3xl md:flex-row md:rounded-[1.5rem] md:border md:border-[var(--taar-linea)]"
				@keydown.esc.stop="cerrar"
			>
				<img
					v-if="material.foto"
					v-foto-entera
					:src="material.foto"
					alt=""
					class="aspect-[4/3] max-h-[45dvh] w-full shrink-0 bg-[#fff] object-cover md:max-h-none md:w-[56%]"
				/>
				<!-- eslint-disable-next-line vue/no-v-html -- el dibujo es nuestro -->
				<div
					v-else-if="material.dibujo"
					class="taar-dibujo-grande"
					v-html="material.dibujo"
				/>
				<div
					class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-5 md:max-h-full md:self-center md:px-8 md:py-14"
				>
					<h2 id="taar-material" class="taar-titulo pe-12 text-[1.75rem]">
						{{ material.nombre }}
					</h2>
					<!-- eslint-disable-next-line vue/no-v-html -- lo limpió el editor -->
					<p
						v-if="material.consejo"
						class="taar-consejo-completo mt-2.5 text-[1.0625rem] leading-normal text-ink-gray-7"
						v-html="material.consejo"
					/>
				</div>
				<button
					ref="botonCerrar"
					type="button"
					class="taar-foco taar-redondo !absolute end-3 top-3 bg-surface-base"
					:aria-label="__('Close')"
					@click="cerrar"
				>
					<X class="size-5" :stroke-width="1.7" aria-hidden="true" />
				</button>
			</section>
		</Transition>
	</Teleport>
</template>

<script setup>
import { ref } from 'vue'
import { X } from 'lucide-vue-next'
import { vFotoEntera } from '@/utils/fotoEntera'
import { usarHoja } from '@/utils/hoja'

/** { nombre, consejo, foto, dibujo }, como lo arma utils/materiales.js. */
const material = defineModel({ type: Object, default: null })
const cerrar = () => (material.value = null)

const botonCerrar = ref(null)
usarHoja(() => !!material.value, botonCerrar)
</script>
