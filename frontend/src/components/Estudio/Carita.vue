<template>
	<svg
		viewBox="0 0 40 40"
		aria-hidden="true"
		fill="#fffa75"
		stroke="#07181f"
		stroke-width="2"
		stroke-linecap="round"
	>
		<circle cx="20" cy="20" r="18.5" />
		<g fill="#07181f" stroke="none">
			<circle cx="14" cy="16.5" r="2.2" />
			<circle cx="26" cy="16.5" r="2.2" />
		</g>
		<path :d="boca" fill="none" />
	</svg>
</template>

<script setup>
defineProps({ boca: { type: String, required: true } })
</script>
