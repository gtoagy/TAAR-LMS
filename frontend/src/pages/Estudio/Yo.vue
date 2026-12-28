<template>
	<div class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="mx-auto max-w-[60rem] lg:mx-0">
			<template v-if="session.isLoggedIn">
				<header class="flex items-center gap-3.5">
					<Retrato
						class="size-[3.75rem] text-[1.75rem]"
						:foto="yo?.user_image"
						:nombre="nombre"
					/>
					<span class="min-w-0 flex-1">
						<strong class="taar-titulo block truncate pb-1 text-[1.625rem]">{{
							nombre
						}}</strong>
						<span class="block text-[0.9375rem] text-ink-gray-6">{{
							cuantasObras
						}}</span>
					</span>
					<button
						v-if="yo?.username"
						type="button"
						class="taar-foco grid size-11 shrink-0 place-items-center rounded-full border border-[var(--taar-trazo)] text-ink-gray-9"
						:aria-label="__('Edit my profile')"
						@click="editando = true"
					>
						<Pencil class="size-5" :stroke-width="1.7" aria-hidden="true" />
					</button>
				</header>

				<h1 class="taar-titulo mt-7 text-[2.625rem]">
					{{ __('Your pieces') }}
				</h1>

				<div
					v-if="misObras.loading && !misObras.data"
					class="flex justify-center py-20"
				>
					<LoadingIndicator class="size-5 text-ink-gray-5" />
				</div>
				<p v-else-if="misObras.error" class="mt-6 text-[1rem] text-ink-gray-6">
					{{ __('We could not load your pieces.') }}
					<button
						type="button"
						class="taar-foco min-h-11 font-bold text-[var(--taar-acento)] underline"
						@click="misObras.reload()"
					>
						{{ __('Try again') }}
					</button>
				</p>

				<!-- La pared vacía: el lugar de la primera obra. -->
				<div
					v-else-if="!obras.length"
					class="mx-auto mt-9 max-w-sm text-center lg:mx-0"
				>
					<Polaroid
						class="mx-auto w-[13.75rem]"
						:portada="enCurso?.portada || PORTADA_VACIA"
						:boceto="!!enCurso"
						:giro="-2.2"
					/>
					<h2 class="taar-titulo mt-8 text-[1.625rem]">
						{{ __('Your first piece goes here') }}
					</h2>
					<p class="mt-3 text-[1rem] leading-normal text-ink-gray-6">
						{{
							enCurso
								? __('Finish your project to hang it on your wall.')
								: __('Finish your course to hang it on your wall.')
						}}
					</p>
					<router-link
						:to="{ name: enCurso ? 'Proyecto' : 'Courses' }"
						class="taar-boton mt-5"
					>
						{{
							enCurso?.hechos || !enCurso ? __('Keep painting') : __('Go paint')
						}}
					</router-link>
				</div>

				<ul
					v-else
					class="mt-9 grid grid-cols-2 gap-x-[1.125rem] gap-y-7 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-7"
				>
					<li v-for="(obra, i) in obras" :key="obra.id">
						<Polaroid
							:foto="obra.foto"
							:portada="obra.portada"
							:giro="GIROS[i % GIROS.length]"
							:ruta="rutaDeLeccion(obra.curso, obra.numero)"
						>
							<strong
								class="mt-2 block text-[0.9375rem] font-bold leading-tight"
								>{{ obra.titulo }}</strong
							>
							<span
								v-if="obra.entregada"
								class="mt-0.5 block text-[0.8125rem] font-medium text-[#4c595f]"
							>
								{{ mesDe(obra.fecha) }}
							</span>
							<span
								v-else
								class="mt-0.5 flex items-center gap-1.5 text-[0.8125rem] font-bold text-[#4b4ac0]"
							>
								<Camera class="size-[0.9375rem]" aria-hidden="true" />
								{{ __('Upload your photo') }}
							</span>
						</Polaroid>
					</li>
					<li v-if="enCurso">
						<router-link
							:to="{ name: 'Proyecto' }"
							class="taar-foco flex h-full min-h-[12.5rem] flex-col items-center justify-center gap-2.5 border-2 border-dashed border-[var(--taar-trazo)] p-3 text-center text-ink-gray-9"
						>
							<span
								class="flex flex-wrap justify-center gap-[3px]"
								aria-hidden="true"
							>
								<Mancha
									v-for="n in enCurso.pasos"
									:key="n"
									:orden="n - 1"
									:estado="
										n <= enCurso.hechos
											? 'hecho'
											: n === enCurso.hechos + 1
												? 'actual'
												: 'pendiente'
									"
									:lado="15"
									mini
								/>
							</span>
							<strong class="text-[0.9375rem] font-bold leading-tight">{{
								enCurso.titulo
							}}</strong>
							<span class="text-[0.8125rem] text-ink-gray-6">
								{{
									__('{0} of {1} steps').format(enCurso.hechos, enCurso.pasos)
								}}
							</span>
						</router-link>
					</li>
				</ul>
			</template>

			<!-- Sin sesión: por dónde se entra, y la ayuda. -->
			<div v-else class="max-w-sm">
				<h1 class="taar-titulo text-[2.625rem]">{{ __('Your studio') }}</h1>
				<p class="mt-3 text-[1rem] leading-normal text-ink-gray-6">
					{{ __('Log in to see your courses and your pieces.') }}
				</p>
				<a href="/login?redirect-to=/lms/yo" class="taar-boton mt-5">
					{{ __('Log in') }}
				</a>
			</div>

			<ul class="mt-12 lg:grid lg:grid-cols-2 lg:gap-x-10">
				<template v-if="session.isLoggedIn">
					<FilaYo
						icono="CreditCard"
						:titulo="__('Membership')"
						:detalle="resumenDeMembresia(membresia.data)"
						:ruta="{ name: 'Membresia' }"
					/>
					<FilaYo
						icono="Award"
						:titulo="__('Achievements')"
						:detalle="cuantasMedallas"
						:ruta="{ name: 'Logros' }"
					/>
					<FilaYo
						icono="Bell"
						:titulo="__('Alerts')"
						:ruta="{ name: 'Avisos' }"
					>
						<span
							v-if="noLeidas"
							class="grid h-6 min-w-6 place-items-center rounded-full bg-[var(--taar-primary)] px-1.5 text-[0.8125rem] font-bold tabular-nums text-white"
						>
							{{ contador }}
							<span class="sr-only">{{ __('unread') }}</span>
						</span>
						<ChevronRight
							v-else
							aria-hidden="true"
							class="size-[1.125rem] text-ink-gray-6"
						/>
					</FilaYo>
				</template>
				<FilaYo
					v-if="enlacesDeAyuda.data?.soporte"
					icono="MessageCircle"
					:titulo="__('Help on WhatsApp')"
					:href="enlacesDeAyuda.data.soporte"
				/>
				<FilaYo
					v-if="enlacesDeAyuda.data?.comunidad"
					icono="Users"
					:titulo="__('Community')"
					:href="enlacesDeAyuda.data.comunidad"
				/>
				<FilaYo
					v-if="session.isLoggedIn && !vista"
					icono="Lightbulb"
					:titulo="__('Tell us what to improve')"
					:accion="() => (opinando = true)"
				/>
				<FilaYo icono="Sun" :titulo="__('Theme')">
					<span
						role="group"
						:aria-label="__('Theme')"
						class="flex shrink-0 rounded-full bg-[var(--taar-suave)] p-[3px]"
					>
						<button
							v-for="opcion in TEMAS"
							:key="opcion.valor"
							type="button"
							:aria-pressed="theme === opcion.valor"
							class="taar-foco h-[2.375rem] rounded-full px-3.5 text-[0.875rem] font-bold text-ink-gray-9"
							:class="
								theme === opcion.valor
									? 'bg-white dark:bg-[var(--taar-primary)]'
									: ''
							"
							@click="applyTheme(opcion.valor)"
						>
							{{ opcion.nombre }}
						</button>
					</span>
				</FilaYo>
				<FilaYo
					v-if="session.isLoggedIn"
					icono="LogOut"
					:titulo="__('Log out')"
					:accion="() => session.salir()"
					:flecha="false"
				/>
			</ul>

			<!-- En la computadora esto ya está en el menú lateral. -->
			<section v-if="isMobile && administrar.length" class="mt-12">
				<h2 class="taar-titulo text-[1.625rem]">
					{{ esEquipo ? __('Manage') : __('More') }}
				</h2>
				<ul class="mt-2">
					<FilaYo
						v-for="item in administrar"
						:key="item.label"
						:icono="item.icon"
						:titulo="__(item.label)"
						v-bind="destinoDe(item)"
					/>
				</ul>
			</section>
		</div>
		<HojaPerfil v-if="session.isLoggedIn" v-model="editando" />
		<Hoja v-model="opinando" :titulo="__('How is TanArtistic going for you?')">
			<FormularioOpinion class="pt-3" origen="Yo" @listo="opinando = false" />
		</Hoja>
	</div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { LoadingIndicator, usePageMeta } from 'frappe-ui'
