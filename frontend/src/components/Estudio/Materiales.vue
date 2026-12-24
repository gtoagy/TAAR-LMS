<template>
	<!-- La lección «Lista de materiales» tal como se escribió, con sus viñetas y
	     sus archivos: así nunca hay dos listas que mantener. -->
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
		<div ref="lugar" class="taar-lectura taar-materiales" />
	</div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import EditorJS from '@editorjs/editorjs'
import { createResource, LoadingIndicator } from 'frappe-ui'
import { getEditorTools, sanitizeEditorJs } from '@/utils'

const props = defineProps({
	curso: { type: String, required: true },
	/** El número de su lección: «1-2». */
	numero: { type: String, required: true },
})

const lugar = ref(null)
const [capitulo, numeroDeLeccion] = props.numero.split('-')
const leccion = createResource({
	url: 'lms.lms.utils.get_lesson',
	params: { course: props.curso, chapter: capitulo, lesson: numeroDeLeccion },
	cache: ['Materiales TAAR', props.curso, props.numero],
	auto: true,
})

let editor = null
const pintar = () => {
	const contenido = leccion.data?.content
	if (!contenido || !lugar.value || editor) return
	editor = new EditorJS({
		holder: lugar.value,
		tools: getEditorTools(),
		data: sanitizeEditorJs(JSON.parse(contenido)),
		readOnly: true,
	})
	editor.isReady.then(() => {
		const [primero] = lugar.value?.querySelectorAll('.ce-block') || []
		// El bloque vacío que el editor mete antes del primero (ver Lesson.vue).
		if (primero && !primero.querySelector('.cdx-block') && !primero.textContent)
			primero.hidden = true
	})
}
onMounted(pintar)
watch(() => leccion.data, pintar)
onBeforeUnmount(() => {
	editor?.isReady.then(() => editor.destroy()).catch(() => {})
})
</script>
