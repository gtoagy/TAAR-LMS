<template>
	<div class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="mx-auto max-w-[66rem] lg:mx-0">
			<header class="flex min-h-11 items-center justify-between gap-3">
				<p class="text-[1rem] font-semibold text-ink-gray-9">
					{{ __('Hi, {0}. Shall we paint?').format(nombre) }}
				</p>
				<button
					type="button"
					data-notifications-trigger
					class="taar-foco taar-redondo"
					:aria-label="
						noLeidas
							? __('Notifications ({0} unread)').format(noLeidas)
							: __('Notifications')
					"
					@click="toggleNotifications"
				>
					<Bell class="size-5" :stroke-width="1.7" aria-hidden="true" />
					<span
						v-if="noLeidas"
						aria-hidden="true"
						class="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--taar-primary)] px-1 text-[0.6875rem] font-bold tabular-nums text-white"
						>{{ contador }}</span
					>
				</button>
			</header>

			<router-link
				v-if="pagoPendiente"
				:to="{ name: 'Membresia' }"
				class="taar-foco mt-4 flex items-center gap-3.5 rounded-[0.875rem] bg-[#fffa75] p-3.5 text-[0.9375rem] leading-snug text-[#07181f] lg:max-w-xl"
			>
				<ReceiptText
					class="size-[1.375rem] shrink-0"
					:stroke-width="1.7"
					aria-hidden="true"
				/>
				<span class="flex-1">
					<strong>{{ __('Your payment did not go through.') }}</strong>
					{{ __('Update your card.') }}
				</span>
				<ChevronRight class="size-[1.125rem] shrink-0" aria-hidden="true" />
			</router-link>

			<div v-if="cargando" class="flex justify-center py-24">
				<LoadingIndicator class="size-5 text-ink-gray-5" />
			</div>

			<div v-else-if="fallo" class="max-w-sm py-14">
				<h1 class="taar-titulo text-[1.875rem]">
					{{ __('We could not load your studio') }}
				</h1>
				<button type="button" class="taar-boton mt-6" @click="pedir">
					{{ __('Try again') }}
				</button>
			</div>

			<template v-else>
				<!-- Lo primero: el proyecto del mes o, a quien compró un curso, su curso. -->
				<section
					v-if="hero"
					class="mt-4 lg:mt-2 lg:flex lg:items-center lg:gap-12"
				>
					<div class="contents lg:block lg:min-w-0 lg:flex-1">
						<h1 class="taar-titulo text-[2.625rem] lg:text-[4.25rem]">
							{{ hero.titulo }}
						</h1>
						<p
							v-if="hero.detalle"
							class="mt-2.5 text-[1rem] leading-snug text-ink-gray-7 lg:mt-4 lg:text-[1.125rem]"
						>
							{{ hero.detalle }}
						</p>
						<!-- En el celular la foto va aquí, entre el título y los pasos. -->
						<PolaroidGrande
							class="mx-auto mb-7 mt-8 w-[16.75rem] max-w-[86%] lg:!hidden"
							:foto="hero.foto"
							:alt="hero.titulo"
						/>
						<div class="lg:mt-7 lg:max-w-[31rem]">
							<PasosPintados
								v-if="hero.pasos"
								class="lg:-ms-3"
								:pasos="hero.pasos"
							/>
							<template v-else-if="hero.avance !== undefined">
								<BarraAvance :avance="hero.avance" />
								<p class="mt-2 text-[0.875rem] text-ink-gray-6">
									{{ __('You are {0}% through').format(hero.avance) }}
								</p>
							</template>
							<router-link
								:to="hero.ruta"
								class="taar-boton mt-5 lg:mt-7 lg:!inline-flex lg:!w-auto"
							>
								{{ hero.boton }}
								<ArrowRight
									class="size-5"
									:stroke-width="2"
									aria-hidden="true"
								/>
							</router-link>
						</div>
					</div>
					<div class="hidden shrink-0 py-4 pe-7 lg:block">
						<PolaroidGrande
							class="w-[20.5rem]"
							:foto="hero.foto"
							:alt="hero.titulo"
							:giro="2.5"
						/>
					</div>
				</section>

				<section v-if="misCursos.length || sesion" class="mt-11 lg:mt-14">
					<h2 v-if="misCursos.length" class="taar-titulo mb-4 text-[1.5rem]">
						{{ __('Your courses') }}
					</h2>
					<div class="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
						<FilaCurso v-for="c in misCursos" :key="c.curso" :curso="c" />
						<TarjetaEnVivo v-if="sesion" :sesion="sesion" />
					</div>
				</section>

				<!-- A quien no tiene membresía, el proyecto se le enseña sin insistir. -->
				<section v-if="invitacion" class="mt-11">
					<h2 class="taar-titulo mb-4 text-[1.5rem]">
						{{ __('Project of the month') }}
					</h2>
					<FilaCurso
						class="sm:max-w-md"
						:curso="invitacion"
						:detalle="__('It comes with the membership')"
						:ruta="{ name: 'Proyecto' }"
					/>
				</section>
			</template>
		</div>
	</div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { LoadingIndicator } from 'frappe-ui'