import { Camera, ChevronRight, Pencil } from 'lucide-vue-next'
import FilaYo from '@/components/Estudio/FilaYo.vue'
import Mancha from '@/components/Estudio/Mancha.vue'
import FormularioOpinion from '@/components/Estudio/FormularioOpinion.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import HojaPerfil from '@/components/Estudio/HojaPerfil.vue'
import Polaroid from '@/components/Estudio/Polaroid.vue'
import Retrato from '@/components/Estudio/Retrato.vue'
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/user'
import { enlacesDeAyuda, pedirEnlacesDeAyuda } from '@/utils/ayuda'
import { useAvisosSinLeer } from '@/utils/avisosSinLeer'
import { useScreenSize } from '@/utils/composables'
import { useNavegacionMovil } from '@/utils/navegacionMovil'
import { applyTheme, theme } from '@/utils/theme'
import { eligiendoVista, vista } from '@/utils/vistaEstudiante'
import {
	esDelEquipo,
	medallas,
	membresia,
	mesDe,
	misObras,
	resumenDeMembresia,
	rutaDeLeccion,
} from '@/utils/estudio'

const GIROS = [-1.6, 1.4, 1.2, -1.2, 1.7]
const PORTADA_VACIA =
	'data:image/svg+xml,' +
	encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#f1eee1"/></svg>',
	)
