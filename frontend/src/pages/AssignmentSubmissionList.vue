<template>
	<LayoutHeader>
		<template #left-header>
			<Breadcrumbs :items="breadcrumbs" />
		</template>
	</LayoutHeader>
	<div class="md:w-3/4 md:mx-auto py-5 mx-5">
		<div class="grid grid-cols-3 gap-5 mb-5">
			<Link
				doctype="LMS Assignment"
				v-model="assignmentID"
				:placeholder="__('Assignment')"
			/>
			<Link doctype="User" v-model="member" :placeholder="__('Member')" />
			<FormControl
				v-model="status"
				type="select"
				:options="statusOptions"
				:placeholder="__('Status')"
			/>
		</div>
		<!-- Galería y no tabla: lo que el equipo quiere ver es la obra. Las
		     entregas se aprueban solas; desde aquí se entra a cada una para
		     dejar un comentario o cambiar la calificación. -->
		<div
			v-if="submissions.data?.length"
			class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
		>
			<router-link
				v-for="row in submissions.data"
				:key="row.name"
				:to="{
					name: 'AssignmentSubmission',
					params: {
						assignmentID: row.assignment,
						submissionName: row.name,
					},
				}"
				class="group border rounded-lg overflow-hidden bg-surface-base hover:shadow-md transition-shadow"
			>
				<div class="aspect-square bg-surface-gray-2">
					<img
						v-if="esImagen(row.assignment_attachment)"
						:src="row.assignment_attachment"
						loading="lazy"
						class="size-full object-cover"
						:alt="row.member_name"
					/>
					<div
						v-else
						class="size-full flex items-center justify-center text-ink-gray-4"
					>
						<span class="lucide-file-text size-10" />
					</div>
				</div>
				<div class="p-3 space-y-1">
					<div class="flex items-center justify-between gap-2">
						<div class="font-medium text-ink-gray-9 truncate">
							{{ row.member_name }}
						</div>
						<Badge :theme="getStatusTheme(row.status)" size="sm">
							{{ __(row.status) }}
						</Badge>
					</div>
					<div class="text-sm text-ink-gray-6 truncate">
						{{ row.assignment_title }}
					</div>
					<div class="text-xs text-ink-gray-5">{{ row.creation }}</div>
				</div>
			</router-link>
		</div>
		<div
			v-if="submissions.hasNextPage && submissions.data?.length"
			class="flex justify-center mt-5"
		>
			<Button @click="submissions.next()" :loading="submissions.loading">
				{{ __('Load More') }}
			</Button>
		</div>
		<div
			v-if="!submissions.loading && !submissions.data?.length"
			class="text-center p-5 text-ink-gray-5 mt-52 w-3/4 md:w-1/2 mx-auto space-y-2"
		>
			<span class="lucide-pencil size-8 mx-auto text-ink-gray-4" />
			<div class="text-3xl-medium">
				{{ __('No submissions') }}
			</div>
			<div class="leading-5">
				{{ __('There are no submissions for this assignment.') }}
			</div>
		</div>
	</div>
</template>
<script setup>
import {
	Badge,
	Breadcrumbs,
	Button,
	createListResource,
	FormControl,
	usePageMeta,
} from 'frappe-ui'
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { sessionStore } from '../stores/session'
import Link from '@/components/Controls/Link.vue'
import LayoutHeader from '@/components/Layouts/LayoutHeader.vue'

const user = inject('$user')
const dayjs = inject('$dayjs')
const { brand } = sessionStore()
const router = useRouter()
const assignmentID = ref('')
const member = ref('')
const status = ref('')

onMounted(() => {
	if (!user.data?.is_instructor && !user.data?.is_moderator) {
		router.push({ name: 'Courses' })
	}
	assignmentID.value = router.currentRoute.value.query.assignmentID
	member.value = router.currentRoute.value.query.member
	status.value = router.currentRoute.value.query.status
	reloadSubmissions()
})

const getAssignmentFilters = () => {
	let filters = {}
	if (assignmentID.value) {
		filters.assignment = assignmentID.value
	}
	if (member.value) {
		filters.member = member.value
	}
	if (status.value) {
		filters.status = status.value
	}
	return filters
}

const submissions = createListResource({
	doctype: 'LMS Assignment Submission',
	fields: [
		'name',
		'assignment',
		'assignment_title',
		'member_name',
		'creation',
		'status',
		'assignment_attachment',
	],
	pageLength: 40,
	orderBy: 'creation desc',
	transform(data) {
		return data.map((row) => {
			return {
				...row,
				creation: dayjs(row.creation).fromNow(),
			}
		})
	},
})

watch([assignmentID, member, status], () => {
	router.push({
		query: {
			assignmentID: assignmentID.value,
			member: member.value,
			status: status.value,
		},
	})
	reloadSubmissions()
})

const reloadSubmissions = () => {
	submissions.update({
		filters: getAssignmentFilters(),
	})
	submissions.reload()
}

const esImagen = (url) =>
	/\.(jpe?g|png|gif|webp|heic|avif)$/i.test(url || '')

const statusOptions = computed(() => {
	return [
		{ label: '', value: '' },
		{ label: 'Pass', value: 'Pass' },
		{ label: 'Fail', value: 'Fail' },
		{ label: 'Not Graded', value: 'Not Graded' },
	]
})

const getStatusTheme = (status) => {
	if (status === 'Pass') {
		return 'green'
	} else if (status === 'Not Graded') {
		return 'blue'
	} else {
		return 'red'
	}
}

const breadcrumbs = computed(() => {
	return [
		{
			label: __('Assignment Submissions'),
		},
	]
})

usePageMeta(() => {
	return {
		title: __('Assignment Submissions'),
		icon: brand.favicon,
	}
})
</script>
