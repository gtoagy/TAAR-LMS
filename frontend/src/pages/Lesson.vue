<template>
	<div v-if="lesson.data" class="flex flex-1 flex-col">
		<header
			v-if="!embedded"
			class="sticky top-0 z-10 flex h-16 items-center justify-between gap-2 bg-surface-base px-5 sm:px-10 md:static md:h-auto md:pb-4 md:pt-8"
		>
			<!-- Sube a la pantalla de la que se viene: Proyecto o la ficha del curso. -->
			<router-link
				:to="volver"
				class="taar-foco flex min-h-11 min-w-0 items-center gap-2.5 rounded-full text-[0.9375rem] font-semibold text-ink-gray-9"
			>
				<span class="taar-redondo">
					<ArrowLeft class="size-5" :stroke-width="1.7" aria-hidden="true" />
				</span>
				<span
					class="truncate md:hidden"
					:class="{ 'sr-only': conMateriales && muyAngosto }"
				>
					{{ donde || lesson.data.course_title }}
				</span>
				<span class="hidden truncate md:inline">{{
					lesson.data.course_title
				}}</span>
			</router-link>
			<div class="flex shrink-0 items-center gap-2">
				<router-link
					v-if="isAdmin"
					:to="{
						name: 'CourseDetail',
						params: { courseName: courseName },
						hash: '#course editor',
						query: {
							editLesson: `${chapterNumber}-${lessonNumber}`,
							lessonMode: 'edit',
						},
					}"
				>
					<Button :label="__('Edit')">
						<template #icon>
							<span class="lucide-pencil size-4" />
						</template>
					</Button>
				</router-link>
				<CertificationLinks
					:class="{ 'hidden md:block': conMateriales }"
					:courseName="courseName"
				/>
				<!-- El temario, a un toque. En pantalla ancha vive en su columna, y en un
				     proyecto la tira ya las enseña todas. -->
				<button
					v-if="!proyecto"
					type="button"
					class="taar-foco taar-redondo md:hidden"
					:aria-label="__('Course content')"
					@click="mostrarTemario = true"
				>
					<List class="size-5" :stroke-width="1.7" aria-hidden="true" />
				</button>
				<button
					v-if="conMateriales"
					type="button"
					class="taar-foco flex h-11 shrink-0 items-center gap-2 rounded-full bg-[var(--taar-primary)] pe-3.5 ps-3 text-[0.9375rem] font-bold text-white hover:bg-[var(--taar-primary-hover)]"
					:aria-expanded="mostrarMateriales"
					@click="mostrarMateriales = !mostrarMateriales"
				>
					<Package class="size-5" :stroke-width="1.7" aria-hidden="true" />
					{{ __('Materials') }}
				</button>
			</div>
		</header>
		<div
			:class="
				embedded
					? 'grid h-full grid-cols-1'
					: [
							'taar-hoja-leccion grid flex-1 grid-cols-1 content-start md:gap-8 md:px-10 md:pb-12 xl:max-w-[76rem]',
							materialesEncima
								? 'md:grid-cols-[minmax(0,1fr)_21rem]'
								: 'md:grid-cols-[minmax(0,1fr)_15.5rem]',
						]
			"
		>
			<div v-if="lesson.data.no_preview">
				<div class="shadow rounded-md w-3/4 mt-10 mx-auto text-center p-4">
					<div class="flex items-center justify-center mt-4 gap-x-2">
						<span class="lucide-lock-keyhole size-4 text-ink-gray-5" />
						<div class="text-xl-semibold text-ink-gray-7">
							{{ __('This lesson is locked') }}
						</div>
					</div>
					<div class="mt-1 mb-4 text-ink-gray-7">
						{{ __('You do not have access to this course yet.') }}
					</div>
					<!-- A la ficha del curso, que es donde están todas las salidas:
					     entrar con la membresía, subir de plan o comprarlo suelto. El
					     botón anterior intentaba inscribir en el acto y en un curso de
					     pago solo devolvía un error, dejando a quien llegaba aquí sin
					     ningún camino. -->
					<div class="flex items-center justify-center gap-x-2">
						<router-link
							:to="{
								name: 'CourseDetail',
								params: { courseName: courseName },
							}"
						>
							<Button variant="solid">
								{{ __('View the course') }}
							</Button>
						</router-link>
						<Button v-if="!user.data" @click="redirectToLogin()">
							<template #prefix>
								<span class="lucide-log-in size-4" />
							</template>
							{{ __('Login') }}
						</Button>
					</div>
					<Badge
						theme="blue"
						size="lg"
						v-if="lesson.data.disable_self_learning"
						class="mt-4"
					>
						{{ __('Contact the Administrator to enroll for this course.') }}
					</Badge>
				</div>
			</div>
			<div v-else class="min-w-0 bg-surface-base">
				<div
					class="taar-leccion taar-lectura"
					:class="{
						'taar-con-video': videoPrimero,
						'taar-materiales': esMateriales,
						'pt-5': embedded,
					}"
				>
					<!-- El orden en pantalla lo pone el CSS de abajo: el video, los
					     pasos (o los botones), el título y el resto de la lección. -->
					<nav
						v-if="proyecto"
						class="taar-fila-pasos md:hidden"
						:aria-label="__('Lessons')"
					>
						<TiraLecciones :camino="proyecto" :abierto="numero" />
					</nav>

					<div
						class="taar-mandos hidden items-center justify-between gap-4 md:flex"
					>
						<button
							type="button"
							class="taar-foco flex min-h-11 flex-1 items-center gap-2.5 rounded-full text-[1rem] font-semibold text-ink-gray-9"
							:class="{ invisible: !lesson.data.prev }"
							@click="switchLesson('prev')"
						>
							<ArrowLeft class="size-[1.125rem] shrink-0" aria-hidden="true" />
							{{ nombreDe(lesson.data.prev)?.corto || __('Previous') }}
						</button>
						<button
							type="button"
							class="taar-boton taar-boton-paso !w-auto shrink-0"
							:disabled="terminando"
							@click="terminar()"
						>
							{{ textoDelBoton }}
							<ArrowRight class="size-[1.1875rem]" aria-hidden="true" />
						</button>
						<button
							type="button"
							class="taar-foco flex min-h-11 flex-1 items-center justify-end gap-2.5 rounded-full text-end text-[1rem] font-semibold text-ink-gray-9"
							:class="{ invisible: !lesson.data.next }"
							@click="switchLesson('next')"
						>
							{{ nombreDe(lesson.data.next)?.corto || __('Next') }}
							<ArrowRight class="size-[1.125rem] shrink-0" aria-hidden="true" />
						</button>
					</div>

					<div class="taar-cabeza">
						<h1
							class="taar-titulo"
							:class="
								(paso?.nombre || lesson.data.title).length > 26
									? 'text-[2rem] md:text-[2.5rem]'
									: 'text-[2.625rem] md:text-[3rem]'
							"
						>
							{{ paso?.nombre || lesson.data.title }}
						</h1>
					</div>

					<div
						v-if="
							lesson.data.instructor_content &&
							JSON.parse(lesson.data.instructor_content)?.blocks?.length > 1 &&
							allowInstructorContent()
						"
						class="bg-surface-gray-2 p-3 rounded-md mt-6"
					>
						<div class="text-ink-gray-5 font-medium">
							{{ __('Instructor Notes') }}
						</div>
						<div
							id="instructor-content"
							class="ProseMirror prose prose-table:table-fixed prose-td:p-2 prose-th:p-2 prose-td:border prose-th:border prose-td:border-outline-gray-2 prose-th:border-outline-gray-2 prose-td:relative prose-th:relative prose-th:bg-surface-gray-2 prose-sm max-w-none !whitespace-normal"
						></div>
					</div>
					<div
						v-else-if="lesson.data.instructor_notes"
						class="taar-enlaces-fuera ProseMirror prose prose-table:table-fixed prose-td:p-2 prose-th:p-2 prose-td:border prose-th:border prose-td:border-outline-gray-2 prose-th:border-outline-gray-2 prose-td:relative prose-th:relative prose-th:bg-surface-gray-2 prose-sm max-w-none !whitespace-normal mt-8"
					>
						<LessonContent :content="lesson.data.instructor_notes" />
					</div>
					<div
						v-if="lesson.data.content"
						@mouseup="toggleInlineMenu"
						class="ProseMirror prose prose-table:table-fixed prose-td:p-2 prose-th:p-2 prose-td:border prose-th:border prose-td:border-outline-gray-2 prose-th:border-outline-gray-2 prose-td:relative prose-th:relative prose-th:bg-surface-gray-2 max-w-none !whitespace-normal taar-contenido"
					>
						<div id="editor"></div>
					</div>
					<div
						v-else
						class="taar-enlaces-fuera ProseMirror prose prose-table:table-fixed prose-td:p-2 prose-th:p-2 prose-td:border prose-th:border prose-td:border-outline-gray-2 prose-th:border-outline-gray-2 prose-td:relative prose-th:relative prose-th:bg-surface-gray-2 prose-sm max-w-none !whitespace-normal mt-8"
					>
						<LessonContent
							v-if="lesson.data?.body"
							:content="lesson.data.body"
							:youtube="lesson.data.youtube"
							:quizId="lesson.data.quiz_id"
						/>
					</div>
					<button
						v-if="lesson.data.membership && leccionCompletada"
						type="button"
						class="taar-foco taar-pie min-h-11 self-start text-[0.9375rem] font-semibold text-ink-gray-6 underline"
						@click="desmarcar"
					>
						{{ __('Mark as Incomplete') }}
					</button>
					<div
						v-if="
							CON_NOTAS_Y_PREGUNTAS &&
							lesson.data &&
							(allowDiscussions || tabs.length > 1)
						"
						class="taar-enlaces-fuera mt-10 pb-5 pt-5 sm:pb-20 border-t px-5"
					>
						<TabButtons
							v-if="tabs.length > 1"
							:buttons="tabs"
							v-model="currentTab"
							class="w-fit mb-10"
						/>
						<Notes
							v-if="currentTab === 'Notes'"
							:lesson="lesson.data?.name"
							v-model:notes="notes"
							@updateNotes="updateNotes"
						/>
						<Discussions
							v-else-if="allowDiscussions"
							:title="'Questions'"
							:newLabel="__('Ask a question')"
							:doctype="'Course Lesson'"
							:docname="lesson.data.name"
							:key="lesson.data.name"
							:emptyStateText="
								__('Ask a question to get help from the community.')
							"
						/>
					</div>
				</div>
			</div>
			<div v-if="!embedded" class="hidden md:block">
				<ColumnaProyecto
					v-if="proyecto && !isMobile"
					:class="{ invisible: materialesEncima }"
					:camino="proyecto"
					:abierto="numero"
					:sesion="sesionesEnVivo.data?.proxima"
				/>
				<div
					v-else-if="temario && !isMobile"
					class="sticky top-6 flex max-h-[calc(100vh-7.5rem)] flex-col text-ink-gray-9"
					:class="{ invisible: materialesEncima }"
				>
					<h2 class="taar-titulo mb-3 px-3 text-[1.375rem]">
						{{ __('Lessons') }}
					</h2>
					<div class="min-h-0 flex-1 overflow-y-auto">
						<TemarioCurso
							:camino="temario"
							:abierto="numero"
							:progreso="lesson.data.membership ? lessonProgress || 0 : null"
						/>
					</div>
				</div>
				<div
					v-else-if="sinCamino"
					class="taar-tarjeta sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto"
				>
					<StudentLessonSidebar
						:courseName="courseName"
						:courseTitle="lesson.data.course_title"
						:progress="lessonProgress"
						:selectedLessonNumber="numero"
						:completedLesson="completedLesson"
						:uncompletedLesson="uncompletedLesson"
						:withProgress="lesson.data.membership ? true : false"
					/>
				</div>
			</div>
		</div>

		<!-- En el celular, el botón siempre a la mano. Mientras está, la píldora
		     de navegación se aparta (estilos de abajo). -->
		<div
			v-if="!embedded && !lesson.data.no_preview"
			class="taar-barra-paso md:hidden"
		>
			<button
				type="button"
				class="taar-boton taar-boton-paso"
				:disabled="terminando"
				@click="terminar()"
			>
				{{ textoDelBoton }}
				<ArrowRight class="size-[1.1875rem]" aria-hidden="true" />
			</button>
		</div>
	</div>
	<MandosVideo
		v-for="player in conMandos"
		:key="player.taar.clave"
		:player="player"
		:textoSiguiente="embedded ? '' : textoDeSeguir"
		@siguiente="terminar({ celebrar: false })"
	/>
	<FichaMaterial v-model="materialAbierto" />
	<!-- En la computadora van al lado, para leerlos sin tapar el video. -->
	<PanelLateral
		v-if="conMateriales && caben"
		v-model="mostrarMateriales"
		:titulo="__('Materials')"
		libre
	>
		<Materiales
			:key="materiales"
			class="px-6 pb-8"
			:curso="courseName"
			:numero="materiales"
			:referencias="referencias"
		/>
	</PanelLateral>
	<Hoja
		v-else-if="conMateriales"
		v-model="mostrarMateriales"
		:titulo="__('Materials')"
	>
		<Materiales
			:key="materiales"
			:curso="courseName"
			:numero="materiales"
			:referencias="referencias"
		/>
	</Hoja>
	<Hoja
		v-if="temario"
		v-model="mostrarTemario"
		:titulo="__('Course content')"
	>
		<TemarioCurso
			class="-mx-3"
			:camino="temario"
			:abierto="numero"
			:progreso="lesson.data.membership ? lessonProgress || 0 : null"
			@click="(e) => e.target.closest('a') && (mostrarTemario = false)"
		/>
	</Hoja>
	<PasoTerminado
		v-if="celebrando"
		:pasos="proyecto.pasos"
		:orden="ordenDelPaso"
		:siguiente="textoDeSeguir"
		@seguir="seguir"
		@terminar="router.push({ name: 'Home' })"
		@cerrar="celebrando = false"
	/>
	<MedallaGanada
		v-if="medallaGanada"
		:medalla="medallaGanada"
		@cerrar="cerrarMedalla"
	/>
	<PanelLateral
		v-if="lesson.data && !embedded && !proyecto && !temario"
		v-model="mostrarTemario"
	>
		<StudentLessonSidebar
			:courseName="courseName"
			:courseTitle="lesson.data.course_title"
			:progress="lessonProgress"
			:selectedLessonNumber="numero"
			:completedLesson="completedLesson"
			:uncompletedLesson="uncompletedLesson"
			:withProgress="lesson.data.membership ? true : false"
		/>
	</PanelLateral>
	<InlineLessonMenu
		v-if="CON_NOTAS_Y_PREGUNTAS && lesson.data?.name"
		v-model="showInlineMenu"
		:lesson="lesson.data?.name"
		v-model:notes="notes"
		@updateNotes="updateNotes"
	/>
	<VideoStatistics
		v-if="isAdmin"
		v-model="showStatsDialog"
		:lessonName="lesson.data?.name"
		:lessonTitle="lesson.data?.title"
	/>
