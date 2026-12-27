<template>
	<div class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="mx-auto max-w-[66rem] lg:mx-0">
			<header class="flex min-h-11 items-center gap-2.5">
				<form
					v-if="buscando"
					role="search"
					class="flex min-w-0 flex-1 items-center gap-2.5"
					@submit.prevent
				>
					<label
						class="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-[var(--taar-trazo)] px-4"
					>
						<Search
							class="size-5 shrink-0 text-ink-gray-6"
							:stroke-width="1.7"
							aria-hidden="true"
						/>
						<input
							ref="campo"
							v-model="texto"
							type="search"
							:placeholder="__('Search a course')"
							:aria-label="__('Search a course')"
							class="min-w-0 flex-1 border-0 bg-transparent p-0 text-[1rem] text-ink-gray-9 placeholder:text-ink-gray-6 focus:ring-0"
							@keydown.esc="cerrar"
						/>
					</label>
					<button
						type="button"
						class="taar-foco taar-redondo"
						:aria-label="__('Close')"
						@click="cerrar"
					>
						<X class="size-5" :stroke-width="1.7" aria-hidden="true" />
					</button>
				</form>
				<template v-else>
					<h1 class="taar-titulo flex-1 text-[2.625rem] lg:text-[3.375rem]">
						{{ __('Courses') }}
					</h1>
					<slot name="acciones" />
					<BotonIniciarSesion v-if="isMobile" />
					<template v-if="!enDosFilas">
						<button
							type="button"
							class="taar-foco taar-redondo"
							:aria-label="__('Search a course')"
							@click="abrir"
						>
							<Search class="size-5" :stroke-width="1.7" aria-hidden="true" />
						</button>
						<BotonFiltro
							v-if="grupos.length"
							ref="botonFiltro"
							:puestos="elegidas.length"
							@click="filtrando = true"
						/>
					</template>
				</template>
			</header>
			<div v-if="enDosFilas && !buscando" class="mt-3 flex gap-2.5">
				<button
					type="button"
					class="taar-foco flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-[var(--taar-trazo)] px-4 text-[1rem] text-ink-gray-6"
					@click="abrir"
				>
					<Search
						class="size-5 shrink-0"
						:stroke-width="1.7"
						aria-hidden="true"
					/>
					{{ __('Search a course') }}
				</button>
				<BotonFiltro
					v-if="grupos.length"
					ref="botonFiltro"
					:puestos="elegidas.length"
					@click="filtrando = true"
				/>
			</div>

			<div v-if="!listo && !catalogo.error" class="flex justify-center py-24">
				<LoadingIndicator class="size-5 text-ink-gray-5" />
			</div>
			<p v-else-if="catalogo.error" class="mt-8 text-[1rem] text-ink-gray-6">
				{{ __('We could not load the courses.') }}
				<button
					type="button"
					class="taar-foco min-h-11 font-bold text-[var(--taar-acento)] underline"
					@click="catalogo.reload()"
				>
					{{ __('Try again') }}
				</button>
			</p>

			<template v-else-if="elegidas.length || texto.trim()">
				<div v-if="elegidas.length" class="mt-5 flex flex-wrap gap-2">
					<button
						v-for="o in puestas"
						:key="o.id"
						type="button"
						class="taar-foco inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--taar-suave)] pe-3 ps-4 text-[0.9375rem] font-bold text-[var(--taar-acento)]"
						:aria-label="__('Remove filter {0}').format(nombreDe(o))"
						@click="quitar(o.id)"
					>
						{{ nombreDe(o) }}
						<X class="size-4" :stroke-width="2" aria-hidden="true" />
					</button>
					<button
						v-if="elegidas.length > 1"
						type="button"
						class="taar-foco min-h-11 px-2 text-[0.9375rem] font-bold text-[var(--taar-acento)] underline"
						@click="quitar()"
					>
						{{ __('Remove all') }}
					</button>
				</div>
				<p
					v-if="!encontrados.length"
					class="mt-8 text-[1rem] text-ink-gray-6"
					role="status"
				>
					{{
						texto.trim()
							? __('No course matches “{0}”.').format(texto.trim())
							: __('No course has all of that.')
					}}
				</p>
				<template v-else>
					<h2 class="taar-titulo mb-1 mt-6 text-[1.625rem]" role="status">
						{{
							encontrados.length === 1
								? __('1 course')
								: __('{0} courses').format(encontrados.length)
						}}
					</h2>
					<ul class="taar-renglones taar-renglones-dos">
						<li v-for="c in encontrados" :key="c.curso">
							<FilaCatalogo :curso="c" :suya="conMembresia" />
						</li>
					</ul>
				</template>
			</template>

			<div
				v-else-if="conMembresia"
				class="mt-7 grid items-start gap-x-12 lg:grid-cols-2"
			>
				<div v-for="(columna, i) in columnas" :key="i" class="space-y-10">
					<section v-for="s in columna" :key="s.titulo">
						<h2 class="taar-titulo mb-1 text-[1.625rem]">{{ s.titulo }}</h2>
						<ul class="taar-renglones">
							<li v-for="c in aLaVista(s)" :key="c.curso">
								<FilaCatalogo :curso="c" suya />
							</li>
						</ul>
						<button
							v-if="s.mensuales && s.cursos.length > MENSUALES_A_LA_VISTA"
							type="button"
							class="taar-foco min-h-11 text-[0.9375rem] font-bold text-[var(--taar-acento)] underline"
							:aria-expanded="todosLosProyectos"
							@click="todosLosProyectos = !todosLosProyectos"
						>
							{{ todosLosProyectos ? __('See less') : __('See them all') }}
						</button>
					</section>
				</div>
			</div>

			<div v-else class="mt-8 space-y-10">
				<section v-if="empezados.length">
					<h2 class="taar-titulo mb-4 text-[1.625rem]">
						{{
							empezados.length > 1
								? __('Pick up where you left off')
								: __('Your course')
						}}
					</h2>
					<div class="grid gap-3.5 sm:grid-cols-2">
						<FilaCurso v-for="c in empezados" :key="c.curso" :curso="c" />
					</div>
				</section>

				<section v-if="conLaMembresia.length">
					<h2 class="taar-titulo text-[1.625rem]">
						{{ __('With the membership') }}
					</h2>
					<p v-if="precio" class="mb-4 mt-2 text-[1rem] text-ink-gray-6">
						{{ __('From {0} a month').format(precio) }}
					</p>
					<div class="taar-cuadricula">
						<TarjetaCurso
							v-for="c in todaLaMembresia
								? conLaMembresia
								: conLaMembresia.slice(0, 4)"
							:key="c.curso"
							:curso="c"
							:ruta="c.del_mes ? { name: 'Proyecto' } : null"
						>
							<span class="text-[0.875rem] text-ink-gray-6">
								{{
									c.del_mes
										? __('A new one every month')
										: __('Monthly or annual pass')
								}}
							</span>
						</TarjetaCurso>
					</div>
					<div class="mt-6 grid gap-1 sm:flex sm:items-center sm:gap-4">
						<router-link
							:to="{ name: 'Membresia' }"
							class="taar-boton sm:!w-auto"
						>
							{{ __('See the membership') }}
						</router-link>
						<button
							v-if="conLaMembresia.length > 4"
							type="button"
							class="taar-foco min-h-11 px-3 text-[0.9375rem] font-bold text-ink-gray-9"
							:aria-expanded="todaLaMembresia"
							@click="todaLaMembresia = !todaLaMembresia"
						>
							{{ todaLaMembresia ? __('See less') : __('See them all') }}
						</button>
					</div>
				</section>
				<section v-if="sueltos.length">
					<h2 class="taar-titulo text-[1.625rem]">
						{{ __('Courses you can buy') }}
					</h2>
					<p
						v-if="sueltos.some((c) => c.precio.endsWith('MXN'))"
						class="mt-1.5 text-[0.9375rem] text-ink-gray-6"
					>
						{{ __('Prices in Mexican pesos.') }}
					</p>
					<div class="mt-4 grid gap-3.5 sm:grid-cols-2">
						<FilaCompra v-for="c in sueltos" :key="c.curso" :curso="c" />
					</div>
				</section>
			</div>
		</div>
		<HojaFiltro
			v-model:abierta="filtrando"
			v-model:elegidas="elegidas"
			:cursos="cursos"
			:grupos="grupos"
		/>
	</div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, useSlots } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LoadingIndicator } from 'frappe-ui'
