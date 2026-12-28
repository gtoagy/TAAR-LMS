<template>
	<!-- Dentro de una lección: solo la tarjeta para subir la foto. El enunciado
	     ya está escrito arriba en la lección, y las dos columnas con la barra
	     lateral se veían como otra página metida en un recuadro. -->
	<div
		v-if="assignment.data && esCompacta"
		ref="tarjeta"
		class="border rounded-lg p-4 bg-surface-base"
	>
		<div v-if="!attachment" class="space-y-3">
			<div>
				<div class="font-semibold text-ink-gray-9">
					📷 {{ __('Your photo') }}
				</div>
				<div class="text-ink-gray-5 text-sm mt-1">
					{{ __('Accepted formats: {0}').format(__(assignment.data.type)) }}
				</div>
			</div>
			<label
				v-if="pidePermiso"
				class="flex items-start gap-2 text-sm text-ink-gray-7 cursor-pointer"
			>
				<input
					type="checkbox"
					v-model="permiso"
					@change="cambiarPermiso"
					class="mt-0.5 rounded"
				/>
				<span>
					{{ __('TanArtistic can share my artwork on its social media') }}
					<span class="block text-ink-gray-5">
						{{ __('Only with your first name.') }} 💛
					</span>
				</span>
			</label>
			<FileUploader
				:fileTypes="getType()"
				:uploadArgs="{ private: true }"
				:validateFile="
					(file) =>
						validateFile(file, true, assignment.data.type.toLowerCase())
				"
				ref="subidor"
				@success="(file) => saveSubmission(file)"
				@failure="alFallarSubida"
			>
				<template #default="{ uploading, progress, openFileSelector }">
					<Button
						variant="solid"
						@click="openFileSelector"
						:loading="uploading"
					>
						{{
							uploading
								? __('Uploading {0}%').format(progress)
								: __('Upload File')
						}}
					</Button>
				</template>
			</FileUploader>
			<p v-if="fallo" role="alert" class="text-sm leading-5 text-ink-red-6">
				{{ fallo }}
			</p>
		</div>
		<div v-else class="flex items-center gap-4">
			<a :href="attachment" target="_blank" class="shrink-0">
				<img
					v-if="esImagen"
					v-foto-entera
					:src="attachment"
					class="size-24 rounded-md object-cover border"
					:alt="__('Your photo')"
				/>
				<div
					v-else
					class="size-24 rounded-md border flex items-center justify-center text-ink-gray-5"
				>
					<span class="lucide-file-text size-8" />
				</div>
			</a>
			<div class="space-y-2 min-w-0">
				<div class="font-semibold text-ink-gray-9">
					{{ __('We received your project!') }} 🎉
				</div>
				<div
					v-if="submissionName != 'new' && submissionResource.doc?.comments"
					class="text-sm text-ink-gray-7 leading-5"
					v-html="sanitizeRichHTML(submissionResource.doc.comments)"
				></div>
				<FileUploader
					v-if="canModifyAssignment"
					:fileTypes="getType()"
					:uploadArgs="{ private: true }"
					:validateFile="
						(file) =>
							validateFile(file, true, assignment.data.type.toLowerCase())
					"
					ref="subidor"
					@success="(file) => saveSubmission(file)"
					@failure="alFallarSubida"
				>
					<template #default="{ uploading, progress, openFileSelector }">
						<Button @click="openFileSelector" :loading="uploading">
							{{
								uploading
									? __('Uploading {0}%').format(progress)
									: __('Change photo')
							}}
						</Button>
					</template>
				</FileUploader>
				<p v-if="fallo" role="alert" class="text-sm leading-5 text-ink-red-6">
					{{ fallo }}
				</p>
				<label
					v-if="pidePermiso"
					class="flex items-start gap-2 text-sm text-ink-gray-7 cursor-pointer"
				>
					<input
						type="checkbox"
						v-model="permiso"
						@change="cambiarPermiso"
						class="mt-0.5 rounded"
					/>
					<span>
						{{ __('TanArtistic can share my artwork on its social media') }}
						<span class="block text-ink-gray-5">
							{{ __('Only with your first name.') }} 💛
						</span>
					</span>
				</label>
			</div>
		</div>
	</div>
	<div
		v-else-if="assignment.data"
		class="grid grid-cols-1 md:grid-cols-2 h-full"
		:class="{ 'border rounded-lg overflow-auto': !showTitle }"
	>
		<!-- Una sola columna en el móvil: a dos columnas el enunciado y el
		     recuadro de subida quedaban en 165 px cada uno, y ahí es donde la
		     mayoría entrega su trabajo. -->
		<div
			class="border-b md:border-b-0 md:border-e p-5 overflow-y-auto md:h-[calc(100vh-3.2rem)]"
			:class="{ 'md:h-full': !showTitle }"
		>
			<div v-if="showTitle" class="text-xl-semibold mb-5 text-ink-gray-9">
				<div v-if="submissionName === 'new'">
					{{ __('Submission by') }} {{ user.data?.full_name }}
				</div>
				<div v-else>
					{{ __('Submission by') }} {{ submissionResource.doc?.member_name }}
				</div>
			</div>
			<div class="text-ink-gray-9 font-semibold mb-5">
				{{ __('Assignment') }}: {{ assignment.data.title }}
			</div>
			<div
				v-html="sanitizeRichHTML(assignment.data.question)"
				class="ProseMirror prose prose-table:table-fixed prose-td:p-2 prose-th:p-2 prose-td:border prose-th:border prose-td:border-outline-gray-2 prose-th:border-outline-gray-2 prose-td:relative prose-th:relative prose-th:bg-surface-gray-2 prose-sm max-w-none !whitespace-normal"
			></div>
		</div>

		<div class="flex flex-col overflow-y-auto">
			<div class="p-5 space-y-5">
				<div class="flex items-center justify-between">
					<div class="font-semibold text-ink-gray-9">
						{{ __('Submission') }}
					</div>
					<div class="flex items-center gap-x-2">
						<Badge v-if="isDirty" theme="orange">
							{{ __('Not Saved') }}
						</Badge>
						<Badge
							v-else-if="submissionResource.doc?.status"
							:theme="statusTheme"
							size="lg"
						>
							{{ __(submissionResource.doc?.status) }}
						</Badge>
						<!-- Solo cuando queda algo por guardar: subir el archivo ya
						     entrega, así que el botón sobraba y competía en atención
						     con el de subir. -->
						<ShortcutTooltip
							v-if="(canModifyAssignment && isDirty) || canGradeSubmission"
							:label="__('Save')"
							combo="Mod+S"
						>
							<Button variant="solid" @click="submitAssignment()">
								{{ __('Save') }}
							</Button>
						</ShortcutTooltip>
					</div>
				</div>
				<div
					v-if="
						submissionName != 'new' &&
						!['Pass', 'Fail'].includes(submissionResource.doc?.status) &&
						submissionResource.doc?.owner == user.data?.name
					"
					class="bg-surface-blue-2 text-ink-blue-5 p-3 rounded-md leading-5 text-sm"
				>
					{{ __("You've successfully submitted the assignment.") }}
					{{
						__(
							"Once the moderator grades your submission, you'll find the details here."
						)
					}}
					{{ __('Feel free to make edits to your submission if needed.') }}
				</div>
				<div v-if="showUploader()" class="border rounded-lg p-3">
					<div class="font-semibold mb-2">
						{{ __('Upload Assignment') }}
					</div>
					<div class="text-ink-gray-5 text-sm mt-1 mb-4">
						{{
							__('Accepted formats: {0}').format(
								__(assignment.data.type)
							)
						}}
					</div>
					<FileUploader
						v-if="!attachment"
						:fileTypes="getType()"
						:uploadArgs="{
							private: true,
						}"
						:validateFile="
							(file) =>
								validateFile(file, true, assignment.data.type.toLowerCase())
						"
						ref="subidor"
						@success="(file) => saveSubmission(file)"
						@failure="alFallarSubida"
					>
						<template #default="{ uploading, progress, openFileSelector }">
							<Button @click="openFileSelector" :loading="uploading">
								{{
									uploading
										? __('Uploading {0}%').format(progress)
										: __('Upload File')
								}}
							</Button>
						</template>
					</FileUploader>
					<div v-else>
						<a v-if="esImagen" :href="attachment" target="_blank">
							<img
								v-foto-entera
								:src="attachment"
								class="max-h-96 w-auto rounded-md border mb-3"
								:alt="__('Your photo')"
							/>
						</a>
						<div class="flex items-center text-ink-gray-7">
							<a
								:href="attachment"
								target="_blank"
								class="cursor-pointer !no-underline text-sm leading-5"
							>
								<div class="flex items-center">
									<div class="border rounded-md p-2 me-2">
										<span class="lucide-file-text h-5 w-5" />
									</div>
									<span>
										{{ attachment.split('/').pop() }}
									</span>
								</div>
							</a>
							<!-- La X va en un botón: con bg-* sobre el ícono, la máscara la pintaba gris claro y casi no se veía -->
							<button
								v-if="canModifyAssignment"
								type="button"
								@click="removeSubmission()"
								:title="__('Remove')"
								:aria-label="__('Remove')"
								class="flex items-center gap-1 ms-4 shrink-0 rounded-md bg-surface-gray-3 hover:bg-surface-gray-4 px-2 py-1 text-sm text-ink-gray-8"
							>
								<span class="lucide-x size-4" />
								<span>{{ __('Remove') }}</span>
							</button>
						</div>
					</div>
				</div>
				<div v-else-if="assignment.data.type == 'URL'">
					<div class="text-p-sm-medium text-ink-gray-7 mb-1.5">
						{{ __('Enter a URL') }}
					</div>
					<FormControl
						v-model="answer"
						type="text"
						:readonly="!canModifyAssignment"
					/>
				</div>
				<div v-else>
					<div class="text-sm mb-2 text-ink-gray-7">
						{{ __('Write your answer here') }}
					</div>
					<TextEditor
						:content="answer"
						@change="(val) => (answer = val)"
						:editable="true"
						:fixedMenu="true"
						:readonly="!canModifyAssignment"
						:uploadArgs="{
							private: true,
						}"
						editorClass="prose-sm max-w-none border-b border-x border-outline-elevation-2 bg-surface-gray-2 rounded-b-md py-1 px-2 min-h-[7rem]"
					/>
				</div>

				<div
					v-if="
						user.data?.name == submissionResource.doc?.owner &&
						submissionResource.doc?.comments
					"
					class="mt-8 p-3 border rounded-lg bg-surface-gray-2"
				>
					<div class="text-ink-gray-5 mb-4">
						{{ __('Comments by Evaluator') }}
					</div>
					<div
						class="leading-6 text-ink-gray-9"
						v-html="sanitizeRichHTML(submissionResource.doc.comments)"
					></div>
				</div>

				<!-- Grading -->
				<div v-if="canGradeSubmission" class="mt-8 space-y-4">
					<div class="font-semibold mb-2 text-ink-gray-9">
						{{ __('Grading') }}
					</div>
					<FormControl
						v-if="submissionResource.doc"
						v-model="submissionResource.doc.status"
						:label="__('Grade')"
						type="select"
						:options="submissionStatusOptions"
					/>
					<div>
						<div class="text-p-sm-medium text-ink-gray-7 mb-1.5">
							{{ __('Comments') }}
						</div>
						<TextEditor
							:content="comments"
							@change="
								(val) => {
									comments = val
									isDirty = true
								}
							"
							:editable="true"
							:fixedMenu="true"
							:uploadArgs="{
								private: true,
							}"
							editorClass="prose-sm max-w-none border-b border-x border-outline-elevation-2 bg-surface-gray-2 rounded-b-md py-1 px-2 min-h-[7rem]"
						/>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>