</template>
<script setup>
import {
	Badge,
	Button,
	call,
	createListResource,
	createResource,
	TabButtons,
	toast,
	usePageMeta,
} from 'frappe-ui'
import {
	defineAsyncComponent,
	computed,
	watch,
	inject,
	ref,
	shallowRef,
	onMounted,
	onBeforeUnmount,
	nextTick,
} from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
	getEditorTools,
	enablePlyr,
	highlightText,
	sanitizeEditorJs,
} from '@/utils'
import { sessionStore } from '@/stores/session'
import { useSidebar } from '@/stores/sidebar'
import { useSettings } from '@/stores/settings'
import {
	resolveDwellSeconds,
	resolveVideoPercent,
	isPlaybackError,
	isVideoComplete,
	shouldStartDwellTimer,
	shouldAttachVideoFallback,
} from '@/utils/lessonProgress'
import { ArrowLeft, ArrowRight, List, Package } from 'lucide-vue-next'
import { useMediaQuery } from '@vueuse/core'
import { vestirMateriales } from '@/utils/materiales'
import { materialesPara, referenciasPara } from '@/utils/temario'
import ColumnaProyecto from '@/components/Estudio/ColumnaProyecto.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import MandosVideo from '@/components/Estudio/MandosVideo.vue'
import FichaMaterial from '@/components/Estudio/FichaMaterial.vue'
import Materiales from '@/components/Estudio/Materiales.vue'
import TemarioCurso from '@/components/Estudio/TemarioCurso.vue'
import TiraLecciones from '@/components/Estudio/TiraLecciones.vue'
import PasoTerminado from '@/components/Estudio/PasoTerminado.vue'
import { pedirSesiones, sesionesEnVivo } from '@/utils/envivo'
import {
	idDeVideo,
	posicionParaGuardar,
	posicionReciente,
	puntoParaRetomar,
	recordarPosicion,
} from '@/utils/retomar'
import { rutaDeLeccion } from '@/utils/estudio'
import { pintarIndicaciones } from '@/utils/indicaciones'
import EditorJS from '@editorjs/editorjs'
import LessonContent from '@/components/LessonContent.vue'
import Discussions from '@/components/Discussions.vue'
import CertificationLinks from '@/components/CertificationLinks.vue'
import VideoStatistics from '@/components/Modals/VideoStatistics.vue'
import { hasVideoContent } from '@/utils/video'
import PanelLateral from '@/components/PanelLateral.vue'
import StudentLessonSidebar from '@/components/StudentLessonSidebar.vue'
import Notes from '@/components/Notes/Notes.vue'
import InlineLessonMenu from '@/components/Notes/InlineLessonMenu.vue'
import { getLmsRoute } from '@/utils/basePath'
import { abrirEnlacesDeFuera } from '@/utils/enlacesFuera'
import { useScreenSize } from '@/utils/composables'

