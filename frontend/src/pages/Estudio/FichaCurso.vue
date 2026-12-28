<template>
	<!-- El curso en una sola página: qué es, por dónde va y sus lecciones. En el
	     celular, la foto a todo lo ancho; en la computadora, a la derecha con el
	     avance y el botón, que se quedan a la vista. -->
	<div class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div
			class="mx-auto flex max-w-[66rem] flex-col lg:mx-0 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,23.75rem)] lg:items-start lg:gap-x-14"
		>
			<div class="contents lg:sticky lg:top-9 lg:order-2 lg:block">
				<div
					class="relative -mx-5 mb-5 overflow-hidden sm:mx-0 sm:rounded-[1.125rem]"
					:class="{ '-mt-[1.125rem] sm:mt-0': !equipo }"
				>
					<img
						v-if="!curso.video_link"
						v-foto-entera
						:src="curso.image"
						:alt="curso.title"
						class="taar-foto aspect-[4/3] w-full object-cover sm:max-lg:aspect-[2/1]"
					/>
					<VideoPreview
						v-else
						:video-link="curso.video_link"
						:fallback-image="curso.image"
					/>
					<div
						v-if="!equipo"
						class="pointer-events-none absolute inset-x-4 top-4 flex justify-between lg:hidden"
					>
						<router-link
							:to="{ name: 'Courses' }"
							class="taar-foco taar-redondo pointer-events-auto bg-surface-base"
							:aria-label="__('Back')"
						>
							<ChevronLeft
								class="size-5"
								:stroke-width="1.7"
								aria-hidden="true"
							/>
						</router-link>
						<BotonIniciarSesion v-if="isMobile" class="pointer-events-auto" />
					</div>
				</div>

				<div class="order-2 mb-8 mt-4 lg:mb-0 lg:mt-0">
					<!-- Ya es suyo: por dónde va. -->
					<template v-if="entra">
						<template v-if="ficha.data?.hechas">
							<BarraAvance :avance="avance" />
							<p class="mb-3.5 mt-2 text-[0.9375rem] text-ink-gray-6">
								{{
									ficha.data.sigue
										? __('{0} of {1} lessons').format(
												ficha.data.hechas,
												ficha.data.lecciones,
											)
										: __('Finished')
								}}
							</p>
						</template>
						<router-link
							v-if="ficha.data?.lecciones || curso.lessons"
							:to="rutaDeLeccion(curso.name, seguirEn)"
							class="taar-boton"
						>
							{{
								!ficha.data?.hechas
									? __('Go paint')
									: ficha.data.sigue
										? __('Keep painting')
										: __('Watch it again')
							}}
							<ArrowRight class="size-5" :stroke-width="2" aria-hidden="true" />
						</router-link>
						<CertificationLinks
							v-if="curso.membership"
							:courseName="curso.name"
							class="mt-3 w-full"
						/>
					</template>

					<p
						v-else-if="curso.disable_self_learning || curso.upcoming"
						class="text-[1.0625rem] leading-normal text-ink-gray-7"
					>
						{{
							curso.upcoming
								? __('Coming soon')
								: __('Contact the Administrator to enroll for this course')
						}}
					</p>

					<!-- Todavía no: con qué viene y un solo botón. -->
					<template v-else-if="acceso.data && membresia.data">
						<p
							v-if="cubierto"
							class="text-[1.0625rem] leading-normal text-ink-gray-8"
						>
							{{ __('This course is already included in your membership.') }}
							{{ __('If it does not open, write to us on WhatsApp.') }}
						</p>
						<template v-else-if="oferta">
							<p class="mb-3.5 text-[1rem] leading-normal text-ink-gray-7">
								<strong class="font-bold text-ink-gray-9">{{
									oferta.titulo
								}}</strong>
								{{ oferta.detalle }}
							</p>
							<component
								:is="oferta.ruta ? 'router-link' : 'a'"
								:to="oferta.ruta"
								:href="oferta.href"
								class="taar-boton"
							>
								{{ oferta.boton }}
								<ArrowRight
									class="size-5"
									:stroke-width="2"
									aria-hidden="true"
								/>
							</component>
							<a
								v-if="oferta !== suelto && suelto"
								:href="suelto.href"
								class="taar-boton taar-boton-claro mt-3"
							>
								{{
									__('Only this course, {0}').format(acceso.data.price_display)
								}}
							</a>
						</template>
						<button
							v-else
							type="button"
							class="taar-boton"
							:disabled="inscribiendo"
							@click="inscribirse"
						>
							{{ __('Start the course') }}
						</button>
					</template>
				</div>
			</div>

			<div class="contents min-w-0 lg:order-1 lg:block">
				<header class="order-1">
					<router-link
						v-if="!equipo"
						:to="{ name: 'Courses' }"
						class="taar-foco taar-redondo mb-5 !hidden lg:!grid"
						:aria-label="__('Back')"
					>
						<ChevronLeft
							class="size-5"
							:stroke-width="1.7"
							aria-hidden="true"
						/>
					</router-link>
					<h1
						class="taar-titulo break-words text-[2.125rem] sm:text-[2.875rem]"
					>
						{{ curso.title }}
					</h1>
					<ul
						class="mt-3 flex flex-wrap gap-y-1 text-[0.9375rem] font-semibold text-ink-gray-6"
					>
						<li v-for="(d, i) in datos" :key="d">
							<span v-if="i" class="mx-2" aria-hidden="true">·</span>{{ d }}
						</li>
					</ul>
					<p
						v-if="curso.short_introduction"
						class="mt-3.5 text-[1.0625rem] leading-normal text-ink-gray-8"
					>
						{{ curso.short_introduction }}
					</p>
					<template v-if="curso.description">
						<div
							v-if="completa"
							id="taar-acerca"
							class="ProseMirror prose mt-3 max-w-none !whitespace-normal"
							v-html="sanitizeRichHTML(curso.description)"
						/>
						<button
							type="button"
							class="taar-foco min-h-11 text-[1rem] font-bold text-[var(--taar-acento)] underline underline-offset-[3px]"
							:aria-expanded="completa"
							aria-controls="taar-acerca"
							@click="completa = !completa"
						>
							{{ completa ? __('See less') : __('See more') }}
						</button>
					</template>
				</header>

				<section
					v-if="ficha.data?.lecciones"
					class="order-3 lg:mt-8"
					aria-labelledby="taar-lecciones"
				>
					<h2 id="taar-lecciones" class="taar-titulo mb-2 text-[1.75rem]">
						{{ __('Lessons') }}
					</h2>
					<LeccionesFicha
						:curso="curso.name"
						:ficha="ficha.data"
						:entra="entra"
					/>
					<component
						:is="ganada ? RouterLink : 'div'"
						:to="ganada ? { name: 'Logros' } : undefined"
						class="taar-foco mt-5 flex items-center gap-4 rounded-[1.125rem] px-4 py-3.5 text-[1rem] leading-snug"
						:class="
							ganada
								? 'bg-[#fffa75] text-[#07181f]'
								: 'border border-dashed border-[var(--taar-trazo)] text-ink-gray-7'
						"
					>
						<Medalla
							:medalla="ficha.data"
							:gris="!ganada"
							:viva="ganada"
							class="w-[4.75rem] shrink-0"
						/>
						<span>
							<strong
								class="block font-bold"
								:class="{ 'text-ink-gray-9': !ganada }"
							>
								{{ __('{0} medal').format(ficha.data.corto) }}
							</strong>
							{{
								ganada
									? __('It is already yours.')
									: ficha.data.medalla.con === 'foto'
										? __('You earn it by uploading the photo of your piece.')
										: __('You earn it by finishing the lessons.')
							}}
						</span>
					</component>
				</section>
				<p
					v-else-if="ficha.error"
					class="order-3 text-[1rem] text-ink-gray-6 lg:mt-8"
				>
					{{ __('We could not load the lessons.') }}
					<button
						type="button"
						class="taar-foco min-h-11 font-bold text-[var(--taar-acento)] underline"
						@click="ficha.reload()"
					>
						{{ __('Try again') }}
					</button>
				</p>
				<div
					v-else-if="ficha.loading"
					class="order-3 flex justify-center py-10"
				>
					<LoadingIndicator class="size-5 text-ink-gray-5" />
				</div>

				<div class="order-4">
					<CourseReviews
						:courseName="curso.name"
						:avg_rating="curso.rating"
						:membership="curso.membership || null"
						:primera="!!ficha.data && !ficha.data.sigue"
					/>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import {
	computed,
	defineAsyncComponent,
	inject,
	onMounted,
	ref,
	watch,
} from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { call, createResource, LoadingIndicator, toast } from 'frappe-ui'
import { useTelemetry } from 'frappe-ui/frappe'
import { ArrowRight, ChevronLeft } from 'lucide-vue-next'
import CertificationLinks from '@/components/CertificationLinks.vue'
import CourseReviews from '@/components/CourseReviews.vue'
import BarraAvance from '@/components/Estudio/BarraAvance.vue'
import LeccionesFicha from '@/components/Estudio/LeccionesFicha.vue'
import BotonIniciarSesion from '@/components/Layouts/BotonIniciarSesion.vue'
import VideoPreview from '@/components/VideoPreview.vue'
import { formatRating } from '@/utils'
import { llano } from '@/utils/catalogo'
import { useScreenSize } from '@/utils/composables'
import { membresia, rutaDeLeccion } from '@/utils/estudio'
import { vFotoEntera } from '@/utils/fotoEntera'
import { sanitizeRichHTML } from '@/utils/sanitizeRichHTML'

