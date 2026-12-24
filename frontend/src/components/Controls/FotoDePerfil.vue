<template>
	<div class="grid justify-items-center gap-1">
		<button
			type="button"
			class="taar-foco relative rounded-full"
			:disabled="subiendo"
			:aria-label="modelValue ? __('Change my photo') : __('Upload my photo')"
			@click="elegirArchivo()"
		>
			<Retrato
				class="size-28 text-[3.125rem]"
				:class="{ 'opacity-50': subiendo }"
				:foto="modelValue"
				:nombre="nombre"
			/>
			<span
				class="absolute -bottom-0.5 -end-1 grid size-11 place-items-center rounded-full border-[3px] border-[var(--surface-base)] bg-[var(--taar-primary)] text-white"
			>
				<Camera class="size-5" :stroke-width="1.7" aria-hidden="true" />
			</span>
		</button>
		<p v-if="subiendo" role="status" class="text-[0.9375rem] text-ink-gray-6">
			{{ `${__('Uploading')} ${progreso}%` }}
		</p>
		<!-- Reencuadrar sin volver a subir: la foto que trae del teléfono casi
		     nunca queda centrada dentro del círculo. -->
		<div v-else-if="modelValue" class="flex gap-5">
			<button
				type="button"
				class="taar-foco min-h-11 text-[0.9375rem] font-bold text-[var(--taar-acento)] underline"
				@click="ajustarActual()"
			>
				{{ __('Adjust') }}
			</button>
			<button
				type="button"
				class="taar-foco min-h-11 text-[0.9375rem] font-bold text-[var(--taar-acento)] underline"
				@click="emit('update:modelValue', '')"
			>
				{{ __('Remove') }}
			</button>
		</div>

		<input
			ref="entrada"
			type="file"
			accept="image/*"
			class="hidden"
			@change="alElegir"
		/>

		<RecortarFoto v-model="recortando" :origen="origen" @listo="alRecortar" />
	</div>
</template>

<script setup>
import { FileUploadHandler, toast } from 'frappe-ui'
import { Camera } from 'lucide-vue-next'
import { ref } from 'vue'
import { validateFile } from '@/utils'
import Retrato from '@/components/Estudio/Retrato.vue'
import RecortarFoto from '@/components/Modals/RecortarFoto.vue'

const props = defineProps({
	modelValue: { type: String, default: '' },
	/** Sin foto se ve su inicial. */
	nombre: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

const entrada = ref(null)
const origen = ref('')
const recortando = ref(false)
const subiendo = ref(false)
const progreso = ref(0)

const elegirArchivo = () => {
	if (entrada.value) entrada.value.value = ''
	entrada.value?.click()
}

const alElegir = async (evento) => {
	const archivo = evento.target.files?.[0]
	if (!archivo) return
	if (await validateFile(archivo, true, 'image')) return
	origen.value = URL.createObjectURL(archivo)
	recortando.value = true
}

const ajustarActual = () => {
	origen.value = props.modelValue
	recortando.value = true
}

const alRecortar = async (blob) => {
	const archivo = new File([blob], 'foto-de-perfil.jpg', { type: 'image/jpeg' })
	subiendo.value = true
	progreso.value = 0

	const subida = new FileUploadHandler()
	subida.on('progress', ({ uploaded, total }) => {
		progreso.value = Math.round((uploaded / total) * 100)
	})

	try {
		const guardado = await subida.upload(archivo, {
			private: false,
			folder: 'Home/Attachments',
			optimize: true,
		})
		emit('update:modelValue', guardado.file_url)
	} catch (error) {
		toast.error(error?.message || __('Error Uploading File'))
	} finally {
		subiendo.value = false
	}
}
</script>