const { isMobile } = useScreenSize()

const user = inject('$user')
const socket = inject('$socket')
const router = useRouter()
const route = useRoute()
const allowDiscussions = ref(false)
// TanArtistic: las notas y las preguntas de debajo de la lección están
// apagadas. Las alumnas preguntan por WhatsApp y en la comunidad, y ahí abajo
// solo hacían ruido. Con esto en `true` vuelve todo: las pestañas, el botón
// del modo sin distracciones y el menú de notas al seleccionar texto.
const CON_NOTAS_Y_PREGUNTAS = false
const editor = ref(null)
const instructorEditor = ref(null)
const lessonProgress = ref(0)
const showStatsDialog = ref(false)
const hasQuiz = ref(false)
const timer = ref(0)
const { brand } = sessionStore()
const sidebarStore = useSidebar()
const plyrSources = shallowRef([])
// En la vista previa del editor un video puede traer ya la barra de Plyr.
const conMandos = computed(() => plyrSources.value.filter((p) => p.taar?.mandos))
const showInlineMenu = ref(false)
const mostrarTemario = ref(false)
const currentTab = ref(null)
const completedLesson = ref(null)
// La otra cara de `completedLesson`: la lección que se acaba de desmarcar, para
// que el panel pueda apagar su palomita sin recargar el temario entero.
const uncompletedLesson = ref(null)
// Estado de la lección en pantalla. Vive aparte de `lesson.data.progress`
// porque ese valor lo trae el servidor al cargar y no se mueve después: sin
// esto, el `timeupdate` del vídeo —que salta cuatro veces por segundo— lanzaría
// una ráfaga de peticiones sobre una lección ya marcada.
const leccionCompletada = ref(false)
const settingsStore = useSettings()
let timerInterval = null

const tabs = ref([])

const props = defineProps({
	courseName: {
		type: String,
		required: true,
	},
	chapterNumber: {
		type: String,
		required: true,
	},
	lessonNumber: {
		type: String,
		required: true,
	},
	embedded: {
		type: Boolean,
		default: false,
	},
})

const emit = defineEmits([
	'select-lesson',
	'lesson-completed',
	'progress-updated',
])

// Exposed for the parent so the CourseEditor preview can render the same
// Prev / Next controls as the student header but place them in
// the page-level LayoutHeader instead of inside the lesson body.
defineExpose({
	switchLesson: (direction) => switchLesson(direction),
	hasPrev: computed(() => Boolean(lesson.data?.prev)),
	hasNext: computed(() => Boolean(lesson.data?.next)),
	lessonHasVideo: () => lessonHasVideo.value,
	showVideoStats: () => showVideoStats(),
	lessonName: () => lesson.data?.name,
	lessonTitle: () => lesson.data?.title,
})

let collapsedByLesson = false
const isCourseAdmin = () =>
	Boolean(user.data?.is_moderator || user.data?.is_instructor)

onMounted(() => {
	startTimer()
	document.addEventListener('click', abrirEnlacesDeFuera)
	document.addEventListener('visibilitychange', guardarAlSalir)
	window.addEventListener('message', alEntregarTarea)
	marcarPrimeraLeccion()
	// Keep the app sidebar open for admins/instructors so they can navigate
	// while reviewing; only collapse it for students when the video needs the room.
	if (!props.embedded && !isCourseAdmin() && window.innerWidth < 1200) {
		sidebarStore.isSidebarCollapsed = true
		collapsedByLesson = true
	}
	socket.on('update_lesson_progress', (data) => {
		if (data.course === props.courseName) {
			lessonProgress.value = data.progress
			emit('progress-updated', data.progress)
		}
	})
})

// Que una alumna llegue a abrir una lección es el último escalón del embudo, y
// el que de verdad importa: es la diferencia entre haber pagado y haber
// empezado. No sirve mirar el progreso del curso, porque ese registro solo nace
// cuando la lección se termina —al acabarse el vídeo—, no al abrirla.
//
// La marca en el navegador evita llamar al servidor cada vez que abre una
// lección durante meses: al servidor solo le interesa la primera.
const marcarPrimeraLeccion = () => {
	const CLAVE = 'taar-primera-leccion'
	try {
		if (localStorage.getItem(CLAVE)) return
		localStorage.setItem(CLAVE, '1')
	} catch (e) {
		/* sin almacenamiento se llama igual: es idempotente en el servidor */
	}
	call('taar_lms.api.marcar_paso', { paso: 'leccion' }).catch(() => {})
}

onBeforeUnmount(() => {
	document.removeEventListener('click', abrirEnlacesDeFuera)
	document.removeEventListener('visibilitychange', guardarAlSalir)
	window.removeEventListener('message', alEntregarTarea)
	if (!props.embedded && collapsedByLesson)
		sidebarStore.isSidebarCollapsed = false
	trackVideoWatchDuration()
})

const lesson = createResource({
	url: 'lms.lms.utils.get_lesson',
	makeParams(values) {
		return {
			course: props.courseName,
			chapter: values ? values.chapter : props.chapterNumber,
			lesson: values ? values.lesson : props.lessonNumber,
		}
	},
	auto: true,
})

const setupLesson = (data) => {
	if (Object.keys(data).length === 0) {
		router.push({
			name: 'CourseDetail',
			params: { courseName: props.courseName },
		})
		return
	}
	if (data.is_scorm_package) {
		router.push({
			name: 'SCORMChapter',
			params: {
				courseName: props.courseName,
				chapterName: data.chapter_name,
			},
		})
	}
	lessonProgress.value = data.membership?.progress
	if (data.content) editor.value = renderEditor('editor', data.content)
	if (
		data.instructor_content &&
		JSON.parse(data.instructor_content)?.blocks?.length > 1
	)
		instructorEditor.value = renderEditor(
			'instructor-content',
			data.instructor_content,
		)
	editor.value?.isReady.then(() => {
		checkIfDiscussionsAllowed()
		const lugar = document.getElementById('editor')
		if (!lugar || data.name !== lesson.data?.name) return
		acomodar(lugar)
		if (esMateriales.value)
			vestirMateriales(lugar, {
				curso: props.courseName,
				abrir: (m) => (materialAbierto.value = m),
			})
		else pintarIndicaciones(lugar, data.name)
	})
	checkQuiz()
}

