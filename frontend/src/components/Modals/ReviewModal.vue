<template>
	<Hoja v-model="show" :titulo="__('Write a Review')">
		<form class="grid gap-5 pt-3" novalidate @submit.prevent="submitReview">
			<Rating v-model="review.rating" :label="__('Rating')" size="xl" />
			<Campo v-slot="{ id }" :etiqueta="__('Review')" opcional>
				<textarea
					:id="id"
					v-model="review.review"
					class="taar-campo"
					rows="4"
				/>
			</Campo>
			<p v-if="error" role="alert" class="text-[0.9375rem] text-ink-red-6">
				{{ error }}
			</p>
			<button type="submit" class="taar-boton" :disabled="createReview.loading">
				{{ __('Send') }}
			</button>
		</form>
	</Hoja>
</template>
<script setup lang="ts">
import { createResource, Rating } from 'frappe-ui'
import { reactive, ref } from 'vue'
import Campo from '@/components/Estudio/Campo.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import type { Resource } from '@/types/api'

const show = defineModel<boolean>()
const reviews = defineModel<Resource<unknown> | undefined>('reloadReviews')
const hasReviewed = defineModel<Resource<unknown> | undefined>('hasReviewed')

const review = reactive<{ review: string; rating: number }>({
	review: '',
	rating: 0,
})

const props = defineProps<{
	courseName: string
}>()

const createReview = createResource({
	url: 'frappe.client.insert',
	makeParams() {
		return {
			doc: {
				doctype: 'LMS Course Review',
				course: props.courseName,
				review: review.review,
				rating: review.rating / 5,
			},
		}
	},
})

const error = ref('')

function submitReview() {
	error.value = ''
	if (!review.rating) {
		error.value = __('Please enter a rating.')
		return
	}
	createReview.submit(
		{},
		{
			onSuccess() {
				reviews.value?.reload()
				hasReviewed.value?.reload()
				show.value = false
			},
			onError(err: { messages?: string[] }) {
				error.value =
					err.messages?.[0] ?? __('Your review could not be sent.')
			},
		},
	)
}
</script>