<script setup>
import { sanitizeRichHTML } from '@/utils/sanitizeRichHTML'
import {
	Badge,
	Button,
	call,
	createResource,
	createDocumentResource,
	FileUploader,
	FormControl,
	TextEditor,
	toast,
} from 'frappe-ui'
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import ShortcutTooltip from '@/components/ShortcutTooltip.vue'
import {
	useKeyboardShortcuts,
	saveShortcut,
} from '@/composables/useKeyboardShortcuts'
import { useRouter } from 'vue-router'
import { validateFile } from '@/utils'
import { vFotoEntera } from '@/utils/fotoEntera'

const answer = ref(null)
// El permiso para compartir la obra (taar_lms/obras.py). Solo se pregunta en
// las tareas que van a «Resultados de alumnas».
const permiso = ref(false)
const attachment = ref(null)
const comments = ref(null)
const router = useRouter()
const user = inject('$user')
const isDirty = ref(false)
const subidor = ref(null)
const fallo = ref('')
let adjuntoAnterior = null

const props = defineProps({
	assignmentID: {
		type: String,
		required: true,
	},
	submissionName: {
		type: String,
		default: 'new',
	},
	showTitle: {
		type: Boolean,
		default: true,
	},
})

useKeyboardShortcuts({
	ignoreTyping: false,
	shortcuts: [saveShortcut(() => submitAssignment())],
})