const checkQuiz = () => {
	if (!editor.value && lesson.body) {
		const quizRegex = /\{\{ Quiz\(".*"\) \}\}/
		hasQuiz.value = quizRegex.test(lesson.body)
		if (!hasQuiz.value) {
			allowDiscussions.value = true
		} else {
			allowDiscussions.value = false
		}
	}
}

const renderEditor = (holder, content) => {
	if (document.getElementById(holder))
		document.getElementById(holder).innerHTML = ''
	return new EditorJS({
		holder: holder,
		tools: getEditorTools(),
		data: sanitizeEditorJs(JSON.parse(content)),
		readOnly: true,
		defaultBlock: 'embed',
		i18n: {
			direction: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
		},
	})
}

// Video-ended fires markProgress + trackVideoWatchDuration in parallel,
// and trackVideoWatchDuration's getPlyrSourceDetails calls markProgress
// again. Without an in-flight guard the two save_progress requests race
// and the second one fails with TimestampMismatchError on LMS Enrollment.
let progressSubmitting = false
// Qué lección se está guardando ahora mismo. Hace falta porque "Siguiente"
// marca y navega en el mismo gesto: cuando el servidor contesta, `lesson.data`
// ya es la lección de al lado, y sin esto la palomita caería sobre ella.
let leccionEnVuelo = null
// La lección que el servidor no quiso cerrar porque falta la tarea o el
// cuestionario. El video avisa cuatro veces por segundo: sin recordarlo, cada
// aviso volvería a preguntar lo mismo.
let leccionDetenida = null
const markProgress = () => {
	if (progressSubmitting) return
	// Only enrolled students record progress; a moderator previewing has no
	// membership row so save_progress would no-op server-side but still
	// flip the in-memory `completedLesson` and show a green tick that
	// vanishes on refresh.
	if (
		!user.data ||
		!lesson.data ||
		!lesson.data.membership ||
		leccionCompletada.value
	)
		return
	progressSubmitting = true
	leccionEnVuelo = lesson.data.name
	progress.submit(
		{},
		{
			onSuccess() {
				progressSubmitting = false
			},
			onError(err) {
				progressSubmitting = false
				console.error(err)
			},
		},
	)
}

const progress = createResource({
	url: 'lms.lms.doctype.course_lesson.course_lesson.mark_lesson_complete',
	makeParams() {
		return {
			lesson: lesson.data.name,
			course: props.courseName,
		}
	},
	onSuccess(data) {
		lessonProgress.value = data.progress
		emit('progress-updated', data.progress)
		const name = leccionEnVuelo
		// Solo se da por hecha si el servidor la cerró: con una tarea sin
		// entregar contesta que no, y pintarla hecha dejaba salir sin subir la foto.
		if (!data.completed) {
			leccionDetenida = name
			return
		}
		// El porcentaje es del curso entero y vale siempre; lo demás solo si
		// seguimos en la lección que se marcó.
		if (name === lesson.data?.name) leccionCompletada.value = true
		uncompletedLesson.value = null
		completedLesson.value = name
		// Tell the parent (CourseEditor preview) so it can flip the
		// sidebar's green tick and update the percentage without waiting
		// for a refresh of the course resource.
		if (name) emit('lesson-completed', name)
	},
})

// La tarea vive en un iframe y avisa cuando la entrega ya quedó guardada.
const alEntregarTarea = (e) => {
	if (e.origin !== window.location.origin || !e.data?.taarTareaEntregada) return
	if (
		![...document.querySelectorAll('#editor iframe')].some(
			(marco) => marco.contentWindow === e.source,
		)
	)
		return
	leccionDetenida = null
	markProgress()
	const { medalla } = delCurso.value || {}
	if (medalla?.con === 'foto' && medalla.numero === numero.value) ganarMedalla()
}

// El botón manual habla con el servidor por su cuenta y vuelve con el
// porcentaje ya recalculado; aquí solo hay que repartirlo por la pantalla.
const alMarcarAMano = (data) => {
	const name = lesson.data?.name
	lessonProgress.value = data.progress
	leccionCompletada.value = true
	uncompletedLesson.value = null
	completedLesson.value = name
	if (name) emit('lesson-completed', name)
	emit('progress-updated', data.progress)
}

const alDesmarcar = (data) => {
	lessonProgress.value = data.progress
	leccionCompletada.value = false
	completedLesson.value = null
	uncompletedLesson.value = lesson.data?.name
	emit('progress-updated', data.progress)
}

const notes = createListResource({
	doctype: 'LMS Lesson Note',
	filters: {
		lesson: lesson.data?.name,
		member: user.data?.name,
	},
	fields: ['name', 'color', 'highlighted_text', 'note'],
	cache: ['notes', lesson.data?.name, user.data?.name],
	onSuccess(data) {
		data.forEach((note) => {
			setTimeout(() => {
				highlightText(note)
			}, 500)
		})
	},
})

const switchLesson = (direction) => {
	trackVideoWatchDuration()
	// Pasar de lección cuenta como haberla terminado. Hacia atrás no: volver
	// sobre lo anterior no es haber avanzado.
	if (direction === 'next') markProgress()
	let lessonIndex =
		direction === 'prev'
			? lesson.data.prev.split('.')
			: lesson.data.next.split('.')

	const [chapterNumber, lessonNumber] = lessonIndex
	// In the embedded editor preview, navigate the parent's selection so the
	// pane swaps in place instead of routing away to /lesson/...
	if (props.embedded) {
		emit('select-lesson', { chapterNumber, lessonNumber })
		return
	}

	router.push({
		name: 'Lesson',
		params: {
			courseName: props.courseName,
			chapterNumber,
			lessonNumber,
		},
	})
}

watch(
	[() => route.params.chapterNumber, () => route.params.lessonNumber],
	async (
		[newChapterNumber, newLessonNumber],
		[oldChapterNumber, oldLessonNumber],
	) => {
		if (newChapterNumber || newLessonNumber) {
			// Por las manchas o el temario no se pasa por «Siguiente».
			trackVideoWatchDuration()
			plyrSources.value = []
			await nextTick()
			resetLessonState(newChapterNumber, newLessonNumber)
			updateNotes()
			checkIfDiscussionsAllowed()
			checkQuiz()
		}
	},
)

const resetLessonState = (newChapterNumber, newLessonNumber) => {
	editor.value = null
	instructorEditor.value = null
	allowDiscussions.value = false
	lesson.submit({
		chapter: newChapterNumber,
		lesson: newLessonNumber,
	})
	videoFallbackArmed = false
	fallbackGeneration++
	clearInterval(timerInterval)
	timer.value = 0
	// El estado de la lección anterior no vale para la que entra; el watch de
	// `lesson.data` lo repone en cuanto el servidor contesta.
	leccionCompletada.value = false
	leccionDetenida = null
	uncompletedLesson.value = null
}

const GUARDAR_VIDEO = 'lms.lms.api.track_video_watch_duration'
const avanceDelVideo = () => {
	if (!lesson.data?.membership) return
	const videos = [...getVideoDetails(), ...getPlyrSourceDetails()].filter(
		(video) => video.source,
	)
	return videos.length ? { lesson: lesson.data.name, videos } : undefined
}

