<template>
	<!-- Para el equipo: una publicación en Novedades, con foto y botón opcionales.
	     Con `publicacion`, la misma hoja sirve para editarla. -->
	<Hoja
		v-model="abierta"
		:titulo="publicacion ? __('Edit post') : __('New post')"
	>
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
						{{ vista ? __('Change photo') : __('Add a photo') }}
					</button>
					<button
						v-if="vista"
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
				<template v-if="publicacion">{{
					enviando ? __('Saving...') : __('Save changes')
				}}</template>
				<template v-else>{{
					enviando ? __('Posting...') : __('Post for everyone')
				}}</template>
			</button>
		</template>
	</Hoja>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { call, FileUploadHandler, toast } from 'frappe-ui'
import { ImagePlus } from 'lucide-vue-next'
import Campo from '@/components/Estudio/Campo.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import { validateFile } from '@/utils'
import { catalogo } from '@/utils/estudio'

const abierta = defineModel({ type: Boolean })
const props = defineProps({
	/** La que se está editando. Sin ella, es una nueva. */
	publicacion: { type: Object, default: null },
})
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
	...otroDestino.value,
])
// Un enlace guardado que no está en la lista se conserva al editar, no se pierde.
const otroDestino = computed(() => {
	const ruta = props.publicacion?.enlace
	const esta =
		!ruta ||
		['proyecto', 'en-vivo', 'courses', 'membresia'].some(
			(r) => ruta === `/lms/${r}`,
		) ||
		(catalogo.data || []).some((c) => ruta === `/lms/courses/${c.curso}`)
	return esta ? [] : [{ ruta, nombre: ruta }]
})

let subida = null
// La foto ya publicada no es un archivo del navegador: solo se suelta la elegida.
const soltar = () =>
	vista.value.startsWith('blob:') && URL.revokeObjectURL(vista.value)
const poner = (f) => {
	subida = null
	soltar()
	archivo.value = f
	vista.value = f ? URL.createObjectURL(f) : ''
	if (!f && entrada.value) entrada.value.value = ''
}
onBeforeUnmount(soltar)

watch(
	() => abierta.value && props.publicacion,
	(p) => {
		if (!p) return
		error.value = ''
		texto.value = p.texto
		enlace.value = p.enlace || ''
		boton.value = p.boton || ''
		poner(null)
		vista.value = p.foto || ''
	},
	{ immediate: true },
)
const vaciar = () => {
	texto.value = enlace.value = boton.value = ''
	poner(null)
}
// Lo que se estaba editando no se queda escrito en la siguiente publicación nueva.
watch(abierta, (si) => !si && props.publicacion && vaciar())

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
		const datos = {
			texto: texto.value,
			foto: subida?.file_url,
			enlace: enlace.value,
			boton: boton.value,
		}
		const editada = props.publicacion
		if (editada)
			await call('taar_lms.novedades.editar', {
				...datos,
				id: editada.id,
				quitar_foto: !!editada.foto && !vista.value,
			})
		else await call('taar_lms.novedades.publicar', datos)
		vaciar()
		abierta.value = false
		emit('publicada')
		toast.success(
			editada
				? __('Saved. Everyone can see the change.')
				: __('Posted. Everyone can see it on Home.'),
		)
	} catch (e) {
		error.value =
			e?.messages?.[0] ||
			(props.publicacion
				? __('The change was not saved.')
				: __('It was not posted. Please try again.'))
	} finally {
		enviando.value = false
	}
}
</script>
