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
					<button
						type="button"
						class="taar-foco taar-redondo"
						:aria-label="__('Search a course')"
						@click="abrir"
					>
						<Search class="size-5" :stroke-width="1.7" aria-hidden="true" />
					</button>
				</template>
			</header>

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

			<template v-else-if="buscando && texto.trim()">
				<p
					v-if="!encontrados.length"
					class="mt-8 text-[1rem] text-ink-gray-6"
					role="status"
				>
					{{ __('No course matches “{0}”.').format(texto.trim()) }}
				</p>
				<div v-else class="taar-cuadricula mt-7">
					<TarjetaCurso
						v-for="c in encontrados"
						:key="c.curso"
						:curso="c"
						:suya="conMembresia"
					/>
				</div>
			</template>

			<div v-else class="mt-8 space-y-10">
				<section v-if="empezados.length">
					<h2 class="taar-titulo mb-4 text-[1.625rem]">
						{{
							conMembresia || empezados.length > 1
								? __('Pick up where you left off')
								: __('Your course')
						}}
					</h2>
					<div class="grid gap-3.5 sm:grid-cols-2">
						<FilaCurso v-for="c in empezados" :key="c.curso" :curso="c" />
					</div>
				</section>

				<template v-if="conMembresia">
					<section v-if="proyectos.length">
						<div class="mb-2 flex items-center justify-between gap-3">
							<h2 class="taar-titulo text-[1.625rem]">
								{{ __('Monthly projects') }}
							</h2>
							<button
								v-if="proyectos.length > 2"
								type="button"
								class="taar-foco min-h-11 text-[0.9375rem] font-bold text-[var(--taar-acento)] underline lg:hidden"
								:aria-expanded="todosLosProyectos"
								@click="todosLosProyectos = !todosLosProyectos"
							>
								{{ todosLosProyectos ? __('See less') : __('See them all') }}
							</button>
						</div>
						<div
							:class="
								todosLosProyectos
									? 'taar-cuadricula'
									: 'taar-estante -mx-5 flex gap-3.5 overflow-x-auto px-5 sm:-mx-10 sm:px-10 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0'
							"
						>
							<TarjetaCurso
								v-for="c in proyectos"
								:key="c.curso"
								:curso="c"
								alta
								suya
								:ruta="c.del_mes ? { name: 'Proyecto' } : null"
								:class="
									todosLosProyectos
										? ''
										: 'w-[9.25rem] shrink-0 snap-start lg:w-auto'
								"
							/>
						</div>
					</section>
					<section v-if="losDemas.length">
						<h2 class="taar-titulo mb-4 text-[1.625rem]">
							{{ __('All courses') }}
						</h2>
						<div class="taar-cuadricula">
							<TarjetaCurso
								v-for="c in losDemas"
								:key="c.curso"
								:curso="c"
								suya
							/>
						</div>
					</section>
				</template>

				<template v-else>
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
				</template>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { LoadingIndicator } from 'frappe-ui'
import { Search, X } from 'lucide-vue-next'
import BotonIniciarSesion from '@/components/Layouts/BotonIniciarSesion.vue'
import FilaCompra from '@/components/Estudio/FilaCompra.vue'
import FilaCurso from '@/components/Estudio/FilaCurso.vue'
import TarjetaCurso from '@/components/Estudio/TarjetaCurso.vue'
import { useScreenSize } from '@/utils/composables'
import { aMedias, catalogo, membresia, tieneMembresia } from '@/utils/estudio'

const { isMobile } = useScreenSize()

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

/** Lo que sigue. A quien compró un solo curso se le enseña aunque no empiece. */
const empezados = computed(() =>
	conMembresia.value
		? aMedias(cursos.value)
				.filter((c) => !c.del_mes)
				.slice(0, 4)
		: cursos.value.filter((c) => c.inscrito),
)

const todosLosProyectos = ref(false)
const proyectos = computed(() =>
	cursos.value
		.filter((c) => c.es_proyecto)
		.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))),
)
const losDemas = computed(() => cursos.value.filter((c) => !c.es_proyecto))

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
/** Sin acentos ni mayúsculas: «nenufares» encuentra «Nenúfares». */
const llano = (t) =>
	t
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
const encontrados = computed(() =>
	cursos.value.filter((c) =>
		llano(c.titulo).includes(llano(texto.value.trim())),
	),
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
.taar-estante {
	scroll-snap-type: x mandatory;
	scroll-padding-inline: 1.25rem;
	scrollbar-width: none;
}
.taar-estante::-webkit-scrollbar {
	display: none;
}
</style>