const Medalla = defineAsyncComponent(
	() => import('@/components/Estudio/Medalla.vue'),
)

const props = defineProps({
	/** Lo que responde lms.lms.utils.get_course_details. */
	curso: { type: Object, required: true },
	/** La mira el equipo, en la pestaña Resumen: ya trae cómo volver arriba. */
	equipo: { type: Boolean, default: false },
})

const user = inject('$user')
const router = useRouter()
const { isMobile } = useScreenSize()
const { capture } = useTelemetry()

const acceso = createResource({
	url: 'taar_lms.api.get_course_access_info',
	makeParams: () => ({ curso: props.curso.name }),
})
/** Las lecciones, con el avance, y la medalla. */
const ficha = createResource({
	url: 'taar_lms.estudio.ficha',
	makeParams: () => ({ curso: props.curso.name }),
})
watch(
	() => props.curso.name,
	() => {
		acceso.reload()
		ficha.reload()
	},
	{ immediate: true },
)
onMounted(() => membresia.fetch())

const entra = computed(() => !!props.curso.membership || props.equipo)
const completa = ref(false)
const ganada = computed(() => !!ficha.data?.medalla.fecha)

const NIVELES = ['principiante', 'intermedio', 'avanzado']
const datos = computed(() => {
	const { tags, lessons, rating, rating_count } = props.curso
	const n = ficha.data?.lecciones || lessons
	return [
		(tags || '')
			.split(',')
			.map((t) => t.trim())
			.find((t) => NIVELES.includes(llano(t))),
		n && (n === 1 ? __('1 lesson') : __('{0} lessons').format(n)),
		Number(rating) > 0 &&
			`★ ${formatRating(rating)}${rating_count ? ` (${rating_count})` : ''}`,
	].filter(Boolean)
})

