<template>
	<span
		role="progressbar"
		:aria-valuenow="avance"
		aria-valuemin="0"
		aria-valuemax="100"
		class="block h-1.5 w-full overflow-hidden rounded-full bg-[var(--taar-pista)]"
	>
		<span
			class="block h-full bg-[var(--taar-primary)]"
			:style="{ width: `${avance}%` }"
		/>
	</span>
</template>

<script setup>
defineProps({ avance: { type: Number, default: 0 } })
</script>
