<template>
	<div class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div
			v-if="proyectoDelMes.loading && !proyectoDelMes.data"
			class="flex justify-center py-24"
		>
			<LoadingIndicator class="size-5 text-ink-gray-5" />
		</div>

		<!-- Un fallo de red no puede parecer que no hay proyecto. -->
		<div
			v-else-if="proyectoDelMes.error"
			class="mx-auto max-w-sm py-16 text-center"
		>
			<h1 class="taar-titulo text-[1.875rem]">
				{{ __('We could not load the project') }}
			</h1>
			<button
				type="button"
				class="taar-boton mt-6"
				@click="proyectoDelMes.reload()"
			>
				{{ __('Try again') }}
			</button>
		</div>

		<div v-else-if="!p" class="mx-auto max-w-sm py-16 text-center">
			<h1 class="taar-titulo text-[1.875rem]">
				{{ __('The project of the month will show up here') }}
			</h1>
			<router-link :to="{ name: 'Courses' }" class="taar-boton mt-6">
				{{ __('See the courses') }}
			</router-link>
		</div>

		<!-- Quien no lo tiene: qué es y cómo se consigue. -->
		<div
			v-else-if="!p.inscrito"
			class="mx-auto max-w-sm sm:mx-0 sm:grid sm:max-w-4xl sm:grid-cols-2 sm:items-center sm:gap-14"
		>
			<div>
				<p class="text-[1rem] font-semibold text-ink-gray-9 sm:hidden">
					{{ mes }}
				</p>
				<h1 class="taar-titulo mt-1.5 text-[2.125rem] sm:hidden">
					{{ p.titulo }}
				</h1>
				<Polaroid
					class="mx-auto mt-9 w-[82%] sm:mt-4 sm:w-full"
					:portada="p.portada"
					:alt="p.titulo"
					:giro="-2"
				/>
			</div>
			<div class="mt-9 sm:mt-0">
				<p class="hidden text-[1rem] font-semibold text-ink-gray-9 sm:block">
					{{ mes }}
				</p>
				<p class="taar-titulo mb-6 mt-1.5 hidden text-[2.625rem] sm:block">
					{{ p.titulo }}
				</p>
				<h2 class="taar-titulo text-[1.625rem]">
					{{ __('Paint a new project every month') }}
				</h2>
				<p class="mt-3 text-[1rem] leading-normal text-ink-gray-6">
					{{
						precio
							? __('It comes with the membership, from {0} a month.').format(
									precio,
								)
							: __('It comes with the membership.')
					}}
					<template v-if="p.con_curso">{{
						__('Your course is still yours.')
					}}</template>
				</p>
				<router-link
					:to="{ name: 'Membresia' }"
					class="taar-boton mt-5 sm:max-w-xs"
				>
					{{ __('See the membership') }}
				</router-link>
			</div>
		</div>

		<div
			v-else
			class="mx-auto max-w-[26.25rem] lg:mx-0 lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,22rem)_minmax(0,26.25rem)] lg:items-start lg:gap-20"
		>
			<!-- El encabezado no se va: el camino pasa por debajo. -->
			<div
				ref="encabezado"
				class="lg:sticky lg:top-9"
				:class="{ 'taar-encabezado-fijo': fijo }"
			>
				<section
					class="overflow-hidden rounded-[1.25rem] border border-[var(--taar-linea)] bg-[var(--taar-tarjeta)]"
				>
					<div class="flex items-stretch">
						<div class="min-w-0 flex-1 px-[1.125rem] py-3 lg:py-4">
							<h1 class="taar-titulo text-[1.5rem] lg:text-[1.6875rem]">
								{{ p.titulo }}
							</h1>
							<p class="mt-1 text-[0.9375rem] text-ink-gray-6 lg:mt-1.5">
								{{ avance }}
							</p>
						</div>
						<button
							v-if="p.materiales"
							type="button"
							class="taar-foco flex w-[4.9rem] shrink-0 flex-col items-center justify-center gap-1 border-s border-[var(--taar-linea)] text-[0.75rem] font-semibold text-ink-gray-9"
							@click="mostrarMateriales = true"
						>
							<Package class="size-6" :stroke-width="1.7" aria-hidden="true" />
							{{ __('Materials') }}
						</button>
					</div>

					<!-- La sesión en vivo vive aquí y no en el menú. Sin fecha no hay
					     renglón, salvo para quien la programa. -->
					<component
						:is="sesion ? 'router-link' : 'button'"
						v-if="sesion || puedeProgramar"
						:to="sesion ? rutaDelEnVivo : undefined"
						:type="sesion ? undefined : 'button'"
						class="taar-foco flex min-h-12 w-full items-center gap-3 border-t border-[var(--taar-linea)] px-[1.125rem] py-1.5 lg:min-h-14 text-start text-[0.9375rem] leading-snug text-ink-gray-9"
						@click="sesion ? null : (programando = true)"
					>
						<Video
							class="size-[1.375rem] shrink-0 text-[var(--taar-acento)]"
							:stroke-width="1.7"
							aria-hidden="true"
						/>
						<span
							v-if="!sesion"
							class="flex-1 font-semibold text-[var(--taar-acento)]"
						>
							{{ __('Schedule a live session') }}
						</span>
						<strong
							v-else-if="abierta && entraAlEnVivo"
							class="flex-1 text-[1rem]"
						>
							{{ __('Live now') }}
						</strong>
						<span v-else class="min-w-0 flex-1">
							<strong class="text-[1rem]">{{ __('Live') }}:</strong>
							{{ ' ' }}
							<span class="inline-block">{{ fechaDeRenglon(sesion) }}</span>
							<span
								v-if="!entraAlEnVivo"
								class="block text-[0.875rem] font-semibold text-[var(--taar-acento)]"
							>
								{{ __('It comes with the membership') }}
							</span>
						</span>
						<component
							:is="sesion ? ChevronRight : Plus"
							class="size-[1.125rem] shrink-0 text-ink-gray-6"
							aria-hidden="true"
						/>
					</component>
				</section>

				<Polaroid
					class="mx-auto mt-14 !hidden w-4/5 lg:!block"
					:foto="p.final?.foto"
					:portada="p.portada"
					:alt="p.titulo"
					:giro="-2"
				/>
			</div>

			<Camino class="mt-2.5 lg:mt-0" :proyecto="p" :tapado="fijo ? alto : 0" />
		</div>

		<!-- La misma hoja de las lecciones: ver la lista no saca del camino. -->
		<Hoja
			v-if="p?.inscrito && p.materiales"
			v-model="mostrarMateriales"
			:titulo="__('Materials')"
		>
			<Materiales
				:curso="p.curso"
				:numero="p.materiales"
				:referencias="p.referencias"
			/>
		</Hoja>

		<ProgramarSesionModal v-if="programando" v-model="programando" />
	</div>