import { useMediaQuery } from '@vueuse/core'
import { Search, X } from 'lucide-vue-next'
import BotonIniciarSesion from '@/components/Layouts/BotonIniciarSesion.vue'
import BotonFiltro from '@/components/Estudio/BotonFiltro.vue'
import FilaCatalogo from '@/components/Estudio/FilaCatalogo.vue'
import FilaCompra from '@/components/Estudio/FilaCompra.vue'
import FilaCurso from '@/components/Estudio/FilaCurso.vue'
import HojaFiltro from '@/components/Estudio/HojaFiltro.vue'
import TarjetaCurso from '@/components/Estudio/TarjetaCurso.vue'
import {
	buscar,
	enDosColumnas,
	filtrar,
	gruposDe,
	llano,
	nombreDe,
	porSecciones,
} from '@/utils/catalogo'
import { sessionStore } from '@/stores/session'
import { useScreenSize } from '@/utils/composables'
import { catalogo, membresia, tieneMembresia } from '@/utils/estudio'

const { isMobile } = useScreenSize()
const session = sessionStore()
const slots = useSlots()
/** En el celular, junto a «Iniciar sesión» o «Administrar» no caben los dos
 *  botones: la lupa y el filtro bajan a su propia fila. */
const enDosFilas = computed(
	() => isMobile.value && (!session.isLoggedIn || !!slots.acciones),
)

