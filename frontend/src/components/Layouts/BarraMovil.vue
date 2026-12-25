<template>
	<!-- La píldora. `taar-barra-movil` no es decorativa: con ella index.css la
	     esconde cuando el vídeo entra en la pantalla completa de respaldo de
	     Plyr, que si no quedaría flotando encima de la clase. -->
	<nav
		v-if="pestanas.length"
		class="taar-barra-movil taar-pildora"
		:aria-label="__('Main navigation')"
	>
		<router-link
			v-for="(tab, i) in pestanas"
			:key="tab.label"
			:to="{ name: tab.to }"
			class="taar-pestana"
			:class="{ 'taar-pestana-activa': indiceActivo === i }"
			:aria-current="indiceActivo === i ? 'page' : undefined"
		>
			<component
				:is="typeof tab.icon === 'string' ? icons[tab.icon] : tab.icon"
				class="size-[1.375rem]"
				:stroke-width="1.7"
			/>
			<span class="max-w-full truncate text-label">
				{{ __(tab.etiquetaCorta || tab.label) }}
			</span>
		</router-link>
	</nav>
</template>

<script setup>
import * as icons from 'lucide-vue-next'
import { useNavegacionMovil } from '@/utils/navegacionMovil'

/**
 * La barra inferior del móvil: una píldora flotante con los cuatro destinos.
 * Las reglas, en docs/navegacion-y-tipografia.md.
 */
const { pestanas, indiceActivo } = useNavegacionMovil()
</script>

<style>
/*
 * La píldora flota a 12px de los lados y justo encima del indicador de inicio del
 * iPhone (o a 12px del borde donde no lo hay). Las medidas viven en index.css
 * (--nav-h, --nav-borde, --nav-safe) porque el área de scroll y los avisos
 * tienen que librarla con el mismo número.
 */
.taar-pildora {
	position: absolute;
	inset-inline: 0.75rem;
	bottom: var(--nav-borde);
	z-index: 20;
	display: flex;
	height: var(--nav-h);
	max-width: 28rem;
	margin-inline: auto;
	padding-inline: 0.375rem;
	border-radius: 9999px;
	background: var(--taar-tarjeta);
	/* El borde va como sombra para no comerse el alto de la pestaña. */
	box-shadow:
		0 0 0 1px var(--taar-linea),
		0 8px 24px rgb(7 24 31 / 0.16);
}

/* Icono y etiqueta en todas, con columnas iguales. */
.taar-pestana {
	position: relative;
	display: flex;
	flex: 1 1 0;
	min-width: 0;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 0.25rem;
	padding-inline: 0.125rem;
	border-radius: 9999px;
	color: var(--ink-gray-6);
	font-weight: 500;
	-webkit-tap-highlight-color: transparent;
}

.taar-pestana .text-label {
	letter-spacing: 0;
}

.taar-pestana-activa {
	color: var(--taar-acento);
	font-weight: 700;
}

.taar-pestana:focus-visible {
	outline: 2px solid var(--taar-acento);
	outline-offset: -2px;
}
</style>
