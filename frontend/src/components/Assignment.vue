<template>
	<!-- Dentro de una lección: solo el lugar para la foto. El enunciado ya está
	     escrito arriba en la lección, y las dos columnas con la barra lateral se
	     veían como otra página metida en un recuadro. -->
	<div
		v-if="assignment.data && esCompacta"
		ref="tarjeta"
		class="px-4 pb-8 pt-5 text-ink-gray-9"
	>
		<div
			v-if="!attachment"
			class="grid items-center gap-x-11 gap-y-6 sm:max-w-[47.5rem]"
			:class="{ 'sm:grid-cols-[minmax(0,1fr)_13rem]': porGanar }"
		>
			<div>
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
						<button
							type="button"
							class="taar-polaroid taar-foco group w-full !p-3 !pb-4"
							:disabled="uploading"
							@click="openFileSelector"
						>
							<span
								class="flex aspect-[4/3] flex-col items-center justify-center gap-1 border-2 border-dashed border-[#a9a899] bg-[#f7f5eb] p-3.5 text-center group-hover:border-[#605fd8] sm:aspect-[5/3]"
								:class="{ '[&>*]:invisible': !sabemosQueEs }"
							>
								<span
									v-if="uploading"
									role="status"
									class="w-full max-w-60 text-[1.0625rem] font-bold"
								>
									{{ __('Uploading {0}%').format(progress) }}
									<span
										class="mt-3 block h-1.5 overflow-hidden rounded-full bg-[#07181f]/10"
									>
										<span
											class="block h-full bg-[#605fd8]"
											:style="{ width: `${progress}%` }"
										/>
									</span>
								</span>
								<template v-else>
									<component
										:is="pideImagen ? Camera : FileUp"
										class="mb-1.5 size-[2.375rem] text-[#4b4ac0]"
										:stroke-width="1.5"
										aria-hidden="true"
									/>
									<strong class="text-[1.125rem] font-bold leading-tight">{{
										invitacion
									}}</strong>
									<span class="text-[0.9375rem] leading-snug text-[#4c595f]">{{
										ayuda
									}}</span>
								</template>
							</span>
							<span
								aria-hidden="true"
								class="taar-cinta"
								style="transform: translateX(-50%)"
							/>
						</button>
					</template>
				</FileUploader>
				<p
					v-if="fallo"
					role="alert"
					class="mt-4 text-[0.9375rem] leading-snug text-ink-red-6"
				>
					{{ fallo }}
				</p>
			</div>
			<div
				v-if="porGanar"
				class="flex items-center gap-4 sm:flex-col sm:text-center"
			>
				<Medalla :medalla="medalla" gris class="w-[4.75rem] shrink-0 sm:w-36" />
				<p class="text-[1rem] leading-snug">
					{{ __('When you upload it you earn the') }}
					<strong class="font-bold">{{
						__('{0} medal').format(medalla.corto)
					}}</strong>
				</p>
			</div>
		</div>

		<div
			v-else
			class="grid items-center gap-x-9 gap-y-6 sm:max-w-[47.5rem] sm:grid-cols-2"
		>
			<a
				:href="attachment"
				target="_blank"
				class="taar-polaroid taar-foco !p-3 !pb-5"
			>
				<img
					v-if="esImagen && !sinVista"
					v-foto-entera
					:src="attachment"
					class="taar-foto aspect-[4/3]"
					:alt="__('Your photo')"
					@sinfoto="sinVista = true"
				/>
				<span
					v-else
					class="grid aspect-[4/3] place-items-center bg-[#f7f5eb] text-[#4c595f]"
				>
					<FileCheck class="size-10" :stroke-width="1.4" aria-hidden="true" />
					<span class="sr-only">{{ __('Open my file') }}</span>
				</span>
				<span
					aria-hidden="true"
					class="taar-cinta"
					style="transform: translateX(-50%)"
				/>
			</a>
			<div class="grid justify-items-start gap-4">
				<h2 class="taar-titulo text-[1.75rem]">{{ recibida }}</h2>
				<div
					v-if="medalla"
					class="flex w-full items-center gap-3.5 rounded-[1.125rem] bg-[#fffa75] px-4 py-3 text-[#07181f]"
				>
					<Medalla :medalla="medalla" viva class="w-20 shrink-0" />
					<p class="text-[1rem] leading-snug">
						<strong class="block font-bold">{{
							__('You earned the {0} medal').format(medalla.corto)
						}}</strong>
						{{ __('It is in your achievements.') }}
					</p>
				</div>
				<div
					v-if="submissionName != 'new' && submissionResource.doc?.comments"
					class="text-[1rem] leading-normal text-ink-gray-7"
					v-html="sanitizeRichHTML(submissionResource.doc.comments)"
				></div>
				<!-- Se pregunta ya con la obra entregada: antes parecía un requisito. -->
				<div
					v-if="pidePermiso && esSuya"
					class="taar-tarjeta w-full p-4 text-[1rem] leading-snug"
					aria-live="polite"
				>
					<template v-if="!contesto">
						<strong class="block font-bold">{{
							__('May we show your piece?')
						}}</strong>
						<p class="mt-1 text-ink-gray-7">
							{{
								__(
									'It could appear on our page or in other TanArtistic spaces.',
								)
							}}
						</p>
						<div class="mt-3.5 flex flex-wrap gap-2.5">
							<button
								v-for="opcion in RESPUESTAS"
								:key="opcion.valor"
								type="button"
								class="taar-boton taar-boton-claro !min-h-11 !w-auto flex-1 whitespace-nowrap !px-4 !py-1"
								:disabled="guardandoPermiso"
								@click="responder(opcion.valor)"
							>
								{{ opcion.texto }}
							</button>
						</div>
					</template>
					<template v-else>
						<p>
							{{
								permiso
									? __('Thank you! We will love to show it.')
									: __('Understood, we will not show it.')
							}}
						</p>
						<button
							type="button"
							class="taar-foco -mb-2 min-h-11 font-bold text-[var(--taar-acento)] underline underline-offset-[3px]"
							@click="contesto = false"
						>
							{{ __('Change my answer') }}
						</button>
					</template>
					<p
						v-if="falloPermiso"
						role="alert"
						class="mt-3 text-[0.9375rem] text-ink-red-6"
					>
						{{ falloPermiso }}
					</p>
				</div>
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
						<button
							type="button"
							class="taar-foco min-h-11 text-[1rem] font-bold text-[var(--taar-acento)] underline underline-offset-[3px]"
							:disabled="uploading"
							@click="openFileSelector"
						>
							{{
								uploading
									? __('Uploading {0}%').format(progress)
									: pideImagen
										? __('Change photo')
										: __('Change file')
							}}
						</button>
					</template>
				</FileUploader>
				<p
					v-if="fallo"
					role="alert"
					class="text-[0.9375rem] leading-snug text-ink-red-6"
				>
					{{ fallo }}
				</p>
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
							"Once the moderator grades your submission, you'll find the details here.",
						)
					}}
					{{ __('Feel free to make edits to your submission if needed.') }}
				</div>
				<div v-if="showUploader()" class="border rounded-lg p-3">
					<div class="font-semibold mb-2">
						{{ __('Upload Assignment') }}
					</div>
					<div class="text-ink-gray-5 text-sm mt-1 mb-4">
						{{ __('Accepted formats: {0}').format(__(assignment.data.type)) }}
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
					<p v-if="pidePermiso" class="text-sm text-ink-gray-7">
						{{ __('May we show this piece?') }}
						<span class="font-semibold text-ink-gray-9">{{
							contesto
								? permiso
									? __('Yes')
									: __('No')
								: permiso
									? __('Only on social media, with their first name')
									: __('No answer yet')
						}}</span>
					</p>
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
import {
	computed,
	defineAsyncComponent,
	inject,
	onBeforeUnmount,
	ref,
	watch,
} from 'vue'
import { Camera, FileCheck, FileUp } from 'lucide-vue-next'
import ShortcutTooltip from '@/components/ShortcutTooltip.vue'
import {
	useKeyboardShortcuts,
	saveShortcut,
} from '@/composables/useKeyboardShortcuts'
import { useRouter } from 'vue-router'
import { validateFile } from '@/utils'
import { vFotoEntera } from '@/utils/fotoEntera'

