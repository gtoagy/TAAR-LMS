<template>
	<!-- El pincel del menú y del camino. lucide no tiene uno fino: el suyo es de brocha. -->
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width="24"
		height="24"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		:stroke-width="strokeWidth"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path
			d="M20 3c-6 3-9.5 7-11 10l2.5 2.5C14.5 14 18 10 20 3zM8.5 13.5c-3 0-3 3-5.5 5.5 3 1.5 8 .5 8-3"
		/>
	</svg>
</template>

<script setup>
defineProps({
	strokeWidth: { type: [Number, String], default: 2 },
})
</script>
