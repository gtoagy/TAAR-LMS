<template>
	<div class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="max-w-md">
			<h1 class="taar-titulo text-[1.875rem] sm:text-[2.625rem]">
				{{ __(title) }}
			</h1>
			<p class="mt-3 text-[1.0625rem] leading-normal text-ink-gray-6">
				{{ __(text) }}
			</p>
			<a :href="buttonLink" class="taar-boton mt-6 sm:!inline-flex sm:!w-auto">
				{{ __(buttonLabel) }}
			</a>
		</div>
	</div>
</template>
<script setup>
defineProps({
	title: { type: String, default: 'Not Permitted' },
	text: {
		type: String,
		default: 'You are not permitted to access this page.',
	},
	buttonLabel: { type: String, default: 'Login' },
	buttonLink: { type: String, default: '/login' },
})
</script>
