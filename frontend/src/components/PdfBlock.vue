<template>
	<div class="mb-4">
		<!-- Solo la descarga, sin visor incrustado, también en computadora: el
		     recuadro se come la lección y lo que se quiere es tener el archivo. -->
		<div
			class="flex items-center gap-3 rounded-lg border border-outline-gray-2 bg-surface-base p-3"
		>
			<span
				class="grid size-10 shrink-0 place-items-center rounded-md bg-surface-gray-2"
			>
				<span class="lucide-file-text size-5 text-ink-gray-7" />
			</span>
			<div class="min-w-0 flex-1">
				<div class="truncate text-p-base font-medium text-ink-gray-9">
					{{ nombre }}
				</div>
				<div class="text-p-sm text-ink-gray-5">PDF</div>
			</div>
			<Button
				variant="solid"
				:label="archivoListo ? __('Save file') : __('Download')"
				:loading="descargando"
				@click="descargar"
			>
				<template #prefix>
					<span class="lucide-download size-4" />
				</template>
			</Button>
		</div>

		<p v-if="fallo" class="mt-2 text-p-sm text-ink-red-6">
			{{ __('The file could not be downloaded. Please try again.') }}
		</p>
	</div>
</template>

<script setup>
import { Button } from 'frappe-ui'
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