</template>

<script setup>
import { computed, defineAsyncComponent, onMounted, ref } from 'vue'
import { LoadingIndicator, usePageMeta } from 'frappe-ui'
import { useElementSize, useMediaQuery } from '@vueuse/core'
import { ChevronRight, Package, Plus, Video } from 'lucide-vue-next'
import { sessionStore } from '@/stores/session'
import Camino from '@/components/Estudio/Camino.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import Polaroid from '@/components/Estudio/Polaroid.vue'
import ProgramarSesionModal from '@/components/ProgramarSesionModal.vue'
import { membresia, mesDe, proyectoDelMes } from '@/utils/estudio'
import { loQueToca } from '@/utils/temario'
import {
	entraAlEnVivo,
	estaAbierta,
	fechaDeRenglon,
	pedirSesiones,
	rutaDelEnVivo,
	sesionesEnVivo,
} from '@/utils/envivo'

const { brand, isLoggedIn } = sessionStore()
const programando = ref(false)

// Trae el editor de las lecciones, que pesa: se carga hasta que la abren.
const Materiales = defineAsyncComponent(
	() => import('@/components/Estudio/Materiales.vue'),
)
const mostrarMateriales = ref(false)

// En la computadora va en su propia columna. Con el celular acostado no se fija:
// se comería media pantalla.
const encabezado = ref(null)
const fijo = useMediaQuery('(max-width: 1023px) and (min-height: 480px)')
const { height: alto } = useElementSize(encabezado, undefined, {
	box: 'border-box',
})

onMounted(() => {
	proyectoDelMes.fetch()
	if (isLoggedIn) pedirSesiones()
	if (!membresia.fetched) membresia.fetch()
})

const p = computed(() => proyectoDelMes.data)
const mes = computed(() => mesDe(p.value?.fecha))
const precio = computed(() => membresia.data?.price_display)

const sesion = computed(() => sesionesEnVivo.data?.proxima)
const abierta = computed(() => estaAbierta(sesion.value))
// Solo quien el servidor deja programar: Moderator o System Manager.
const puedeProgramar = computed(() => !!sesionesEnVivo.data?.puede_moderar)

const avance = computed(() => {
	const { lecciones } = p.value
	const toca = loQueToca(p.value)
	if (toca)
		return __('You are on lesson {0} of {1}').format(
			lecciones.indexOf(toca.numero) + 1,
			lecciones.length,
		)
	return p.value.final && !p.value.final.entregada
		? __('All painted: only your photo is missing')
		: __('Finished')
})

usePageMeta(() => ({
	title: p.value?.titulo || __('Project of the month'),
	icon: brand.favicon,
}))
</script>

<style scoped>
.taar-encabezado-fijo {
	position: sticky;
	top: 0;
	z-index: 10;
	margin: -1.125rem -1.25rem 0;
	padding: 1.125rem 1.25rem 0.375rem;
	background: var(--surface-base);
}
/* El camino se desvanece al pasar por debajo, en vez de cortarse. */
.taar-encabezado-fijo::after {
	content: '';
	position: absolute;
	inset: 100% 0 auto;
	height: 1rem;
	background: linear-gradient(var(--surface-base), transparent);
	pointer-events: none;
}
@media (min-width: 640px) {
	.taar-encabezado-fijo {
		margin-top: -2.25rem;
	}
}
</style>