// De uno en uno: dos guardados a la vez del mismo video crean dos registros.
let guardados = Promise.resolve()
let ultimoGuardado = 0
const GUARDAR_CADA_MS = 15000
const trackVideoWatchDuration = () => {
	const avance = avanceDelVideo()
	if (!avance) return
	ultimoGuardado = Date.now()
	guardados = guardados
		.then(() => call(GUARDAR_VIDEO, avance))
		.catch((err) => console.warn('[Lesson] video sin guardar:', err))
}

// Al cambiar de app o cerrarla no hay otra oportunidad: `keepalive` deja que el
// envío termine aunque la página ya no esté.
const guardarAlSalir = () => {
	const avance = document.hidden && avanceDelVideo()
	if (!avance) return
	fetch(`/api/method/${GUARDAR_VIDEO}`, {
		method: 'POST',
		keepalive: true,
		headers: {
			'Content-Type': 'application/json',
			'X-Frappe-CSRF-Token': window.csrf_token,
		},
		body: JSON.stringify(avance),
	}).catch(() => {})
}

// Cuánto hay que ver de un vídeo para darlo por visto. Configurable en Ajustes
// porque el final de un vídeo casi nunca es contenido: son la despedida y los
// créditos, y exigir el último segundo dejaba lecciones sin cerrar.
const umbralVideo = computed(() =>
	resolveVideoPercent(settingsStore.settings?.data?.video_completion_percent),
)

const getVideoDetails = () => {
	let details = []
	const videos = document.querySelectorAll('video')
	if (videos.length > 0) {
		videos.forEach((video) => {
			if (isVideoComplete(video.currentTime, video.duration, umbralVideo.value))
				markProgress()
			details.push({
				source: video.src,
				watch_time: video.currentTime,
				...(video.played.length && {
					last_position: posicionParaGuardar(video.currentTime, video.duration),
				}),
			})
		})
	}
	return details
}

const getPlyrSourceDetails = () => {
	let details = []
	plyrSources.value.forEach((source) => {
		if (isVideoComplete(source.currentTime, source.duration, umbralVideo.value))
			markProgress()
		// Abrir la lección sin darle al video no mueve dónde se quedó.
		if (!source.taar?.corrio) return
		const src = source.taar.fuente || cleanYouTubeUrl(source.source)
		const last_position = posicionParaGuardar(
			source.currentTime,
			source.duration,
		)
		recordarPosicion(src, last_position)
		details.push({
			source: src,
			watch_time: source.currentTime,
			last_position,
		})
	})
	return details
}

const cleanYouTubeUrl = (url) => {
	if (!url) return url
	const urlObj = new URL(url)
	urlObj.searchParams.delete('t')
	return urlObj.toString()
}

watch(
	() => lesson.data,
	async (data) => {
		// Se elige una lección desde el panel y el panel se aparta solo: dejarlo
		// abierto sobre la lección recién abierta obliga a cerrarlo a mano.
		mostrarTemario.value = false
		leccionCompletada.value = Boolean(data?.progress)
		hechaAlEntrar.value = leccionCompletada.value
		pedirCamino()
		setupLesson(data)
		// Settings drive dwell + enforcement; if they haven't resolved yet
		// the timer reads undefined and falls back to 30s. Await the
		// resource so the admin-configured dwell time wins from the first
		// lesson load.
		if (settingsStore.settings?.promise) {
			try {
				await settingsStore.settings.promise
			} catch {}
		}
		startTimer()
		await getPlyrSource()
		updateNotes()
		const hasVideoListener =
			plyrSources.value.length > 0 || !!document.querySelector('video')
		const enforceVideo = Number(
			settingsStore.settings?.data?.enforce_video_completion ?? 0,
		)
		// When the lesson has video AND enforcement is on, suppress dwell so
		// completion is gated on play-to-end. When enforcement is off, dwell
		// runs for every lesson type — including YouTube/Plyr — so admins can
		// set a short dwell to mark video lessons complete without a full
		// playthrough.
		if (!shouldStartDwellTimer({ hasVideo: hasVideoListener, enforceVideo })) {
			clearInterval(timerInterval)
		}
		if (
			shouldAttachVideoFallback({ hasVideo: hasVideoListener, enforceVideo })
		) {
			document.querySelectorAll('video').forEach((video) => {
				if (video._lmsErrorAttached) return
				video._lmsErrorAttached = true
				const gen = fallbackGeneration
				video.addEventListener(
					'error',
					() => {
						if (gen !== fallbackGeneration) return
						fallbackToDwellTimer('html5-video-error')
					},
					{ once: true },
				)
			})
		}
	},
)

const getPlyrSource = async () => {
	await nextTick()
	if (plyrSources.value.length == 0) {
		plyrSources.value = await enablePlyr({
			mandos: true,
			desde: (fuente) =>
				puntoParaRetomar(
					posicionReciente(fuente) ||
						lesson.data.videos?.find(
							(video) => idDeVideo(video.source) === idDeVideo(fuente),
						),
					hechaAlEntrar.value,
				),
		})
		const enforceVideo = Number(
			settingsStore.settings?.data?.enforce_video_completion ?? 0,
		)
		if (
			shouldAttachVideoFallback({
				hasVideo: plyrSources.value.length > 0,
				enforceVideo,
			})
		) {
			plyrSources.value.forEach((player) => {
				let readyFired = false
				const gen = fallbackGeneration
				player.on('ready', () => {
					readyFired = true
				})
				player.on('error', (event) => {
					if (gen !== fallbackGeneration) return
					if (!isPlaybackError(player.media?.error)) return
					fallbackToDwellTimer(
						'plyr-error: ' + (event?.detail?.message || 'unknown'),
					)
				})
				setTimeout(() => {
					if (gen !== fallbackGeneration) return
					if (videoYaCargado(player, readyFired)) return
					fallbackToDwellTimer('plyr-sin-cargar-' + ESPERA_VIDEO / 1000 + 's')
				}, ESPERA_VIDEO)
			})
		}
	}
	updateVideoWatchDuration()
}

const updateVideoWatchDuration = () => {
	if (lesson.data.videos && lesson.data.videos.length > 0) {
		lesson.data.videos.forEach((video) => {
			// Los de Vimeo y YouTube ya abren donde iban (enablePlyr).
			if (!/youtube|vimeo/.test(video.source)) updateVideoTime(video)
		})
	}
	attachVideoEndedListeners()
}

const attachVideoEndedListeners = () => {
	const onVideoEnded = () => {
		markProgress()
		trackVideoWatchDuration()
	}

	// El umbral se mira mientras el vídeo corre, no solo al terminarlo: si se
	// comprobara únicamente al salir de la lección, quien ve el noventa por
	// ciento y se queda ahí no vería nunca aparecer su palomita. `markProgress`
	// ya se protege sola de repetirse, que es lo que hace esto viable con un
	// evento que salta cuatro veces por segundo.
	const onTimeUpdate = (player) => {
		if (Date.now() - ultimoGuardado > GUARDAR_CADA_MS) trackVideoWatchDuration()
		if (leccionDetenida === lesson.data?.name) return
		if (isVideoComplete(player.currentTime, player.duration, umbralVideo.value))
			markProgress()
	}

	document.querySelectorAll('video').forEach((video) => {
		if (!video._lmsEndedAttached) {
			video.addEventListener('ended', onVideoEnded)
			video.addEventListener('timeupdate', () => onTimeUpdate(video))
			video._lmsEndedAttached = true
		}
	})

	plyrSources.value.forEach((plyrSource) => {
		if (!plyrSource._lmsEndedAttached) {
			plyrSource.on('ended', onVideoEnded)
			plyrSource.on('playing', () => {
				if (!plyrSource.taar.corrio) ultimoGuardado = Date.now()
				plyrSource.taar.corrio = true
			})
			plyrSource.on('pause', trackVideoWatchDuration)
			plyrSource.on(
				'timeupdate',
				() => plyrSource.playing && onTimeUpdate(plyrSource),
			)
			plyrSource.on('statechange', (event) => {
				if (event.detail?.code === 0) onVideoEnded()
			})
			plyrSource._lmsEndedAttached = true
		}
	})
}

