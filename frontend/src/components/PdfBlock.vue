<template>
	<div class="mb-4">
		<!-- Solo la descarga, sin visor incrustado, también en computadora: el
		     recuadro se come la lección y lo que se quiere es tener el archivo. -->
		<button
			type="button"
			class="taar-foco taar-tarjeta flex min-h-16 w-full items-center gap-3.5 px-4 py-2.5 text-start"
			:aria-busy="descargando"
			@click="descargar"
		>
			<span class="lucide-file-text size-[1.375rem] shrink-0 text-[var(--taar-acento)]" />
			<span class="min-w-0 flex-1">
				<strong class="line-clamp-2 break-words text-[1rem] font-bold leading-tight text-ink-gray-9">
					{{ titulo }}
				</strong>
				<span class="text-[0.875rem] text-ink-gray-6">
					{{ archivoListo ? __('Save file') : __('Download PDF') }}
				</span>
			</span>
			<LoadingIndicator v-if="descargando" class="size-5 shrink-0 text-ink-gray-6" />
			<span v-else class="lucide-download size-5 shrink-0 text-ink-gray-6" />
		</button>

		<p v-if="fallo" class="mt-2 text-p-sm text-ink-red-6">
			{{ __('The file could not be downloaded. Please try again.') }}
		</p>
	</div>
</template>

<script setup>
import { LoadingIndicator } from 'frappe-ui'
import { computed, ref, shallowRef } from 'vue'
import { entregarArchivo, traerArchivo } from '@/utils/descargar'

const props = defineProps({
	file: {
		type: String,
		required: true,
	},
})

const url = computed(() => encodeURI(props.file))

const nombre = computed(() => {
	const trozo = decodeURIComponent(props.file).split('/').pop() || 'archivo.pdf'
	return trozo.split('?')[0]
})

/** «02_Workbook_Mascotas.pdf» se lee «Workbook Mascotas». */
const titulo = computed(
	() =>
		nombre.value
			.replace(/\.pdf$/i, '')
			.replace(/^\d+[_\s.-]+/, '')
			.replace(/_+/g, ' ')
			.trim() || nombre.value
)

const descargando = ref(false)
const fallo = ref(false)
// El archivo ya bajado se guarda: si el teléfono pide un segundo toque para
// abrir la hoja de compartir, ese toque no vuelve a descargar nada.
const archivo = shallowRef(null)
const archivoListo = ref(false)

const descargar = async () => {
	if (descargando.value) return
	fallo.value = false
	try {
		if (!archivo.value) {
			descargando.value = true
			archivo.value = await traerArchivo(url.value, nombre.value)
		}
		const resultado = await entregarArchivo(archivo.value)
		archivoListo.value = resultado === 'pendiente'
	} catch (error) {
		console.error(error)
		fallo.value = true
	} finally {
		descargando.value = false
	}
}
</script>
