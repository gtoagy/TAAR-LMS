<template>
	<!-- En móvil la página crece con su contenido; solo en sm+ llena la altura -->
	<FichaCurso
		v-if="course.data && user.data !== undefined && !isAdmin"
		:curso="course.data"
	/>
	<div v-else class="flex flex-col sm:h-full">
		<LayoutHeader :isLoading="!course.data">
			<template #left-header>
				<!-- La misma flecha que en la lección: allí sube a esta ficha y
				     aquí al catálogo, así el gesto de volver es siempre el mismo
				     y no hay que buscar dónde está el camino de vuelta. -->
				<router-link
					:to="{ name: 'Courses' }"
					class="flex min-w-0 items-center gap-2 hover:opacity-70"
				>
					<span
						class="lucide-arrow-left size-5 shrink-0 text-ink-gray-7 rtl:rotate-180"
					/>
					<span class="truncate text-p-base font-medium text-ink-gray-9">
						{{ __('Courses') }}
					</span>
				</router-link>
				<!-- "Publicado" es estado de edición: le sirve a quien administra
				     el curso, al alumno solo le ensucia la ficha -->
				<Badge
					v-if="course.data?.published && isAdmin"
					theme="green"
					class="hidden sm:inline-flex"
				>
					{{ __('Published') }}
				</Badge>
			</template>
			<template #right-header>
				<template v-if="tabIndex === 3 && courseFormRef">
					<Badge v-if="courseFormRef.isDirty" theme="orange">
						{{ __('Not Saved') }}
					</Badge>
					<Dropdown
						:options="courseFormRef.courseMenu"
						:button="{ icon: 'lucide-ellipsis', variant: 'ghost' }"
						side="bottom"
						align="end"
					/>
					<Tooltip
						v-if="!courseFormRef.isDirty"
						:text="__('No changes to save')"
						:hoverDelay="0.1"
					>
						<Button variant="solid" :disabled="true">
							{{ __('Save') }}
						</Button>
					</Tooltip>
					<ShortcutTooltip v-else :label="__('Save')" combo="Mod+S">
						<Button variant="solid" @click="courseFormRef.submitCourse()">
							{{ __('Save') }}
						</Button>
					</ShortcutTooltip>
				</template>
				<template v-if="tabIndex === 2 && editorSelected">
					<!-- Edit mode autosaves continuously, so there is no Save
					     button or dirty badge here. -->
					<Tooltip
						v-if="courseEditorRef?.lessonHasVideo && editorMode !== 'preview'"
						:text="__('Video Statistics')"
					>
						<Button variant="ghost" @click="courseEditorRef?.openVideoStats()">
							<template #icon>
								<span class="lucide-trending-up size-4" />
							</template>
						</Button>
					</Tooltip>
					<Tooltip
						v-if="editorMode !== 'preview'"
						:text="__('How to edit a lesson')"
					>
						<Button variant="ghost" @click="showLessonHelp = true">
							<template #icon>
								<span class="lucide-info size-4" />
							</template>
						</Button>
					</Tooltip>
					<Button
						variant="outline"
						:aria-label="
							editorMode === 'preview'
								? __('Close student view')
								: __('Student View')
						"
						@click="editorMode = editorMode === 'preview' ? 'edit' : 'preview'"
					>
						<template #prefix>
							<span v-if="editorMode === 'preview'" class="lucide-x size-4" />
							<span v-else class="lucide-eye size-4" />
						</template>
						<!-- En el teléfono, solo el ojo: con el texto la cabecera se
						     salía de la pantalla. -->
						<span class="hidden sm:inline">
							{{
								editorMode === 'preview'
									? __('Close student view')
									: __('Student View')
							}}
						</span>
					</Button>
				</template>
				<Button
					v-if="tabIndex === 1 && course.data"
					variant="outline"
					@click="courseDashboardRef?.openEnrollModal()"
				>
					<template #prefix>
						<span class="lucide-plus size-4" />
					</template>
					{{ __('Enroll student') }}
				</Button>
				<Button
					v-if="user.data?.is_moderator"
					:variant="course.data?.published ? 'outline' : 'solid'"
					:theme="course.data?.published ? 'red' : 'gray'"
					:loading="publishToggle.loading"
					@click="togglePublishCourse"
				>
					{{ course.data?.published ? __('Unpublish') : __('Publish') }}
				</Button>
			</template>
		</LayoutHeader>
		<LessonHelp v-model="showLessonHelp" />

		<SkeletonLoader v-if="!course.data" variant="course-page" />
		<div v-else class="relative flex flex-1 min-h-0 flex-col">
			<Tabs :tabs="tabs" v-model="tabIndex" class="taar-pestanas-curso">
				<template #tab-panel="{ tab }">
					<template v-if="course.data">
						<CourseEditor
							v-if="tab.component === CourseEditor"
							ref="courseEditorRef"
							:course="course"
							v-model:selected="editorSelected"
							v-model:mode="editorMode"
						/>
						<CourseForm
							v-else-if="tab.component === CourseForm"
							ref="courseFormRef"
							:course="course"
						/>
						<CourseDashboard
							v-else-if="tab.component === CourseDashboard"
							ref="courseDashboardRef"
							:course="course"
						/>
						<component v-else :is="tab.component" :course="course" />
					</template>
				</template>
			</Tabs>
			<div
				v-if="tabIndex === 2 && course.data && editorMode === 'edit'"
				class="pointer-events-none absolute inset-x-0 top-0 z-10 hidden md:flex"
			>
				<div class="w-[70%]" />
				<div
					class="pointer-events-auto flex w-[30%] items-center justify-between gap-x-2 border-s border-b bg-surface-base p-1 px-5"
				>
					<div class="py-2.5 text-base-medium text-ink-gray-9">
						{{ __('Chapters') }}
					</div>
					<Button size="sm" @click="courseEditorRef?.openAddChapter()">
						<template #prefix>
							<span class="lucide-plus size-4" />
						</template>
						{{ __('Add') }}
					</Button>
				</div>
			</div>
		</div>
	</div>