const updateVideoTime = (video) => {
	const videos = document.querySelectorAll('video')
	if (videos.length > 0) {
		videos.forEach((vid) => {
			if (vid.src === video.source) {
				const segundo = puntoParaRetomar(video, hechaAlEntrar.value)
				const poner = () => {
					vid.currentTime = segundo < vid.duration ? segundo : 0
				}
				if (vid.readyState >= 1) poner()
				else vid.addEventListener('loadedmetadata', poner)
			}
		})
	}
}

// Cuánto se espera antes de dar un vídeo por perdido. Los vídeos de la escuela
// están alojados en Vimeo, y con datos móviles el reproductor tarda: quince
// segundos se quedaban cortos y el aviso saltaba con el vídeo ya en pantalla.
const ESPERA_VIDEO = 30000

/**
 * Si el reproductor ya tiene el vídeo, mire por donde se mire.
 *
 * No basta con esperar el evento `ready`: Plyr no lo vuelve a emitir si el
 * reproductor ya estaba listo cuando nos suscribimos, así que hay que
 * preguntarle por su estado. Y si sabe cuánto dura el vídeo es que lo cargó
 * —esa duración se la acaba de decir Vimeo—, que es la prueba definitiva.
 */
const videoYaCargado = (player, readyFired) => {
	if (readyFired || player?.ready) return true
	const duracion = Number(player?.duration)
	return Number.isFinite(duracion) && duracion > 0
}

let videoFallbackArmed = false
let fallbackGeneration = 0

/**
 * Pasa a marcar la lección por tiempo. En silencio, a propósito.
 *
 * Antes esto avisaba con un "el vídeo no se pudo cargar". El aviso salía en el
 * teléfono con el vídeo reproduciéndose delante, porque los vídeos viven dentro
 * de un marco de Vimeo y desde fuera no hay forma fiable de saber qué pasa ahí
 * dentro: cualquier tropiezo del reproductor llegaba aquí como un fallo.
 *
 * Y aunque fuera cierto, el aviso no le sirve a quien lo lee: no puede hacer
 * nada con esa información. Lo que necesita es escribir, y para eso tiene el
 * Soporte en el panel. Lo que de verdad la protege es esto de aquí abajo —que
 * su lección se marque igual—, y eso sigue funcionando.
 *
 * `reason` se queda en la consola: si algún día hay que investigar de verdad
 * por qué un vídeo no carga, ahí está el rastro.
 */
const fallbackToDwellTimer = (reason) => {
	// Solo importa para una alumna inscrita cuyo progreso se está siguiendo: en
	// la vista previa del editor no hay nada que marcar.
	if (props.embedded || !lesson.data?.membership) return
	if (videoFallbackArmed) return
	videoFallbackArmed = true
	console.warn('[Lesson] video fallback engaged:', reason)
	clearInterval(timerInterval)
	timer.value = 0
	startTimer()
}

const startTimer = () => {
	if (!lesson.data?.membership) return
	const dwell = resolveDwellSeconds(
		settingsStore.settings?.data?.lesson_dwell_time,
	)
	if (dwell === null) return
	timerInterval = setInterval(() => {
		timer.value++
		if (timer.value >= dwell) {
			clearInterval(timerInterval)
			markProgress()
		}
	}, 1000)
}

onBeforeUnmount(() => {
	clearInterval(timerInterval)
})

const checkIfDiscussionsAllowed = () => {
	hasQuiz.value = false
	if (lesson.data?.content) {
		try {
			JSON.parse(lesson.data.content)?.blocks?.forEach((block) => {
				if (block.type === 'quiz') {
					hasQuiz.value = true
				}
			})
		} catch {
			// legacy markdown lessons
		}
	}

	if (
		!hasQuiz.value &&
		(lesson.data?.membership ||
			user.data?.is_moderator ||
			user.data?.is_instructor)
	) {
		allowDiscussions.value = true
	} else {
		allowDiscussions.value = false
	}
}

const isAdmin = computed(() => {
	let isInstructor = lesson.data?.instructors?.includes(user.data?.name)
	return user.data?.is_moderator || isInstructor
})

// The video-statistics button only makes sense when the lesson actually has a
// video; showing it for text-only lessons opened an empty modal and logged a
// console error.
const lessonHasVideo = computed(() => hasVideoContent(lesson.data))

const allowInstructorContent = () => {
	if (window.read_only_mode) return false
	return isAdmin.value
}

const toggleInlineMenu = async () => {
	showInlineMenu.value = false
	await nextTick()
	let selection = window.getSelection()
	if (selection.toString()) {
		showInlineMenu.value = true
	}
}

const showVideoStats = () => {
	showStatsDialog.value = true
}

const updateNotes = () => {
	if (!user.data) return
	notes.update({
		filters: {
			lesson: lesson.data?.name,
			member: user.data?.name,
		},
	})
	notes.reload()
}

watch(allowDiscussions, () => {
	if (!isAdmin.value) {
		if (!tabs.value.find((tab) => tab.value === 'Notes')) {
			tabs.value.push({
				label: __('Notes'),
				value: 'Notes',
			})
		}
		currentTab.value = 'Notes'
	} else {
		currentTab.value = allowDiscussions.value ? 'Community' : null
	}
	if (allowDiscussions.value) {
		if (!tabs.value.find((tab) => tab.value === 'Community')) {
			// "Comunidad" prometía otra cosa —un foro, gente— cuando lo que hay
			// debajo son las dudas de esa lección. Y ahora hay una Comunidad de
			// verdad en el panel lateral, que es el grupo de WhatsApp.
			tabs.value.push({
				label: __('Questions'),
				value: 'Community',
			})
		}
	}
})

/* ── El estudio: el camino, los materiales y «Terminé este paso» ──────────── */

const numero = computed(() => `${props.chapterNumber}-${props.lessonNumber}`)
const mostrarMateriales = ref(false)
/** Hay ancho para abrir los materiales junto al video. */
const caben = useMediaQuery('(min-width: 1024px)')
/** Y sobra para no tapar los pasos: el menú, la lección y el panel, lado a lado. */
const sobra = useMediaQuery('(min-width: 1840px)')
/** El panel cae sobre los pasos: el video le hace lugar y ellos no se asoman a medias. */
const materialesEncima = computed(
	() => mostrarMateriales.value && caben.value && !sobra.value
)
const celebrando = ref(false)
const terminando = ref(false)
// Si la lección ya estaba hecha al abrirla. El video la da por vista solo, y
// quien la acaba de ver tiene que poder decir «Terminé» y llenar su mancha.
const hechaAlEntrar = ref(false)

const camino = createResource({ url: 'taar_lms.estudio.camino' })
const pedirCamino = () => {
	if (props.embedded || !user.data || lesson.data?.no_preview) return
	camino.submit({ curso: props.courseName }, { onError: () => {} })
	pedirSesiones()
}