import { ArrowRight, Bell, ChevronRight, ReceiptText } from 'lucide-vue-next'
import BarraAvance from '@/components/Estudio/BarraAvance.vue'
import FilaCurso from '@/components/Estudio/FilaCurso.vue'
import PasosPintados from '@/components/Estudio/PasosPintados.vue'
import PolaroidGrande from '@/components/Estudio/PolaroidGrande.vue'
import TarjetaEnVivo from '@/components/Estudio/TarjetaEnVivo.vue'
import { toggleNotifications } from '@/stores/notifications'
import { usersStore } from '@/stores/user'
import { useAvisosSinLeer } from '@/utils/avisosSinLeer'
import { pasoActual } from '@/utils/caminoDelProyecto'
import { pedirSesiones, sesionesEnVivo } from '@/utils/envivo'
import {
	aMedias,
	catalogo,
	membresia,
	mesDe,
	proyectoDelMes,
	rutaDeLeccion,
	rutaParaSeguir,
} from '@/utils/estudio'

const { userResource } = usersStore()
const { noLeidas, contador } = useAvisosSinLeer()

const pedir = () => {
	proyectoDelMes.fetch()
	catalogo.fetch()
	membresia.fetch()
	pedirSesiones()
}
onMounted(pedir)

const cargando = computed(
	() =>
		(proyectoDelMes.loading && !proyectoDelMes.data) ||
		(catalogo.loading && !catalogo.data),
)
const fallo = computed(() => proyectoDelMes.error || catalogo.error)
const nombre = computed(
	() => (userResource.data?.full_name || '').trim().split(/\s+/)[0],
)
const sesion = computed(() => sesionesEnVivo.data?.proxima)
const pagoPendiente = computed(() => membresia.data?.status === 'En mora')

const proyecto = computed(() => proyectoDelMes.data)
const cursos = computed(() => catalogo.data || [])

/** El curso de quien no tiene el proyecto: el que lleva a medias o el primero. */
const suCurso = computed(() => {
	const suyos = cursos.value.filter((c) => c.inscrito)
	return aMedias(suyos)[0] || suyos.find((c) => c.avance < 100) || suyos[0]
})

const hero = computed(() => {
	const p = proyecto.value
	if (p?.inscrito) return heroDelProyecto(p)
	if (suCurso.value) return heroDelCurso(suCurso.value)
	if (!p) return null
	return {
		titulo: p.titulo,
		detalle: enElMes(p),
		foto: p.portada,
		boton: __('See the membership'),
		ruta: { name: 'Membresia' },
	}
})

const enElMes = (p) =>
	p.de_que_va ? `${mesDe(p.fecha)}: ${p.de_que_va}.` : mesDe(p.fecha)

function heroDelProyecto(p) {
	const base = {
		titulo: p.titulo,
		detalle: enElMes(p),
		foto: p.final?.foto || p.portada,
		pasos: p.pasos,
	}
	const paso = p.pasos[pasoActual(p.pasos)]
	if (paso) {
		const empezado = p.pasos.some((x) => x.hecho)
		return {
			...base,
			boton: (empezado ? __('Continue with {0}') : __('Start with {0}')).format(
				paso.en_frase,
			),
			ruta: rutaDeLeccion(p.curso, paso.numero),
		}
	}
	if (p.final && !p.final.entregada)
		return {
			...base,
			boton: __('Upload your photo'),
			ruta: rutaDeLeccion(p.curso, p.final.numero),
		}
	return { ...base, boton: __('See your pieces'), ruta: { name: 'Yo' } }
}

function heroDelCurso(c) {
	return {
		titulo: c.titulo,
		detalle: c.sigue ? __('Next: {0}').format(c.sigue.nombre) : __('Finished'),
		foto: c.portada,
		avance: c.avance,
		boton: !c.sigue
			? __('See the course')
			: c.avance
				? __('Keep painting')
				: __('Go paint'),
		ruta: rutaParaSeguir(c),
	}
}

/** Dos cursos bajo el principal: lo empezado primero y, si no hay, uno por empezar. */
const misCursos = computed(() => {
	const otros = cursos.value.filter(
		(c) =>
			c.inscrito &&
			!c.es_proyecto &&
			(proyecto.value?.inscrito || c !== suCurso.value),
	)
	const empezados = aMedias(otros).slice(0, 2)
	return empezados.length
		? empezados
		: otros.filter((c) => !c.avance).slice(0, 1)
})

const invitacion = computed(() =>
	proyecto.value && !proyecto.value.inscrito && suCurso.value
		? cursos.value.find((c) => c.del_mes)
		: null,
)
</script>
