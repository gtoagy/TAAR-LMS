<template>
	<Inicio />
	<!-- Lo de quien da las clases va debajo: arriba ve lo mismo que un alumno. -->
	<div v-if="isAdmin" class="w-full px-5 pb-10 sm:px-10">
		<h2 class="taar-titulo text-[1.5rem]">{{ __('Manage') }}</h2>
		<p class="mt-2 text-support text-ink-gray-6">{{ subtitle }}</p>
		<div
			v-if="isHomeLoading"
			class="flex flex-1 items-center justify-center py-20"
		>
			<LoadingIndicator class="size-5 text-ink-gray-5" />
		</div>
		<AdminHome v-else :liveClasses="adminLiveClasses" :evals="adminEvals" />
	</div>
</template>
<script setup lang="ts">
import { computed, inject, onMounted } from 'vue'
import { call, createResource, LoadingIndicator, usePageMeta } from 'frappe-ui'
import { sessionStore } from '@/stores/session'
import { useRouter } from 'vue-router'
import Inicio from '@/pages/Estudio/Inicio.vue'
import AdminHome from '@/pages/Home/AdminHome.vue'

const user = inject<any>('$user')
const { brand } = sessionStore()
const router = useRouter()

const isAdmin = computed(() => {
	return (
		user.data?.is_moderator ||
		user.data?.is_instructor ||
		user.data?.is_evaluator
	)
})

const isHomeLoading = computed(() => {
	return (
		(adminLiveClasses.loading && !adminLiveClasses.data) ||
		(adminEvals.loading && !adminEvals.data)
	)
})

const isPersonaCaptured = async () => {
	let persona = await call('frappe.client.get_single_value', {
		doctype: 'LMS Settings',
		field: 'persona_captured',
	})
	return persona
}

const identifyUserPersona = async () => {
	if (user.data?.is_system_manager && !user.data?.developer_mode) {
		let personaCaptured = await isPersonaCaptured()
		if (personaCaptured) return
		let courseCount = await call('frappe.client.get_count', {
			doctype: 'LMS Course',
			filters: {
				title: ['not like', '%A guide to Frappe Learning%'],
			},
		})
		if (!courseCount) {
			router.push({ name: 'PersonaForm' })
		}
	}
}

onMounted(() => {
	identifyUserPersona()
})

const adminLiveClasses = createResource({
	url: 'lms.lms.api.get_admin_live_classes',
	auto: isAdmin.value ? true : false,
})

const adminEvals = createResource({
	url: 'lms.lms.api.get_admin_evals',
	auto: isAdmin.value ? true : false,
})

const subtitle = computed(() => {
	const clases = adminLiveClasses.data?.length
	const evaluaciones = adminEvals.data?.length
	const deClases = clases > 1 ? __('live classes') : __('live class')
	const deEvaluaciones = evaluaciones > 1 ? __('evaluations') : __('evaluation')
	if (clases && evaluaciones)
		return __('You have {0} upcoming {1} and {2} {3} scheduled.').format(
			clases,
			deClases,
			evaluaciones,
			deEvaluaciones,
		)
	if (clases) return __('You have {0} upcoming {1}.').format(clases, deClases)
	if (evaluaciones)
		return __('You have {0} {1} scheduled.').format(
			evaluaciones,
			deEvaluaciones,
		)
	return __('Manage your courses and batches at a glance')
})

usePageMeta(() => {
	return {
		title: __('Home'),
		icon: brand.favicon,
	}
})
</script>
