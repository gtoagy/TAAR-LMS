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
							cuantasMedallas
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

				<FilaMedallas class="mt-6" />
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

			<ul class="mt-8 lg:grid lg:grid-cols-2 lg:gap-x-10">
				<template v-if="session.isLoggedIn">
					<FilaYo
						icono="Image"
						:titulo="__('Your pieces')"
						:detalle="cuantasObras"
						:ruta="{ name: 'Obras' }"
					>
						<span v-if="obras.length" class="flex" aria-hidden="true">
							<img
								v-for="(o, i) in obras.slice(0, 3)"
								:key="o.id"
								:src="o.foto || o.portada"
								alt=""
								loading="lazy"
								class="size-9 bg-white object-cover p-0.5 shadow-[0_2px_6px_rgb(3_18_12/0.25)]"
								:class="{ '-ms-2': i }"
								:style="{ transform: `rotate(${[-4, 3, -2][i]}deg)` }"
								@error="
									(e) =>
										e.target.src !== o.portada && (e.target.src = o.portada)
								"
							/>
						</span>
						<ChevronRight
							aria-hidden="true"
							class="size-[1.125rem] shrink-0 text-ink-gray-6"
						/>
					</FilaYo>
					<FilaYo
						icono="CreditCard"
						:titulo="__('Membership')"
						:detalle="resumenDeMembresia(membresia.data)"
						:ruta="{ name: 'Membresia' }"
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
import { usePageMeta } from 'frappe-ui'
import { ChevronRight, Pencil } from 'lucide-vue-next'
import FilaYo from '@/components/Estudio/FilaYo.vue'
import FilaMedallas from '@/components/Estudio/FilaMedallas.vue'
import FormularioOpinion from '@/components/Estudio/FormularioOpinion.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import HojaPerfil from '@/components/Estudio/HojaPerfil.vue'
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
	misObras,
	resumenDeMembresia,
} from '@/utils/estudio'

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
const esEquipo = computed(() => esDelEquipo(yo.value))

const cuantasObras = computed(() => {
	if (!misObras.data) return ''
	const n = obras.value.length
	if (!n) return __('No finished pieces yet')
	return n === 1 ? __('1 finished piece') : __('{0} finished pieces').format(n)
})
const cuantasMedallas = computed(() => {
	if (!medallas.data) return ''
	const n = medallas.data.ganadas.length
	if (!n) return __('No medals yet')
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