const Medalla = defineAsyncComponent(
	() => import('@/components/Estudio/Medalla.vue'),
)

const answer = ref(null)
// El permiso para mostrar la obra (taar_lms/obras.py). Solo se pregunta en las
// tareas que van a «Resultados de alumnas», y ya entregadas.
const permiso = ref(false)
const contesto = ref(false)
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
	// Los permisos de antes eran solo para redes: se vuelve a preguntar.
	contesto.value = !!submissionResource.doc.taar_permiso_contestado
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
	return doc
}

const addNewSubmission = () => {
	let doc = prepareSubmissionDoc()
	if (!doc.assignment_attachment && !doc.answer) {
		toast.error(
			__('Please provide an answer or upload a file before submitting.'),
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

	// Solo lo que se cambia aquí: el resto pudo cambiar en otra pantalla.
	const cambios = {
		evaluator: evaluator,
		comments: comments.value,
		answer: answer.value,
		assignment_attachment: attachment.value,
	}
	if (canGradeSubmission.value) cambios.status = submissionResource.doc?.status
	submissionResource.setValue.submit(cambios, {
		onSuccess(data) {
			isDirty.value = false
			if (!esCompacta.value) toast.success(__('Changes saved successfully'))
		},
		onError: alFallarGuardado,
	})
}

const saveSubmission = (file) => {
	fallo.value = ''
	adjuntoAnterior = attachment.value
	isDirty.value = true
	sinVista.value = false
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
		'We could not upload your file. Check your connection and try again. If it fails again, use a lighter one.',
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
			window.location.origin,
		)
}

/** La lección donde está metida esta tarea, o null si se abrió sola. */
const leccionDeAfuera = () => {
	let ruta = window.location.pathname.split('/')
	if (!ruta.includes('courses'))
		ruta = window.parent.location.pathname.split('/')
	if (ruta[2] != 'courses') return null
	const [capitulo, leccion, sobra] = ruta.at(-1).split('-')
	if (!leccion || sobra) return null
	return { curso: ruta[3], capitulo, leccion }
}

const markLessonProgress = () => {
	const donde = leccionDeAfuera()
	if (!donde) return
	return call('lms.lms.api.mark_lesson_progress', {
		course: donde.curso,
		chapter_number: donde.capitulo,
		lesson_number: donde.leccion,
	})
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
		assignment.data?.type,
	)
}

