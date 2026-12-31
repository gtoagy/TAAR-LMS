<template>
	<!-- Lo escrito en una lección, para enseñarlo fuera de ella con sus archivos: así
	     nunca hay dos que mantener. Los dibujos se los pone utils/materiales.js. -->
	<div>
		<div
			v-if="leccion.loading && !leccion.data"
			class="flex justify-center py-10"
		>
			<LoadingIndicator class="size-5 text-ink-gray-5" />
		</div>
		<p v-else-if="leccion.error" class="py-4 text-[1rem] text-ink-gray-6">
			{{ __('We could not load the materials.') }}
			<button
				type="button"
				class="taar-foco min-h-11 font-bold text-[var(--taar-acento)] underline"
				@click="leccion.reload()"
			>
				{{ __('Try again') }}
			</button>
		</p>
		<div
			ref="lugar"
			class="taar-lectura"
			:class="{ 'taar-materiales': !completa }"
		/>
		<FichaMaterial v-model="abierto" />
	</div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import EditorJS from '@editorjs/editorjs'
import { createResource, LoadingIndicator } from 'frappe-ui'
import FichaMaterial from '@/components/Estudio/FichaMaterial.vue'
import { getEditorTools, sanitizeEditorJs } from '@/utils'
import { vestirMateriales } from '@/utils/materiales'
import { soloMateriales } from '@/utils/temario'

const props = defineProps({
	curso: { type: String, required: true },
	/** El número de su lección: «1-2». */
	numero: { type: String, required: true },
	/** Va todo lo escrito, y no solo desde la lista de materiales. */
	completa: { type: Boolean, default: false },
})

const lugar = ref(null)
/** El material que se está viendo de cerca. */
const abierto = ref(null)
const [capitulo, numeroDeLeccion] = props.numero.split('-')
const leccion = createResource({
	url: 'lms.lms.utils.get_lesson',
	params: { course: props.curso, chapter: capitulo, lesson: numeroDeLeccion },
	auto: true,
})

let editor = null
const pintar = () => {
	const contenido = leccion.data?.content
	if (!contenido || !lugar.value || editor) return
	const data = sanitizeEditorJs(JSON.parse(contenido))
	editor = new EditorJS({
		holder: lugar.value,
		tools: getEditorTools(),
		data: props.completa
			? data
			: { ...data, blocks: soloMateriales(data.blocks) },
		readOnly: true,
	})
	editor.isReady.then(() => {
		if (!lugar.value) return
		if (!props.completa)
			vestirMateriales(lugar.value, {
				curso: props.curso,
				abrir: (m) => (abierto.value = m),
			})
		const [primero] = lugar.value.querySelectorAll('.ce-block')
		// El bloque vacío que el editor mete antes del primero (ver Lesson.vue).
		if (
			primero &&
			!primero.textContent.trim() &&
			!primero.querySelector('.cdx-block:not(.ce-paragraph), img')
		)
			primero.hidden = true
	})
}
onMounted(pintar)
watch(() => leccion.data, pintar)
onBeforeUnmount(() => {
	editor?.isReady.then(() => editor.destroy()).catch(() => {})
})
</script>