const props = defineProps({
	/** El equipo ve el catálogo como quien tiene la membresía. */
	esDelEquipo: { type: Boolean, default: false },
})

onMounted(() => {
	catalogo.fetch()
	membresia.fetch()
})

const listo = computed(
	() => catalogo.data && (membresia.data || membresia.error),
)
const cursos = computed(() => catalogo.data || [])
const conMembresia = computed(
	() => props.esDelEquipo || tieneMembresia(membresia.data),
)
const precio = computed(() => membresia.data?.price_display)

/* ── Con membresía: toda la escuela por secciones ─────────────────────────── */

// Se suma uno cada mes: sin tope empujarían los cursos hacia abajo.
const MENSUALES_A_LA_VISTA = 4
const todosLosProyectos = ref(false)
const aLaVista = (s) =>
	s.mensuales && !todosLosProyectos.value
		? s.cursos.slice(0, MENSUALES_A_LA_VISTA)
		: s.cursos

const secciones = computed(() => porSecciones(cursos.value))
const enDos = useMediaQuery('(min-width: 1024px)')
const columnas = computed(() =>
	enDos.value
		? enDosColumnas(
				secciones.value,
				(s) =>
					(s.mensuales
						? Math.min(s.cursos.length, MENSUALES_A_LA_VISTA)
						: s.cursos.length) + 1,
			)
		: [secciones.value],
)

/* ── Sin membresía: lo suyo, el pase y lo que se vende suelto ─────────────── */

/** A quien compró un solo curso se le enseña aunque no empiece. */
const empezados = computed(() => cursos.value.filter((c) => c.inscrito))

const todaLaMembresia = ref(false)
const conLaMembresia = computed(() =>
	cursos.value
		.filter(
			(c) => c.en_membresia && !c.solo_anual && !c.inscrito && !c.proximamente,
		)
		.sort((a, b) => b.del_mes - a.del_mes),
)
const sueltos = computed(() =>
	cursos.value.filter((c) => c.precio && !c.inscrito),
)

/* ── Filtrar ──────────────────────────────────────────────────────────────── */

const route = useRoute()
const router = useRouter()
const filtrando = ref(false)
const botonFiltro = ref(null)
const grupos = computed(() =>
	listo.value
		? gruposDe(
				cursos.value,
				conMembresia.value || cursos.value.some((c) => c.inscrito),
			)
		: [],
)
const opciones = computed(() => grupos.value.flatMap((g) => g.opciones))

// Van en la dirección: al entrar a un curso y regresar siguen puestos.
const elegidas = computed({
	get() {
		const pedidas = String(route.query.filtro || '')
			.split(',')
			.map(llano)
		return opciones.value.map((o) => o.id).filter((id) => pedidas.includes(id))
	},
	set(ids) {
		router.replace({
			query: { ...route.query, filtro: ids.join(',') || undefined },
		})
	},
})
const puestas = computed(() =>
	opciones.value.filter((o) => elegidas.value.includes(o.id)),
)
async function quitar(id) {
	elegidas.value = id ? elegidas.value.filter((e) => e !== id) : []
	// El botón que se tocó ya no existe: el foco no se queda en el aire.
	await nextTick()
	botonFiltro.value?.$el.focus()
}

/* ── Buscar ───────────────────────────────────────────────────────────────── */

const buscando = ref(false)
const texto = ref('')
const campo = ref(null)
const abrir = async () => {
	buscando.value = true
	await nextTick()
	campo.value?.focus()
}
const cerrar = () => {
	buscando.value = false
	texto.value = ''
}
const encontrados = computed(() =>
	buscar(filtrar(cursos.value, grupos.value, elegidas.value), texto.value),
)
</script>

<style>
.taar-cuadricula {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 1.375rem 0.875rem;
}
@media (min-width: 768px) {
	.taar-cuadricula {
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 1.75rem 1.25rem;
	}
}
.taar-renglones > li {
	border-bottom: 1px solid var(--taar-linea);
}
.taar-renglones > li:last-child {
	border-bottom: 0;
}
@media (min-width: 1024px) {
	.taar-renglones-dos {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: 3rem;
	}
	/* Los dos del último renglón, no solo el último. */
	.taar-renglones-dos > li:nth-last-child(2):nth-child(odd) {
		border-bottom: 0;
	}
}
</style>