const esCompacta = computed(() => !props.showTitle && showUploader())

const esImagen = computed(() =>
	/\.(jpe?g|png|gif|webp|heic|avif)$/i.test(attachment.value || ''),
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
			window.location.origin,
		)
	})
	observador.observe(el)
})
onBeforeUnmount(() => observador?.disconnect())

const pidePermiso = computed(() => !!assignment.data?.taar_guardar_resultado)

const RESPUESTAS = [
	{ valor: true, texto: __('Yes, of course') },
	{ valor: false, texto: __('I would rather not') },
]
const esSuya = computed(
	() =>
		!!submissionResource.doc?.name &&
		submissionResource.doc.member === user.data?.name,
)
const guardandoPermiso = ref(false)
const falloPermiso = ref('')
// Se da por contestada cuando quedó guardada, no antes.
const responder = async (valor) => {
	guardandoPermiso.value = true
	falloPermiso.value = ''
	try {
		await call('frappe.client.set_value', {
			doctype: 'LMS Assignment Submission',
			name: submissionResource.doc.name,
			fieldname: {
				taar_permiso_publicar: valor ? 1 : 0,
				taar_permiso_contestado: 1,
			},
		})
		permiso.value = valor
		contesto.value = true
	} catch (err) {
		console.error(err)
		falloPermiso.value = __('We could not save your answer. Please try again.')
	} finally {
		guardandoPermiso.value = false
	}
}

/* ── La medalla del curso, si esta es la tarea con la que se gana ─────────── */

const camino = createResource({ url: 'taar_lms.estudio.camino' })
/** Con qué texto invitar depende de si es la obra final: hasta saberlo, no se dice. */
const sabemosQueEs = ref(false)
const esLaFinal = ref(false)
const donde = props.showTitle ? null : leccionDeAfuera()
if (!donde) sabemosQueEs.value = true
else
	// La sesión puede llegar después que la pantalla.
	watch(
		() => user?.data?.name,
		async (quien) => {
			if (!quien) return
			try {
				const { medalla } = (await camino.submit({ curso: donde.curso })) || {}
				esLaFinal.value =
					medalla?.numero === `${donde.capitulo}-${donde.leccion}`
			} catch (err) {
				console.error(err)
			}
			sabemosQueEs.value = true
		},
		{ immediate: true },
	)
const medalla = computed(() => (esLaFinal.value ? camino.data : null))
const porGanar = computed(() => !!medalla.value && !attachment.value)

const sinVista = ref(false)
const pideImagen = computed(() =>
	['Image', 'Image or PDF'].includes(assignment.data?.type),
)
const invitacion = computed(() => {
	if (!pideImagen.value) return __('Upload your file')
	return esLaFinal.value
		? __('Upload the photo of your piece')
		: __('Upload the photo of your exercise')
})
const ayuda = computed(() => {
	if (!pideImagen.value)
		return __('Accepted formats: {0}').format(__(assignment.data.type))
	return assignment.data.type === 'Image or PDF'
		? __('A photo or a PDF')
		: __('Take it now or choose it from your gallery')
})
const recibida = computed(() => {
	if (esLaFinal.value) return __('We received your piece!')
	return pideImagen.value
		? __('We received your exercise!')
		: __('We received your file!')
})
</script>