// La que se acaba de marcar o desmarcar se ve al momento, sin volver a pedir el camino.
const alDia = (x, campo) => {
	if (x?.leccion && x.leccion === uncompletedLesson.value)
		return { ...x, [campo]: false }
	if (x?.leccion && x.leccion === completedLesson.value)
		return { ...x, [campo]: true }
	return x
}
const delCurso = computed(() =>
	camino.data?.curso === props.courseName ? camino.data : null,
)
/** El camino de un proyecto del mes, con sus pasos como manchas. */
const proyecto = computed(() => {
	const c = delCurso.value
	if (!c?.es_proyecto || !c.pasos.length) return null
	return {
		...c,
		intro: alDia(c.intro, 'hecha'),
		pasos: c.pasos.map((p) => alDia(p, 'hecho')),
		otras: c.otras?.map((o) => alDia(o, 'hecha')),
	}
})
/** El temario de los demás cursos, por capítulos. */
const temario = computed(() => {
	const c = delCurso.value
	if (!c?.capitulos) return null
	return {
		...c,
		capitulos: c.capitulos.map((cap) => ({
			...cap,
			lecciones: cap.lecciones.map((l) => alDia(l, 'hecha')),
		})),
	}
})
/** Quien mira sin estar inscrito no tiene camino: ve el temario con sus candados. */
const sinCamino = computed(
	() =>
		!proyecto.value &&
		!temario.value &&
		(!user.data ||
			lesson.data?.no_preview ||
			!!camino.error ||
			(camino.fetched && !camino.loading)),
)
const ordenDelPaso = computed(
	() => proyecto.value?.pasos.findIndex((p) => p.numero === numero.value) ?? -1,
)
const paso = computed(() => proyecto.value?.pasos[ordenDelPaso.value])
/** La lección de donde sale la lista de materiales que toca aquí. */
const materiales = computed(() => {
	const c = proyecto.value || temario.value
	return c && !props.embedded ? materialesPara(c, numero.value) : ''
})
const conMateriales = computed(() => !!materiales.value)
const referencias = computed(() =>
	conMateriales.value
		? referenciasPara(proyecto.value || temario.value, numero.value)
		: [],
)

// En la lección de materiales no hay botón, y al cambiar el ancho cambia la pieza:
// lo que estaba abierto se cierra en vez de reaparecer solo.
watch([conMateriales, caben], () => (mostrarMateriales.value = false))

/**
 * «Lección 5 de 17». Con el botón de materiales al lado no cabe
 * entero: se queda en la cuenta, que en el teléfono más angosto solo se oye.
 */
const angosto = useMediaQuery('(max-width: 24rem)')
const muyAngosto = useMediaQuery('(max-width: 22rem)')
const donde = computed(() => {
	const cuenta = '{0} of {1}'
	const todas =
		camino.data?.curso === props.courseName ? camino.data.lecciones : []
	const i = todas.indexOf(numero.value)
	if (i === -1) return ''
	const corta = proyecto.value ? angosto.value : true
	return __(
		conMateriales.value && corta ? cuenta : 'Lesson {0} of {1}',
	).format(
		i + 1,
		todas.length,
	)
})

const volver = computed(() =>
	proyecto.value?.del_mes
		? { name: 'Proyecto' }
		: { name: 'CourseDetail', params: { courseName: props.courseName } },
)

/** Un paso, o una lección que no se pinta, a partir de como lo da get_lesson: «2.3». */
const nombreDe = (ref) => {
	const { pasos = [], otras = [] } = proyecto.value || {}
	return (
		ref &&
		[...pasos, ...otras].find((p) => p.numero === ref.replace('.', '-'))
	)
}
const seguirCon = (x) =>
	x.en_frase
		? __('Continue with {0}').format(x.en_frase)
		: __('Next: {0}').format(x.nombre)
const siguiente = computed(() => nombreDe(lesson.data?.next))

const textoDeSeguir = computed(() => {
	if (siguiente.value) return seguirCon(siguiente.value)
	const { final } = proyecto.value || {}
	if (
		final &&
		!final.entregada &&
		lesson.data?.next?.replace('.', '-') === final.numero
	)
		return __('Upload your photo')
	return lesson.data?.next ? __('Next lesson') : __('Back to Course')
})

const textoDelBoton = computed(() => {
	if (!lesson.data?.membership || hechaAlEntrar.value)
		return siguiente.value
			? seguirCon(siguiente.value)
			: lesson.data?.next
				? __('Next lesson')
				: __('Back to Course')
	return paso.value ? __('I finished this step') : __('I finished this lesson')
})

const MedallaGanada = defineAsyncComponent(
	() => import('@/components/Estudio/MedallaGanada.vue'),
)
/** La medalla del curso, en el momento de ganarla (taar_lms/estudio.py). */
const medallaGanada = ref(null)
const ganarMedalla = () => {
	const c = delCurso.value
	if (!c || c.medalla.fecha) return false
	c.medalla.fecha = new Date().toISOString()
	medallaGanada.value = {
		curso: c.curso,
		nombre: c.corto,
		seccion: c.seccion,
		portada: c.portada,
		con: c.medalla.con,
	}
	return true
}
/** Donde no se pide foto, la da la última lección que faltaba. */
const eraLaUltima = () => {
	const { medalla } = delCurso.value || {}
	return (
		medalla?.con === 'lecciones' &&
		medalla.faltan.length === 1 &&
		medalla.faltan[0] === lesson.data?.name
	)
}
const cerrarMedalla = () => {
	const { con } = medallaGanada.value
	medallaGanada.value = null
	if (con === 'lecciones') seguir()
}

const seguir = () => {
	celebrando.value = false
	if (lesson.data?.next) switchLesson('next')
	else if (!props.embedded) router.push(volver.value)
}

const FALTA = {
	quiz: 'Answer the quiz in this lesson to complete it.',
	assignment: 'Submit the assignment in this lesson to complete it.',
}

/** Quien decide si se cierra es el servidor: puede faltar un cuestionario o una tarea. */
const terminar = async ({ celebrar = true } = {}) => {
	if (terminando.value) return
	if (!lesson.data?.membership || hechaAlEntrar.value) return seguir()
	if (!leccionCompletada.value) {
		const cual = lesson.data.name
		terminando.value = true
		try {
			const data = await call(
				'lms.lms.doctype.course_lesson.course_lesson.mark_lesson_complete',
				{ lesson: cual, course: props.courseName },
			)
			if (lesson.data?.name !== cual) return
			if (!data?.completed) {
				toast.warning(
					__(
						FALTA[data?.blocked_by] ||
							'This lesson could not be marked as complete.',
					),
				)
				return
			}
			alMarcarAMano(data)
		} catch (err) {
			toast.error(
				err.messages?.[0] || __('This lesson could not be marked as complete.'),
			)
			return
		} finally {
			terminando.value = false
		}
	}
	document.querySelectorAll('.taar-leccion video').forEach((v) => v.pause())
	plyrSources.value.forEach((p) => p.pause())
	if (eraLaUltima() && ganarMedalla()) {
		// En pantalla completa solo se ve el video.
		if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
	} else if (celebrar && paso.value) celebrando.value = true
	else seguir()
}

const desmarcar = async () => {
	try {
		alDesmarcar(
			await call(
				'lms.lms.doctype.course_lesson.course_lesson.unmark_lesson_complete',
				{ lesson: lesson.data.name, course: props.courseName },
			),
		)
		hechaAlEntrar.value = false
	} catch (err) {
		toast.error(err.messages?.[0] || err)
	}
}

/** La lección abre con su video: entonces el video va arriba y el título debajo. */
const videoPrimero = computed(() => {
	try {
		const [primero] = JSON.parse(lesson.data?.content || '{}').blocks || []
		return hasVideoContent({ content: JSON.stringify({ blocks: [primero] }) })
	} catch {
		return false
	}
})

/** El editor mete un bloque vacío antes del primero: el video se busca, no se cuenta. */
const acomodar = (lugar) => {
	const [vacio] = lugar.querySelectorAll('.ce-block')
	if (vacio && !vacio.querySelector('.cdx-block, img, video, iframe') && !vacio.textContent)
		vacio.hidden = true
	if (videoPrimero.value)
		lugar
			.querySelector('.ce-block:has(.embed-tool, .video-player, video)')
			?.classList.add('taar-bloque-video')
}

/** Por su nombre o por un título de adentro: «Materiales que vas a necesitar». */
const esMateriales = computed(() => {
	if (/material/i.test(lesson.data?.title || '')) return true
	try {
		return JSON.parse(lesson.data?.content || '{}').blocks?.some(
			(b) => b.type === 'header' && /material/i.test(b.data?.text || ''),
		)
	} catch {
		return false
	}
})
/** El material que se está viendo de cerca. */
const materialAbierto = ref(null)

const redirectToLogin = () => {
	window.location.href = `/login?redirect-to=${getLmsRoute(
		`courses/${props.courseName}`,
	)}`
}

