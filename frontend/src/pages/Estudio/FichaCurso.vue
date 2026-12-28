<template>
	<div class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="mx-auto max-w-[66rem] lg:mx-0">
			<Encabezado :titulo="curso.title" :volver="{ name: 'Courses' }">
				<BotonIniciarSesion v-if="isMobile" />
			</Encabezado>

			<div
				class="mt-5 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-10 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]"
			>
				<div class="lg:order-2">
					<img
						v-if="!curso.video_link"
						v-foto-entera
						:src="curso.image"
						:alt="curso.title"
						class="taar-foto aspect-[5/3] w-full rounded-[1.125rem] object-cover"
					/>
					<div v-else class="overflow-hidden rounded-[1.125rem]">
						<VideoPreview
							:video-link="curso.video_link"
							:fallback-image="curso.image"
						/>
					</div>

					<!-- Ya es suyo: por dónde va. -->
					<template v-if="curso.membership">
						<div class="mt-5">
							<BarraAvance :avance="avance" />
							<p class="mt-2 text-[0.9375rem] text-ink-gray-6">
								{{
									avance === 100
										? __('Finished')
										: avance
											? __('You are {0}% through').format(avance)
											: __('Not started')
								}}
							</p>
						</div>
						<router-link
							v-if="curso.lessons"
							:to="rutaDeLeccion(curso.name, seguirEn)"
							class="taar-boton mt-4"
						>
							{{
								avance === 100
									? __('Watch it again')
									: avance
										? __('Keep painting')
										: __('Go paint')
							}}
							<ArrowRight class="size-5" :stroke-width="2" aria-hidden="true" />
						</router-link>
						<CertificationLinks :courseName="curso.name" class="mt-3 w-full" />
					</template>

					<p
						v-else-if="curso.disable_self_learning || curso.upcoming"
						class="mt-5 text-[1.0625rem] leading-normal text-ink-gray-7"
					>
						{{
							curso.upcoming
								? __('Coming soon')
								: __('Contact the Administrator to enroll for this course')
						}}
					</p>

					<!-- Todavía no: qué opciones hay, y ninguna que ya tenga pagada. -->
					<template v-else-if="acceso.data && membresia.data">
						<p
							v-if="cubierto"
							class="mt-5 text-[1.0625rem] leading-normal text-ink-gray-8"
						>
							{{ __('This course is already included in your membership.') }}
							{{ __('If it does not open, write to us on WhatsApp.') }}
						</p>
						<template v-else-if="porPagar">
							<p class="mt-5 text-[1.0625rem] leading-normal text-ink-gray-8">
								<template v-if="acceso.data.is_member">
									{{ __('This course does not come with your monthly pass.') }}
								</template>
								{{ __('Choose how you want to have it:') }}
							</p>
							<div class="mt-5 grid gap-5">
								<TarjetaPase v-if="pase" destacada v-bind="pase" />
								<TarjetaPase
									v-if="acceso.data.venta_individual"
									:destacada="!pase"
									:titulo="__('Only this course')"
									:detalle="__('A single payment and it is yours forever.')"
									:precio="acceso.data.price_display"
									:boton="__('Buy the course')"
									:href="`/comprar/curso/${encodeURIComponent(curso.name)}?volver=${volver}`"
								/>
							</div>
						</template>
						<button
							v-else
							type="button"
							class="taar-boton mt-5"
							:disabled="inscribiendo"
							@click="inscribirse"
						>
							{{ __('Start the course') }}
						</button>
					</template>
				</div>

				<div class="min-w-0 space-y-10 lg:order-1">
					<p
						v-if="curso.short_introduction"
						class="text-[1.0625rem] leading-relaxed text-ink-gray-8"
					>
						{{ curso.short_introduction }}
					</p>
					<section v-if="curso.lessons">
						<div class="mb-3 flex items-baseline justify-between gap-4">
							<h2 class="taar-titulo text-[1.625rem]">
								{{ __('Course content') }}
							</h2>
							<span class="text-[0.9375rem] text-ink-gray-6">
								{{
									curso.lessons === 1
										? __('1 lesson')
										: __('{0} lessons').format(curso.lessons)
								}}
							</span>
						</div>
						<div class="taar-tarjeta p-1.5">
							<CourseOutline
								:courseName="curso.name"
								:getProgress="!!curso.membership"
							/>
						</div>
					</section>
					<section v-if="curso.description">
						<h2 class="taar-titulo mb-3 text-[1.625rem]">
							{{ __('About this course') }}
						</h2>
						<div
							class="ProseMirror prose max-w-none !whitespace-normal"
							v-html="sanitizeRichHTML(curso.description)"
						/>
					</section>
					<CourseReviews
						:courseName="curso.name"
						:avg_rating="curso.rating"
						:membership="curso.membership || null"
					/>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { call, createResource, toast } from 'frappe-ui'
