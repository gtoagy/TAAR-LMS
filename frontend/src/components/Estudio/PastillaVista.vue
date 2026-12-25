<template>
	<!-- Dice con qué estudiante se está mirando, y con un toque se regresa. No
	     depende de ninguna respuesta del servidor: siempre hay por dónde salir. -->
	<Teleport to="body">
		<button
			type="button"
			class="taar-pastilla-vista taar-foco"
			:aria-label="
				__('Leave the student view: {0}').format(__(TIPOS[vista].nombre))
			"
			@click="salirDeLaVista"
		>
			<Eye aria-hidden="true" class="size-[1.125rem]" :stroke-width="1.8" />
			{{ __(TIPOS[vista].nombre) }}
			<span class="taar-pastilla-salir">
				{{ __('Leave') }}
			</span>
		</button>
	</Teleport>
</template>

<script setup>
import { Eye } from 'lucide-vue-next'
import { salirDeLaVista, TIPOS, vista } from '@/utils/vistaEstudiante'
</script>

<style>
.taar-pastilla-vista {
	position: fixed;
	bottom: 1.25rem;
	left: 50%;
	z-index: 40;
	display: flex;
	min-height: 2.75rem;
	align-items: center;
	gap: 0.5rem;
	padding: 0.25rem 0.375rem 0.25rem 1rem;
	border-radius: 9999px;
	background: var(--ink-gray-9);
	color: var(--surface-base);
	font-size: 0.875rem;
	font-weight: 600;
	white-space: nowrap;
	box-shadow: 0 8px 24px rgb(7 24 31 / 0.24);
	transform: translateX(-50%);
}
.taar-pastilla-salir {
	padding: 0.4375rem 0.875rem;
	border-radius: 9999px;
	background: #fffa75;
	color: #07181f;
	font-weight: 700;
}
/* Encima del menú, o de la barra de la lección, que miden casi lo mismo. */
body:has(.taar-barra-movil) .taar-pastilla-vista {
	bottom: var(--nav-safe);
}
/* Que el final de la pantalla se pueda subir por encima de ella. */
body:has(.taar-pastilla-vista)
	.taar-area-scroll:not(:has(.taar-barra-paso)) {
	padding-bottom: calc(var(--nav-safe) + 3.5rem);
}
body:has(.plyr--fullscreen-fallback) .taar-pastilla-vista {
	display: none;
}
</style>
