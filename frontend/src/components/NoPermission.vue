<template>
	<div class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="max-w-md">
			<h1 class="taar-titulo text-[1.875rem] sm:text-[2.625rem]">
				{{
					user.data ? __('This page is not for you') : __('Log in to see it')
				}}
			</h1>
			<p class="mt-3 text-[1.0625rem] leading-normal text-ink-gray-6">
				{{
					user.data
						? __('Your account does not have access to this page.')
						: __('Use the email of your purchase.')
				}}
			</p>
			<router-link
				v-if="user.data"
				:to="{ name: 'Courses' }"
				class="taar-boton mt-6 sm:!inline-flex sm:!w-auto"
			>
				{{ __('Go to my courses') }}
			</router-link>
			<a
				v-else
				:href="`/login?redirect-to=${encodeURIComponent(aqui)}`"
				class="taar-boton mt-6 sm:!inline-flex sm:!w-auto"
			>
				{{ __('Log in') }}
			</a>
		</div>
	</div>
</template>
<script setup>
import { inject } from 'vue'
import { usePageMeta } from 'frappe-ui'
import { sessionStore } from '../stores/session'

const user = inject('$user')
const { brand } = sessionStore()
const aqui = window.location.pathname + window.location.search

usePageMeta(() => ({ title: __('Not Permitted'), icon: brand.favicon }))
</script>
