<template>
	<!-- Tres caritas y una sola pregunta. Tocar la carita ya cuenta; lo que escribe
	     se le agrega después. -->
	<div aria-live="polite">
		<div v-if="paso === 0" class="grid grid-cols-3 gap-1.5">
			<button
				v-for="a in ANIMOS"
				:key="a.valor"
				type="button"
				class="taar-foco grid justify-items-center gap-2 rounded-2xl py-3 text-center text-[0.875rem] font-bold leading-tight hover:bg-[var(--taar-suave)]"
				@click="elegir(a)"
			>
				<Carita :boca="a.boca" class="size-[3.125rem]" />
				{{ a.valor }}
			</button>
		</div>
		<form v-else-if="paso === 1" novalidate @submit.prevent="enviar">
			<label
				:for="id"
				class="mb-3 block text-[1.0625rem] font-bold leading-snug"
			>
				{{ animo.pregunta() }}
			</label>
			<textarea
				:id="id"
				v-model="texto"
				rows="3"
				maxlength="2000"
				class="taar-campo resize-none"
				:placeholder="__('Anything: a video, a button, an idea…')"
			/>
			<p class="mt-2 text-[0.875rem] leading-snug text-ink-gray-6">
				{{ __('Only the TanArtistic team reads it, with your name.') }}
			</p>
			<p
				v-if="fallo"
				role="alert"
				class="mt-2 text-[0.9375rem] leading-snug text-ink-red-6"
			>
				{{ fallo }}
			</p>
			<button
				type="submit"
				class="taar-boton mt-3.5"
				:disabled="enviando || !texto.trim()"
			>
				{{ __('Send') }}
			</button>
		</form>
		<div v-else>
			<p class="taar-titulo text-[1.5rem]">{{ __('Thank you, artist!') }}</p>
			<p class="mt-2 text-[1rem] leading-normal text-ink-gray-7">
				{{ __('We read everything you write to us.') }}
			</p>
		</div>
	</div>
</template>

<script setup>
import { onBeforeUnmount, ref, useId } from 'vue'
import { call } from 'frappe-ui'
import Carita from '@/components/Estudio/Carita.vue'
import { ANIMOS } from '@/utils/opiniones'

const props = defineProps({
	/** Desde dónde opina: 'Tarjeta' o 'Yo'. */
	origen: { type: String, required: true },
})
const emit = defineEmits(['elegida', 'listo'])

const id = useId()
const paso = ref(0)
const animo = ref(null)
const texto = ref('')
const enviando = ref(false)
const fallo = ref('')

let opinion = null
let guardando = null
const guardar = (mas) =>
	call('taar_lms.opiniones.opinar', {
		animo: animo.value.valor,
		origen: props.origen,
		...mas,
	})

const elegir = (a) => {
	animo.value = a
	paso.value = 1
	emit('elegida')
	// Sin esperar: si falla, se vuelve a intentar junto con el texto.
	guardando = guardar()
		.then((nombre) => (opinion = nombre))
		.catch(console.error)
}

let reloj = null
const enviar = async () => {
	enviando.value = true
	fallo.value = ''
	try {
		await guardando
		if (opinion)
			await call('taar_lms.opiniones.agregar_texto', {
				opinion,
				texto: texto.value,
			})
		else opinion = await guardar({ texto: texto.value })
		paso.value = 2
		reloj = setTimeout(() => emit('listo'), 5000)
	} catch (err) {
		console.error(err)
		fallo.value =
			err?.messages?.[0] || __('We could not send it. Please try again.')
	} finally {
		enviando.value = false
	}
}
onBeforeUnmount(() => clearTimeout(reloj))
</script>