</template>
<script setup lang="ts">
import { computed, inject, markRaw, onMounted, ref, watch } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import type { RouteLocationNormalizedLoadedGeneric, Router } from 'vue-router'
import {
	Badge,
	Button,
	createResource,
	Dropdown,
	Tabs,
	Tooltip,
	toast,
	usePageMeta,
} from 'frappe-ui'
import { sessionStore } from '@/stores/session'
import { recordarPagoPendiente } from '@/utils/pagoPendiente'
import { useScreenSize } from '@/utils/composables'
import LayoutHeader from '@/components/Layouts/LayoutHeader.vue'
import FichaCurso from '@/pages/Estudio/FichaCurso.vue'
import SkeletonLoader from '@/components/SkeletonLoader.vue'
import CourseOverview from '@/pages/Courses/CourseOverview.vue'
import CourseDashboard from '@/pages/Courses/CourseDashboard.vue'
import CourseEditor from '@/pages/Courses/CourseEditor.vue'
import CourseForm from '@/pages/Courses/CourseForm.vue'
import LessonHelp from '@/components/LessonHelp.vue'
import ShortcutTooltip from '@/components/ShortcutTooltip.vue'
import type {
	CourseDetails,
	CourseInstructorInfo,
	Resource,
	SessionUser,
} from '@/types/api'

type Brand = { name?: string; logo?: string; favicon?: string }
interface TabDef {
	label: string
	component: ReturnType<typeof markRaw>
	icon?: string
}

const { brand } = sessionStore() as { brand: Brand }
const router: Router = useRouter()
const route: RouteLocationNormalizedLoadedGeneric = useRoute()
const user = inject<SessionUser>('$user')!
const tabIndex: Ref<number> = ref(0)
// En el teléfono las cuatro pestañas no caben con icono: van solo con texto.
const { isMobile } = useScreenSize()
const iconoDe = (icono: string) => (isMobile.value ? undefined : icono)

interface EditorSelection {
	chapterNumber: string
	lessonNumber: string
	number: string
	title?: string
}

const editorSelected = ref<EditorSelection | null>(null)
const editorMode = ref<'edit' | 'preview'>('edit')
const showLessonHelp = ref(false)

// Settings tab (CourseForm) exposes the API the LayoutHeader actions need.
type CourseMenuItem = {
	label: string
	icon: string
	theme?: string
	onClick: () => void
}
// `isDirty` is exposed as a Ref (defineExpose doesn't unwrap); `courseMenu`
// is a ComputedRef. Templates auto-unwrap both, but script-side access needs
// the wrapped types so callers don't accidentally truth-check a Ref object.
type CourseFormApi = {
	isDirty: Ref<boolean>
	submitCourse: () => void
	trashCourse: () => void
	courseMenu: ComputedRef<CourseMenuItem[]>
}
const courseFormRef = ref<CourseFormApi | null>(null)

type CourseEditorApi = {
	saveSelectedLesson: () => void
	isDirty: ComputedRef<boolean>
	hasPrev: ComputedRef<boolean>
	hasNext: ComputedRef<boolean>
	canGoZen: ComputedRef<boolean>
	lessonHasVideo: ComputedRef<boolean>
	previewPrev: () => void
	previewNext: () => void
	previewZen: () => void
	openVideoStats: () => void
	openAddChapter: () => void
}
const courseEditorRef = ref<CourseEditorApi | null>(null)
const courseDashboardRef = ref<{ openEnrollModal: () => void } | null>(null)