const assignment = createResource({
	url: 'frappe.client.get',
	params: {
		doctype: 'LMS Assignment',
		name: props.assignmentID,
	},
	auto: true,
	onSuccess(data) {
		if (props.submissionName != 'new') {
			submissionResource.reload()
		}
	},
})

const submissionResource = createDocumentResource({
	doctype: 'LMS Assignment Submission',
	name: props.submissionName,
	auto: false,
	onError(err) {
		toast.error(err.messages?.[0] || err)
	},
})

// frappe-ui guarda en el navegador el documento con la clave con la que se
// creó el recurso, y aquí esa clave es «new» para todas las tareas y todas las
// cuentas. Sin este alto, al abrir una tarea sin entregar salía la foto de la
// última entrega hecha en ese navegador, y el botón para subir desaparecía.
watch([submissionResource, () => props.submissionName], () => {
	if (!submissionResource.doc || props.submissionName == 'new') return
	if (submissionResource.doc.answer) {
		answer.value = submissionResource.doc.answer
	}
	if (submissionResource.doc.assignment_attachment) {
		attachment.value = submissionResource.doc.assignment_attachment
	}
	if (submissionResource.doc.comments) {
		comments.value = submissionResource.doc.comments
	}
	permiso.value = !!submissionResource.doc.taar_permiso_publicar
})