import { useTelemetry } from 'frappe-ui/frappe'
import { ArrowRight } from 'lucide-vue-next'
import CertificationLinks from '@/components/CertificationLinks.vue'
import CourseOutline from '@/components/CourseOutline.vue'
import CourseReviews from '@/components/CourseReviews.vue'
import BarraAvance from '@/components/Estudio/BarraAvance.vue'
import Encabezado from '@/components/Estudio/Encabezado.vue'
import TarjetaPase from '@/components/Estudio/TarjetaPase.vue'
import BotonIniciarSesion from '@/components/Layouts/BotonIniciarSesion.vue'
import VideoPreview from '@/components/VideoPreview.vue'
import { useScreenSize } from '@/utils/composables'
import { catalogo, membresia, rutaDeLeccion } from '@/utils/estudio'
import { vFotoEntera } from '@/utils/fotoEntera'
import { sanitizeRichHTML } from '@/utils/sanitizeRichHTML'

const props = defineProps({
	/** Lo que responde lms.lms.utils.get_course_details. */
	curso: { type: Object, required: true },
})

const user = inject('$user')
const router = useRouter()
const { isMobile } = useScreenSize()
const { capture } = useTelemetry()

const acceso = createResource({
	url: 'taar_lms.api.get_course_access_info',
	makeParams: () => ({ curso: props.curso.name }),
})
watch(
	() => props.curso.name,
	() => acceso.reload(),
	{ immediate: true },
)
onMounted(() => {
	membresia.fetch()
	catalogo.fetch()
})

const avance = computed(() => Math.floor(props.curso.membership?.progress || 0))
/** La primera sin terminar; si el catálogo no llegó, la última que abrió. */
const seguirEn = computed(
	() =>
		catalogo.data?.find((c) => c.curso === props.curso.name)?.sigue?.numero ||
		props.curso.current_lesson ||
		'1-1',
)

const porPagar = computed(
	() => acceso.data.venta_individual || acceso.data.incluido_en_membresia,
)
const cubierto = computed(
	() => acceso.data.is_member && acceso.data.cubierto_por_mi_plan,
)
const volver = computed(() =>
	encodeURIComponent(`/lms/courses/${props.curso.name}`),
)

/** El pase que abre este curso, dicho para quien lo mira. */
const pase = computed(() => {
	const a = acceso.data
	const m = membresia.data
	if (!a.incluido_en_membresia) return null
	if (!a.solo_plan_anual && !a.is_member)
		return {
			titulo: __('Monthly pass'),
			detalle: __('This course and a new project every month.'),
			precio: m.price_display,
			cada: __('a month'),
			boton: __('Choose the monthly'),
			href: `/comprar/${m.especial ? 'especial' : 'mensual'}?volver=${volver.value}`,
		}
	const anual = {
		titulo: __('Annual pass'),
		detalle: __('Every course and the monthly projects.'),
		precio: m.price_display_anual,
		cada: __('a year'),
	}
	if (!a.is_member)
		return {
			...anual,
			boton: __('Choose the annual'),
			href: `/comprar/anual?volver=${volver.value}`,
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
		...anual,
		boton: __('Change to the annual pass'),
		...(directo
			? {
					precio: m.price_display_mejora,
					href: '/api/method/taar_lms.api.ir_a_portal?mejorar=1',
				}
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