const publishToggle = createResource({
	url: 'frappe.client.set_value',
	makeParams() {
		return {
			doctype: 'LMS Course',
			name: course.data?.name,
			fieldname: 'published',
			value: course.data?.published ? 0 : 1,
		}
	},
	onSuccess() {
		toast.success(
			course.data?.published
				? __('Course unpublished')
				: __('Course published'),
		)
		course.reload()
	},
	onError(err: { messages?: string[] } | string) {
		const msg =
			typeof err === 'string'
				? err
				: (err.messages?.[0] ?? __('Could not update publish status'))
		toast.error(msg)
	},
}) as Resource<unknown>

function togglePublishCourse() {
	publishToggle.submit()
}

const props = defineProps<{
	courseName: string
}>()

onMounted(() => {
	updateTabIndex()
	avisarCompra()
})

// Al volver de Stripe tras comprar el curso. El asistente de bienvenida se abre
// desde App.vue: aquí solo se guarda el identificador del pago para que no se
// pierda si recarga, y se recarga la ficha para que el curso aparezca ya suyo.
const avisarCompra = () => {
	if (route.query.compra !== 'exitosa') return
	if (route.query.session_id)
		recordarPagoPendiente(String(route.query.session_id), 'curso')
	if (!user?.data) return
	toast.success(
		__('Purchase successful! Your access will be ready in a few seconds.'),
	)
	setTimeout(() => course.reload(), 4000)
}

const updateTabIndex = () => {
	const hash = route.hash
	if (hash) {
		tabs.value.forEach((tab, index) => {
			if (tab.label?.toLowerCase() === hash.replace('#', '')) {
				tabIndex.value = index
			}
		})
	}
}

watch(tabIndex, () => {
	const tab = tabs.value[tabIndex.value]
	if (tab.label != route.hash.replace('#', '')) {
		router.push({ ...route, hash: `#${tab.label.toLowerCase()}` })
	}
})

// Switch tabs when the hash is changed programmatically (e.g. deep-links).
watch(() => route.hash, updateTabIndex)

const course = createResource({
	url: 'lms.lms.utils.get_course_details',
	cache: ['course', props.courseName],
	makeParams() {
		return {
			course: props.courseName,
		}
	},
	auto: true,
}) as Resource<CourseDetails | null>

const tabs = ref<TabDef[]>([
	{
		label: __('Overview'),
		component: markRaw(CourseOverview),
		icon: iconoDe('lucide-list'),
	},
	{
		label: __('Dashboard'),
		component: markRaw(CourseDashboard),
		icon: iconoDe('lucide-trending-up'),
	},
	{
		label: __('Course editor'),
		component: markRaw(CourseEditor),
		icon: iconoDe('lucide-book-open'),
	},
	{
		label: __('Settings'),
		component: markRaw(CourseForm),
		icon: iconoDe('lucide-settings-2'),
	},
])

watch(
	() => props.courseName,
	() => {
		course.reload()
	},
)

watch(course, () => {
	if (!isAdmin.value && !course.data?.published && !course.data?.upcoming) {
		router.push({
			name: 'Courses',
		})
	}
})

const isInstructor = (): boolean => {
	let user_is_instructor = false
	course.data?.instructors.forEach((instructor: CourseInstructorInfo) => {
		if (!user_is_instructor && instructor.name == user.data?.name) {
			user_is_instructor = true
		}
	})
	return user_is_instructor
}

const isAdmin = computed<boolean>(() => {
	return Boolean(user.data?.is_moderator) || isInstructor()
})

usePageMeta(() => {
	return {
		title: course.data?.title,
		icon: brand.favicon,
	}
})
</script>

<style scoped>
/* frappe-ui Tabs: TabsContent has no flex-1, so when the active panel's
   content is intrinsically tall (Course editor with many lessons), the
   flex-col layout shrinks the TabsList strip. Pin it so the strip keeps
   its content height. */
:deep([role='tablist']) {
	flex-shrink: 0;
}

/* frappe-ui TabsContent is `flex flex-col` with no flex-1, so the active
   panel collapses to its content height and the editor's `flex-1 min-h-0`
   grid has no space to fill. Stretch the active panel to fill TabsRoot. */
:deep([role='tabpanel'][data-state='active']) {
	flex: 1 1 0%;
	min-height: 0;
}

/* TanArtistic: que «Editor del curso» no se parta en tres líneas. */
:deep(.taar-pestanas-curso [role='tab']) {
	white-space: nowrap;
}
/* Las cuatro caben en un teléfono de 360 px si van un poco más juntas. */
@media (max-width: 639px) {
	:deep(.taar-pestanas-curso [role='tablist']) {
		gap: 0.875rem;
		padding-inline: 0.75rem;
	}
}
</style>