const TEMAS = [
	{ valor: 'light', nombre: __('Light') },
	{ valor: 'dark', nombre: __('Dark') },
]

// El store entero: desestructurado, `isLoggedIn` se queda congelado.
const session = sessionStore()
const { userResource } = usersStore()
const editando = ref(false)
const opinando = ref(false)
const { isMobile } = useScreenSize()
const { administrar } = useNavegacionMovil()
const { noLeidas, contador } = useAvisosSinLeer()

onMounted(() => {
	pedirEnlacesDeAyuda()
	if (!session.isLoggedIn) return
	misObras.fetch()
	medallas.fetch()
	membresia.fetch()
})

const yo = computed(() => userResource.data)
const nombre = computed(
	() => (yo.value?.full_name || '').trim().split(/\s+/)[0],
)
const obras = computed(() => misObras.data?.obras || [])
const enCurso = computed(() => misObras.data?.en_curso)
const esEquipo = computed(() => esDelEquipo(yo.value))

const cuantasObras = computed(() => {
	if (!misObras.data) return ''
	const n = obras.value.length
	if (!n) return __('No finished pieces yet')
	return n === 1 ? __('1 finished piece') : __('{0} finished pieces').format(n)
})
const cuantasMedallas = computed(() => {
	const n = medallas.data?.ganadas.length
	if (!n) return ''
	return n === 1 ? __('1 medal') : __('{0} medals').format(n)
})

const destinoDe = (item) => {
	if (item.action === 'verComoEstudiante')
		return { accion: () => (eligiendoVista.value = true) }
	if (item.to?.startsWith('http')) return { href: item.to }
	if (item.to?.includes('@')) return { href: `mailto:${item.to}` }
	return { ruta: { name: item.to } }
}

usePageMeta(() => ({
	title: __('Me'),
	icon: session.brand.favicon,
}))
</script>