const submitAssignment = () => {
	if (props.submissionName != 'new') {
		updateSubmission()
	} else {
		addNewSubmission()
	}
}

const prepareSubmissionDoc = () => {
	let doc = {
		doctype: 'LMS Assignment Submission',
		assignment: props.assignmentID,
		member: user.data?.name,
	}
	if (!showUploader()) {
		doc.answer = answer.value
	} else {
		doc.assignment_attachment = attachment.value
	}
	if (pidePermiso.value) doc.taar_permiso_publicar = permiso.value ? 1 : 0
	return doc
}

const addNewSubmission = () => {
	let doc = prepareSubmissionDoc()
	if (!doc.assignment_attachment && !doc.answer) {
		toast.error(
			__('Please provide an answer or upload a file before submitting.')
		)
		return
	}
	call('frappe.client.insert', {
		doc: doc,
	})
		.then((data) => {
			if (!esCompacta.value)
				toast.success(__('Assignment submitted successfully'))
			router.push({
				name: 'AssignmentSubmission',
				params: {
					assignmentID: props.assignmentID,
					submissionName: data.name,
				},
				query: { fromLesson: router.currentRoute.value.query.fromLesson },
			})
			avisarEntrega()
			isDirty.value = false
			submissionResource.name = data.name
			submissionResource.reload()
		})
		.catch(alFallarGuardado)
}

const updateSubmission = () => {
	let evaluator =
		submissionResource.doc && submissionResource.doc.owner != user.data?.name
			? user.data?.name
			: null

	submissionResource.setValue.submit(
		{
			...submissionResource.doc,
			evaluator: evaluator,
			comments: comments.value,
			answer: answer.value,
			assignment_attachment: attachment.value,
		},
		{
			onSuccess(data) {
				isDirty.value = false
				if (!esCompacta.value)
					toast.success(__('Changes saved successfully'))
			},
			onError: alFallarGuardado,
		}
	)
}

const saveSubmission = (file) => {
	fallo.value = ''
	adjuntoAnterior = attachment.value
	isDirty.value = true
	attachment.value = file.file_url
	// Subir el archivo es entregar. Antes el trabajo se quedaba solo en la
	// pantalla y había que acordarse de pulsar "Guardar", arriba del todo y
	// lejos del botón de subir: quien cerraba la lección después de subir su
	// obra perdía la entrega sin enterarse.
	submitAssignment()
}

const alFallarSubida = (err) => {
	console.error(err)
	// Elegir otra vez la misma foto no dispara nada si el campo la conserva.
	const campo = subidor.value?.inputRef?.()
	if (campo) campo.value = ''
	// El texto de frappe-ui no sirve: viene en inglés y sin internet dice que el
	// archivo pesa demasiado.
	const aviso = __(
		'We could not upload your file. Check your connection and try again. If it fails again, use a lighter one.'
	)
	if (esCompacta.value) fallo.value = aviso
	else toast.error(aviso)
}

