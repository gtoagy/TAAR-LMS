<template>
	<div class="relative flex h-full flex-col">
		<div class="h-full flex-1">
			<div
				class="taar-bajo-borde flex h-screen-dvh text-base bg-surface-base"
			>
				<div class="w-full overflow-auto" id="scrollContainer">
					<slot />
				</div>
			</div>
		</div>
	</div>
</template>
