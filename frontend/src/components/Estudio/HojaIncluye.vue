<template>
	<!-- Todo lo que trae un pase: lo de cada mes y los cursos, con sus fotos. Sale
	     del catálogo, así que no hay que tocarla cuando cambia el proyecto. -->
	<Hoja
		v-model="abierta"
		:titulo="anual ? __('Annual pass') : __('Monthly pass')"
	>
		<section>
			<h3 class="taar-titulo pt-1 text-[1.375rem]">{{ __('Every month') }}</h3>
			<ul class="mt-1">
				<FilaIncluye
					:foto="delMes?.portada"
					icono="Paintbrush"
					:titulo="__('A new project every month')"
					:detalle="proyectos"
				/>
				<FilaIncluye
					:foto="fotoEnVivo"
					:titulo="__('Live with Tan')"
					:detalle="__('To look at how your piece is going.')"
				/>
				<FilaIncluye
					icono="Users"
					:titulo="__('The community')"
					:detalle="__('The students WhatsApp group.')"
				/>
			</ul>
		</section>
		<section class="mt-6">
			<h3 class="taar-titulo text-[1.375rem]">{{ __('Courses') }}</h3>
			<ul class="mt-1">
				<FilaIncluye
					v-for="c in destacados"
					:key="c.curso"
					:foto="c.portada"
					:titulo="c.titulo"
					:detalle="
						c.solo_anual && !conTodo
							? __('Only in the annual pass.')
							: __('On its own it costs {0}.').format(c.precio)
					"
				/>
				<FilaIncluye
					v-if="otros.length"
					icono="BookOpen"
					:titulo="
						otros.length === 1
							? otros[0].titulo
							: __('{0} more courses and workshops').format(otros.length)
					"
					:detalle="otros.length === 1 ? '' : losOtros"
				/>
			</ul>
		</section>
		<p
			v-if="!anual && !conTodo && exclusivos"
			class="mt-5 rounded-[0.875rem] bg-[var(--taar-suave)] px-4 py-3.5 text-[1rem] leading-snug"
		>
			{{ __('{0} come with the annual pass.').format(exclusivos) }}
		</p>
		<template #pie>
			<a :href="href" class="taar-boton">
				{{
					!precio
						? __('Choose this pass')
						: (anual
								? __('Choose it for {0} a year')
								: __('Choose it for {0} a month')
							).format(precio)
				}}
			</a>
		</template>
	</Hoja>
</template>

<script setup>
import { computed, watch } from 'vue'
import FilaIncluye from '@/components/Estudio/FilaIncluye.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import { catalogo, enumerar, sinCurso } from '@/utils/estudio'
import fotoEnVivo from '@/assets/tan-en-vivo.webp'

const abierta = defineModel({ type: Boolean })
const props = defineProps({
	anual: { type: Boolean, default: false },
	/** Mientras dura la oferta de apertura, el mensual también abre todo. */
	conTodo: { type: Boolean, default: false },
	precio: { type: String, default: '' },
	href: { type: String, required: true },
})

watch(abierta, (si) => si && !catalogo.data && catalogo.fetch())

const cursos = computed(() =>
	(catalogo.data || []).filter((c) => c.en_membresia && !c.proximamente),
)
const losProyectos = computed(() =>
	cursos.value
		.filter((c) => c.es_proyecto)
		.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))),
)
const delMes = computed(() => losProyectos.value.find((c) => c.del_mes))
const proyectos = computed(() => {
	const antes = losProyectos.value.filter((c) => !c.del_mes).map((c) => c.corto)
	const hoy = delMes.value
		? __('This month, {0}.').format(delMes.value.corto)
		: ''
	const otros = antes.length
		? __('And the previous ones: {0}.').format(enumerar(antes))
		: ''
	return [hoy, otros].filter(Boolean).join(' ')
})

const suyos = computed(() =>
	cursos.value.filter(
		(c) => !c.es_proyecto && (props.anual || props.conTodo || !c.solo_anual),
	),
)
/** Los que se venden solos van con su foto; primero, los que solo trae el anual. */
const destacados = computed(() =>
	suyos.value
		.filter((c) => c.precio)
		.sort((a, b) => Number(b.solo_anual) - Number(a.solo_anual)),
)
const otros = computed(() => suyos.value.filter((c) => !c.precio))
const losOtros = computed(() => {
	const nombres = otros.value.map((c) => c.corto)
	return nombres.length > 7
		? `${nombres.slice(0, 6).join(', ')} ${__('and more')}.`
		: `${enumerar(nombres)}.`
})
const exclusivos = computed(() =>
	enumerar(
		cursos.value.filter((c) => c.solo_anual).map((c) => sinCurso(c.titulo)),
	),
)
</script>