const alFallarGuardado = (err) => {
	console.error(err)
	const motivo = err?.messages?.[0]
	if (!esCompacta.value) {
		toast.error(motivo || err)
		return
	}
	// El archivo subió pero la entrega no quedó: sin esto la tarjeta seguía
	// diciendo «¡Recibimos tu proyecto!».
	attachment.value = adjuntoAnterior
	isDirty.value = false
	fallo.value =
		motivo || __('We could not save your submission. Please try again.')
}

// La lección que contiene este iframe espera el aviso para darse por hecha.
const avisarEntrega = async () => {
	try {
		await markLessonProgress()
	} catch (err) {
		console.error(err)
	}
	if (window.parent !== window)
		window.parent.postMessage(
			{ taarTareaEntregada: true },
			window.location.origin
		)
}

const markLessonProgress = () => {
	let pathname = window.location.pathname.split('/')
	if (!pathname.includes('courses'))
		pathname = window.parent.location.pathname.split('/')
	if (pathname[2] != 'courses') return
	let lessonIndex = pathname.pop().split('-')

	if (lessonIndex.length == 2) {
		return call('lms.lms.api.mark_lesson_progress', {
			course: pathname[3],
			chapter_number: lessonIndex[0],
			lesson_number: lessonIndex[1],
		})
	}
}

const getType = () => {
	const type = assignment.data?.type
	if (type == 'Image') {
		return ['image/*']
	} else if (type == 'Image or PDF') {
		// Para trabajos en papel: unos lo fotografían y otros lo escanean.
		return ['image/*', '.pdf']
	} else if (type == 'Document') {
		return [
			'.doc',
			'.docx',
			'.xml',
			'application/msword',
			'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
		]
	} else if (type == 'PDF') {
		return ['.pdf']
	}
}

const removeSubmission = () => {
	isDirty.value = true
	attachment.value = null
}

const canGradeSubmission = computed(() => {
	return (
		(user.data?.is_moderator ||
			user.data?.is_evaluator ||
			user.data?.is_instructor) &&
		props.submissionName != 'new' &&
		router.currentRoute.value.name == 'AssignmentSubmission'
	)
})

const canModifyAssignment = computed(() => {
	if (props.submissionName == 'new') {
		return true
	} else if (
		// Se aprueba sola al entregarla, así que «Not Graded» ya casi no existe:
		// quien la entregó puede cambiar su foto mientras no esté reprobada.
		submissionResource.doc?.owner == user.data?.name &&
		submissionResource.doc?.status != 'Fail'
	) {
		return true
	}
	return false
})

const submissionStatusOptions = computed(() => {
	return [
		{ label: __('Not Graded'), value: 'Not Graded' },
		{ label: __('Pass'), value: 'Pass' },
		{ label: __('Fail'), value: 'Fail' },
	]
})

const statusTheme = computed(() => {
	if (!submissionResource.doc) {
		return 'orange'
	} else if (submissionResource.doc.status == 'Pass') {
		return 'green'
	} else if (submissionResource.doc.status == 'Not Graded') {
		return 'blue'
	} else {
		return 'red'
	}
})

const showUploader = () => {
	return ['PDF', 'Image', 'Image or PDF', 'Document'].includes(
		assignment.data?.type
	)
}

const esCompacta = computed(() => !props.showTitle && showUploader())

const esImagen = computed(() =>
	/\.(jpe?g|png|gif|webp|heic|avif)$/i.test(attachment.value || '')
)

// La lección muestra la tarea en un iframe. Le avisamos cuánto mide la
// tarjeta para que el recuadro no deje un hueco blanco debajo.
const tarjeta = ref(null)
let observador = null
watch(tarjeta, (el) => {
	observador?.disconnect()
	if (!el || window.parent === window) return
	observador = new ResizeObserver(() => {
		window.parent.postMessage(
			{ taarAltoTarea: el.offsetHeight + 2 },
			window.location.origin
		)
	})
	observador.observe(el)
})
onBeforeUnmount(() => observador?.disconnect())

const pidePermiso = computed(() => !!assignment.data?.taar_guardar_resultado)

// Ya entregada, la casilla se guarda sola. Antes de entregar viaja con la
// entrega (prepareSubmissionDoc).
const cambiarPermiso = () => {
	if (props.submissionName == 'new' || !submissionResource.doc) return
	submissionResource.setValue.submit(
		{ taar_permiso_publicar: permiso.value ? 1 : 0 },
		{
			onError(err) {
				permiso.value = !permiso.value
				toast.error(err.messages?.[0] || err)
			},
		}
	)
}
</script>