const avance = computed(() =>
	Math.floor((100 * ficha.data.hechas) / ficha.data.lecciones),
)
/** La primera sin terminar; ya terminado, desde el principio. */
const seguirEn = computed(() => {
	if (ficha.data) return ficha.data.sigue || '1-1'
	return props.curso.current_lesson || '1-1'
})

const cubierto = computed(
	() => acceso.data.is_member && acceso.data.cubierto_por_mi_plan,
)
const volver = computed(() =>
	encodeURIComponent(`/lms/courses/${props.curso.name}`),
)

/** Comprarlo solo, si se vende así. */
const suelto = computed(() => {
	const a = acceso.data
	return a.venta_individual
		? {
				titulo: a.price_display,
				detalle: __('A single payment and it is yours forever.'),
				boton: __('Buy the course'),
				href: `/comprar/curso/${encodeURIComponent(props.curso.name)}?volver=${volver.value}`,
			}
		: null
})

/** La forma de tenerlo que se le ofrece a quien lo mira: el pase que lo trae o, si
 *  no viene en ninguno, comprarlo. Nunca lo que ya tiene pagado. */
const oferta = computed(() => {
	const a = acceso.data
	const m = membresia.data
	if (!a.incluido_en_membresia) return suelto.value
	const precio = (texto, cuanto) => (cuanto ? __(texto).format(cuanto) : '')
	const anual = precio('Annual, {0}.', m.price_display_anual)
	if (!a.is_member)
		return a.solo_plan_anual
			? {
					titulo: __('It comes with the annual pass.'),
					detalle: anual,
					boton: __('Choose the annual'),
					href: `/comprar/anual?volver=${volver.value}`,
				}
			: {
					titulo: __('It comes with both passes.'),
					detalle: `${precio('Monthly, {0} a month.', m.price_display)} ${anual}`,
					boton: __('Choose my pass'),
					ruta: { name: 'Membresia' },
				}
	// El cambio de plan es de Stripe, y solo de una suscripción que sigue viva:
	// a los demás se les explica en Membresía qué pueden hacer.
	const directo =
		m.portal &&
		m.proveedor !== 'paypal' &&
		!m.pase &&
		!m.cancel_at_period_end &&
		m.status === 'Activa'
	return {
		titulo: __('This course does not come with your monthly pass.'),
		detalle: directo ? precio('Annual, {0}.', m.price_display_mejora) : anual,
		boton: __('Change to the annual pass'),
		...(directo
			? { href: '/api/method/taar_lms.api.ir_a_portal?mejorar=1' }
			: { ruta: { name: 'Membresia' } }),
	}
})

const inscribiendo = ref(false)
const inscribirse = async () => {
	if (!user.data) {
		window.location.href = `/login?redirect-to=${window.location.pathname}`
		return
	}
	inscribiendo.value = true
	try {
		await call('frappe.client.insert', {
			doc: {
				doctype: 'LMS Enrollment',
				course: props.curso.name,
				member: user.data.name,
			},
		})
		capture('enrolled_in_course', { course: props.curso.name })
		router.push(rutaDeLeccion(props.curso.name, '1-1'))
	} catch (err) {
		toast.error(
			err.messages?.[0] || __('We could not open the course. Try again.'),
		)
	} finally {
		inscribiendo.value = false
	}
}
</script>
