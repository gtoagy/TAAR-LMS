<template>
	<!-- Para el equipo: una publicación en Novedades, con foto y botón opcionales. -->
	<Hoja v-model="abierta" :titulo="__('New post')">
		<form
			id="taar-publicar"
			class="grid gap-5 pt-3"
			novalidate
			@submit.prevent="publicar"
		>
			<Campo v-slot="{ id }" :etiqueta="__('What do you want to say?')">
				<textarea
					:id="id"
					v-model="texto"
					class="taar-campo"
					rows="4"
					maxlength="600"
				/>
			</Campo>
			<div>
				<img
					v-if="vista"
					:src="vista"
					alt=""
					class="mb-3 block aspect-[4/3] w-full rounded-[0.875rem] object-cover"
				/>
				<div class="flex flex-wrap gap-x-5">
					<button
						type="button"
						class="taar-foco flex min-h-11 items-center gap-2 text-[0.9375rem] font-bold text-[var(--taar-acento)]"
						@click="entrada.click()"
					>
						<ImagePlus class="size-5" :stroke-width="1.7" aria-hidden="true" />
						{{ archivo ? __('Change photo') : __('Add a photo') }}
					</button>
					<button
						v-if="archivo"
						type="button"
						class="taar-foco min-h-11 text-[0.9375rem] font-bold text-ink-gray-6"
						@click="poner(null)"
					>
						{{ __('Remove') }}
					</button>
				</div>
				<input
					ref="entrada"
					type="file"
					accept="image/jpeg,image/png,image/webp"
					class="hidden"
					@change="alElegir"
				/>
			</div>
			<Campo v-slot="{ id }" :etiqueta="__('Where does it lead?')" opcional>
				<select :id="id" v-model="enlace" class="taar-campo">
					<option value="">{{ __('Nowhere, just the post') }}</option>
					<option v-for="d in destinos" :key="d.ruta" :value="d.ruta">
						{{ d.nombre }}
					</option>
				</select>
			</Campo>
			<Campo
				v-if="enlace"
				v-slot="{ id }"
				:etiqueta="__('Button text')"
				opcional
			>
				<input
					:id="id"
					v-model="boton"
					class="taar-campo"
					maxlength="40"
					:placeholder="__('See more')"
				/>
			</Campo>
		</form>
		<template #pie>
			<p v-if="error" role="alert" class="mb-3 text-[0.9375rem] text-ink-red-6">
				{{ error }}
			</p>
			<button
				type="submit"
				form="taar-publicar"
				class="taar-boton"
				:disabled="enviando || !texto.trim()"
			>
				{{ enviando ? __('Posting...') : __('Post for everyone') }}
			</button>
		</template>
	</Hoja>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { call, FileUploadHandler, toast } from 'frappe-ui'
import { ImagePlus } from 'lucide-vue-next'
import Campo from '@/components/Estudio/Campo.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import { validateFile } from '@/utils'
import { catalogo } from '@/utils/estudio'

const abierta = defineModel({ type: Boolean })
const emit = defineEmits(['publicada'])

const texto = ref('')
const enlace = ref('')
const boton = ref('')
const archivo = ref(null)
const vista = ref('')
const entrada = ref(null)
const error = ref('')
const enviando = ref(false)

const destinos = computed(() => [
	{ ruta: '/lms/proyecto', nombre: __('Project of the month') },
	{ ruta: '/lms/en-vivo', nombre: __('Live sessions') },
	{ ruta: '/lms/courses', nombre: __('Courses') },
	{ ruta: '/lms/membresia', nombre: __('Membership') },
	...(catalogo.data || []).map((c) => ({
		ruta: `/lms/courses/${c.curso}`,
		nombre: c.titulo,
	})),
])

let subida = null
const poner = (f) => {
	subida = null
	if (vista.value) URL.revokeObjectURL(vista.value)
	archivo.value = f
	vista.value = f ? URL.createObjectURL(f) : ''
	if (!f && entrada.value) entrada.value.value = ''
}
onBeforeUnmount(() => vista.value && URL.revokeObjectURL(vista.value))

const alElegir = async (evento) => {
	const f = evento.target.files?.[0]
	if (!f || (await validateFile(f, true, 'image'))) return
	poner(f)
}

const publicar = async () => {
	error.value = ''
	enviando.value = true
	try {
		// Privada: el servidor hace la copia ligera que se ve y borra esta.
		// Si algo falla después, el reintento usa la que ya subió.
		if (archivo.value && !subida)
			subida = await new FileUploadHandler().upload(archivo.value, {
				private: true,
			})
		await call('taar_lms.novedades.publicar', {
			texto: texto.value,
			foto: subida?.file_url,
			enlace: enlace.value,
			boton: boton.value,
		})
		texto.value = enlace.value = boton.value = ''
		poner(null)
		abierta.value = false
		emit('publicada')
		toast.success(__('Posted. Everyone can see it on Home.'))
	} catch (e) {
		error.value = e?.messages?.[0] || __('It was not posted. Please try again.')
	} finally {
		enviando.value = false
	}
}
</script>