usePageMeta(() => {
	return {
		title: lesson?.data?.title,
		icon: brand.favicon,
	}
})
</script>
<style>
.avatar-group {
	display: inline-flex;
	align-items: center;
}

.avatar-group .avatar {
	transition: margin 0.1s ease-in-out;
}

.lesson-content p {
	margin-bottom: 1rem;
	line-height: 1.7;
}

.lesson-content li {
	line-height: 1.7;
}

.lesson-content ol {
	list-style: auto;
	margin: revert;
	padding: 1rem;
}

.lesson-content ul {
	list-style: auto;
	padding: 1rem;
	margin: revert;
}

.lesson-content img {
	border: 1px solid theme('colors.gray.200');
	border-radius: 0.5rem;
}

.lesson-content code {
	display: block;
	overflow-x: auto;
	padding: 1rem 1.25rem;
	background: #011627;
	color: #d6deeb;
	border-radius: 0.5rem;
	margin: 1rem 0;
}

.lesson-content a {
	color: theme('colors.gray.900');
	text-decoration: underline;
	font-weight: 500;
}

.embed-tool__caption,
.cdx-simple-image__caption {
	display: none;
}

.ce-block__content {
	max-width: unset;
}

.codex-editor__redactor {
	padding-bottom: 0px !important;
}

.codeBoxHolder {
	display: flex;
	flex-direction: column;
	justify-content: flex-start;
	align-items: flex-start;
}

.codeBoxTextArea {
	width: 100%;
	min-height: 30px;
	padding: 10px;
	border-radius: 2px 2px 2px 0;
	border: none !important;
	outline: none !important;
	font: 14px monospace;
}

.codeBoxSelectDiv {
	display: flex;
	flex-direction: column;
	justify-content: flex-start;
	align-items: flex-start;
	position: relative;
}

.codeBoxSelectInput {
	border-radius: 0 0 20px 2px;
	padding: 2px 26px;
	padding-top: 0;
	padding-inline-end: 0;
	text-align: start;
	cursor: pointer;
	border: none !important;
	outline: none !important;
}

.codeBoxSelectDropIcon {
	position: absolute !important;
	inset-inline-start: 10px !important;
	bottom: 0 !important;
	width: unset !important;
	height: unset !important;
	font-size: 16px !important;
}

.codeBoxSelectPreview {
	display: none;
	flex-direction: column;
	justify-content: flex-start;
	align-items: flex-start;
	border-radius: 2px;
	box-shadow: 0 3px 15px -3px rgba(13, 20, 33, 0.13);
	position: absolute;
	top: 100%;
	margin: 5px 0;
	max-height: 30vh;
	overflow-x: hidden;
	overflow-y: auto;
	z-index: 10000;
}

.codeBoxSelectItem {
	width: 100%;
	padding: 5px 20px;
	margin: 0;
	cursor: pointer;
}

.codeBoxSelectItem:hover {
	opacity: 0.7;
}

.codeBoxSelectedItem {
	background-color: lightblue !important;
}

.codeBoxShow {
	display: flex !important;
}

.dark {
	color: #abb2bf;
	background-color: #282c34;
}

.light {
	color: #383a42;
	background-color: #fafafa;
}

.codeBoxTextArea {
	line-height: 1.7;
}

.tc-table {
	border-inline-start: 1px solid #e8e8eb;
}

/*
 * El estudio. El editor dibuja la lección entera en un solo bloque; con
 * `display: contents` sus partes pasan a ser hijas de .taar-leccion y se pueden
 * ordenar: el video primero, luego los pasos y el título, y al final lo demás.
 */
.taar-leccion {
	display: flex;
	flex-direction: column;
	padding-bottom: 2rem;
}
.taar-leccion .taar-contenido,
.taar-leccion #editor,
.taar-leccion #editor .codex-editor,
.taar-leccion #editor .codex-editor__redactor {
	display: contents;
}
.taar-leccion > *,
.taar-leccion #editor :is(.ce-block, .taar-pestanas) {
	padding-inline: 1.25rem;
}
.taar-leccion > .taar-contenido {
	padding: 0;
}
.taar-leccion > .taar-fila-pasos {
	order: -3;
	padding: 0.625rem 0 0;
}
.taar-leccion > .taar-mandos {
	order: -2;
	margin: 1.375rem 0 0.5rem;
}
.taar-leccion > .taar-cabeza {
	order: -1;
	margin: 1.375rem 0 0.875rem;
}
.taar-leccion > .taar-pie {
	margin: 1.25rem 1.25rem 0;
	padding: 0;
}
.taar-leccion:not(.taar-con-video) > .taar-mandos {
	order: 2;
}
.taar-leccion #editor .taar-bloque-video {
	order: -4;
	margin: 0;
	padding: 0;
}
.taar-con-video
	#editor
	.ce-block:first-child
	:is(.cdx-block, .embed-tool, .ce-block__content) {
	margin: 0;
	padding: 0;
}
.taar-leccion #editor .taar-bloque-video :is(.embed-tool, .cdx-block) {
	display: block;
}
/* Los controles los pone MandosVideo.vue, no Plyr. */
.plyr:has(> .mandos) .plyr__controls {
	display: none;
}
.plyr:has(> .mandos--atraviesa) .plyr__poster {
	pointer-events: none;
}
/* En pantalla completa la hoja vive dentro del video y le caían los estilos de
   Plyr y los del texto de la lección. */
.plyr [role='dialog'] h2 {
	margin: 0;
}
.plyr [role='dialog'] .taar-redondo {
	width: 2.75rem;
}
.taar-leccion .plyr--video {
	border: 0;
	border-radius: 0;
}

/* La pantalla completa de respaldo de Plyr va por encima de todo lo fijo. */
body:has(.plyr--fullscreen-fallback)
	.taar-con-video
	#editor
	.ce-block:first-child {
	z-index: 100;
}
@media (min-width: 768px) {
	.taar-leccion > *,
	.taar-leccion #editor :is(.ce-block, .taar-pestanas) {
		padding-inline: 0;
	}
	.taar-leccion > .taar-pie {
		margin-inline: 0;
	}
	.taar-leccion .plyr--video {
		border-radius: 1rem;
	}
}

.taar-boton-paso,
.taar-boton-paso:hover,
.taar-boton-paso:active {
	background: #fffa75;
	color: #07181f;
}
.taar-boton-paso:disabled {
	opacity: 0.6;
}
.taar-barra-paso {
	position: sticky;
	bottom: 0;
	z-index: 6;
	padding: 0.875rem 1.25rem max(1.125rem, env(safe-area-inset-bottom));
	background: var(--surface-base);
	box-shadow: 0 -8px 24px rgb(7 24 31 / 0.08);
}
body:has(.taar-barra-paso) .taar-barra-movil {
	display: none;
}
.taar-area-scroll:has(.taar-barra-paso) {
	padding-bottom: 0;
}

/*
 * El teléfono acostado: el video a todo el alto, sobre negro. Al girarlo,
 * MandosVideo.vue lo sube a la pantalla con esta misma condición.
 */
@media (orientation: landscape) and (max-height: 500px) and (pointer: coarse) {
	header:has(+ .taar-hoja-leccion) {
		position: static;
	}
	.taar-hoja-leccion {
		grid-template-columns: minmax(0, 1fr);
		padding-inline: 0;
	}
	.taar-leccion > :not(.taar-contenido),
	.taar-leccion #editor .ce-block {
		padding-inline: max(1.25rem, env(safe-area-inset-left));
	}
	.taar-leccion #editor .taar-bloque-video {
		padding: 0;
		background: #07181f;
	}
	.taar-bloque-video .plyr--video {
		width: min(100%, calc(100svh * 16 / 9));
		min-width: 0;
		margin-inline: auto;
		border-radius: 0;
	}
	.taar-barra-paso {
		position: static;
	}
}
</style>
