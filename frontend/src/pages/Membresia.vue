<template>
	<div class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="mx-auto max-w-[42.5rem] lg:mx-0">
			<Encabezado :titulo="__('Membership')" :volver="{ name: 'Yo' }" />

			<div v-if="membresia.loading && !m" class="flex justify-center py-24">
				<LoadingIndicator class="size-5 text-ink-gray-5" />
			</div>
			<p v-else-if="!m" class="mt-8 text-[1rem] text-ink-gray-6">
				{{ __('We could not load your membership.') }}
				<button
					type="button"
					class="taar-foco min-h-11 font-bold text-[var(--taar-acento)] underline"
					@click="membresia.reload()"
				>
					{{ __('Try again') }}
				</button>
			</p>

			<!-- Quien ya tiene un pase: qué tiene, hasta cuándo y qué puede hacer. -->
			<template v-else-if="m.is_member">
				<span
					class="taar-etiqueta mt-6"
					:class="{
						'taar-etiqueta-viva': ['pendiente', 'vencido'].includes(
							estado.etiqueta,
						),
					}"
				>
					{{ ETIQUETAS[estado.etiqueta]() }}
				</span>
				<h2 class="taar-titulo mt-3 text-[2.625rem] sm:text-[3.25rem]">
					{{ NOMBRES[estado.nombre]() }}
				</h2>

				<dl
					v-if="
						(estado.fecha && m.period_end) || (estado.conPrecio && m.precio)
					"
					class="mt-7 grid gap-5 sm:flex sm:gap-12"
				>
					<div v-if="estado.fecha && m.period_end">
						<dt class="text-[0.9375rem] text-ink-gray-6">
							{{ FECHAS[estado.fecha]() }}
						</dt>
						<dd class="mt-1 text-[1.25rem] font-bold text-ink-gray-9">
							{{ hasta }}
						</dd>
					</div>
					<div v-if="estado.conPrecio && m.precio">
						<dt class="text-[0.9375rem] text-ink-gray-6">{{ __('Price') }}</dt>
						<dd class="mt-1 text-[1.25rem] font-bold text-ink-gray-9">
							{{ m.precio }}
							{{ m.plan === 'Anual' ? __('a year') : __('a month') }}
						</dd>
					</div>
				</dl>

				<p
					v-if="estado.nota"
					class="mt-6 max-w-md text-[1rem] leading-normal text-ink-gray-7"
				>
					{{ NOTAS[estado.nota]() }}
				</p>
				<a
					v-if="estado.principal"
					:href="PRINCIPAL[estado.principal].href()"
					:target="estado.principal === 'paypal' ? '_blank' : undefined"
					rel="noopener"
					class="taar-boton mt-5 sm:!inline-flex sm:!w-auto"
				>
					{{ PRINCIPAL[estado.principal].texto() }}
				</a>

				<ul class="mt-7">
					<FilaYo v-for="a in estado.acciones" :key="a" v-bind="renglon(a)" />
					<FilaYo
						v-if="enlacesDeAyuda.data?.soporte"
						icono="MessageSquare"
						:titulo="__('Help on WhatsApp')"
						:href="enlacesDeAyuda.data.soporte"
					/>
				</ul>
			</template>

			<!-- Quien no lo tiene: los dos pases y qué trae cada uno. -->
			<template v-else>
				<p class="mt-5 text-[1.0625rem] leading-normal text-ink-gray-8">
					{{
						__(
							'Choose your pass to paint the projects and courses of TanArtistic.',
						)
					}}
				</p>
				<div class="mt-6 grid gap-5 sm:grid-cols-2">
					<TarjetaPase
						destacada
						detalles
						@detalles="verIncluye('anual')"
						:titulo="__('Annual pass')"
						:precio="m.price_display_anual"
						:cada="__('a year')"
						:incluye="[
							exclusivos
								? __('Every course, with {0}').format(exclusivos)
								: __('Every course'),
							__('A new project every month'),
						]"
						:boton="__('Choose the annual')"
						:href="comprar('anual')"
					/>
					<!-- Mientras dure la oferta de apertura, el mensual abre todo. -->
					<TarjetaPase
						detalles
						@detalles="verIncluye('mensual')"
						:titulo="__('Monthly pass')"
						:precio="m.price_display"
						:cada="__('a month')"
						:incluye="
							m.especial
								? [
										__('Every course, only until {0}').format(m.especial.hasta),
										__('A new project every month'),
									]
								: [
										__('A new project every month'),
										__('{0} courses').format(
											m.comparativa?.cursos_mensual || '',
										),
									]
						"
						:boton="__('Choose the monthly')"
						:href="comprar(mensual)"
					/>
				</div>
				<p class="mt-4 text-[0.875rem] text-ink-gray-6">
					{{ MONEDAS[m.moneda]?.() || MONEDAS.local() }}
					<button
						v-if="m.moneda && !esDelEquipo(userResource.data)"
						type="button"
						class="taar-foco min-h-11 font-bold text-[var(--taar-acento)] underline"
						@click="editando = true"
					>
						{{ __('Change my country') }}
					</button>
				</p>
				<ul class="mt-5">
					<FilaYo
						v-if="enlacesDeAyuda.data?.soporte"
						icono="MessageSquare"
						:titulo="__('Help on WhatsApp')"
						:href="enlacesDeAyuda.data.soporte"
					/>
				</ul>
			</template>
		</div>
	</div>

	<HojaIncluye
		v-if="m && !m.is_member"
		v-model="incluyeAbierto"
		:anual="cual === 'anual'"
		:con-todo="!!m.especial"
		:precio="cual === 'anual' ? m.price_display_anual : m.price_display"
		:href="comprar(cual === 'anual' ? 'anual' : mensual)"
	/>

	<HojaPerfil v-if="m?.moneda && !m.is_member" v-model="editando" />

	<!-- Con PayPal se cancela aquí mismo, y se pregunta antes. -->
	<Hoja v-model="confirmando" :titulo="__('Cancel my pass')">
		<p class="text-[1.0625rem] leading-normal text-ink-gray-8">
			{{
				__(
					'If you cancel, PayPal will not charge you again and you keep your access until {0}.',
				).format(hasta)
			}}
		</p>
		<p
			v-if="cancelar.error"
			class="mt-3 text-[0.9375rem] text-ink-red-6"
			role="alert"
		>
			{{ __('We could not cancel it. Try again in a moment or write to us.') }}
		</p>
		<div class="mt-6 grid gap-2.5">
			<button type="button" class="taar-boton" @click="confirmando = false">
				{{ __('Keep it') }}
			</button>
			<button
				type="button"
				class="taar-boton taar-boton-claro"
				:disabled="cancelar.loading"
				@click="cancelar.submit()"
			>
				{{ __('Yes, cancel it') }}
			</button>
		</div>
	</Hoja>
</template>

<script setup>
import { computed, defineAsyncComponent, onMounted, ref } from 'vue'
import { createResource, LoadingIndicator, usePageMeta } from 'frappe-ui'
import Encabezado from '@/components/Estudio/Encabezado.vue'
import FilaYo from '@/components/Estudio/FilaYo.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import HojaIncluye from '@/components/Estudio/HojaIncluye.vue'
import TarjetaPase from '@/components/Estudio/TarjetaPase.vue'
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/user'
import { enlacesDeAyuda, pedirEnlacesDeAyuda } from '@/utils/ayuda'
import { enumerar, esDelEquipo, membresia, sinCurso } from '@/utils/estudio'
import { estadoDelPase } from '@/utils/pase'

const HojaPerfil = defineAsyncComponent(
	() => import('@/components/Estudio/HojaPerfil.vue'),
)

const { brand } = sessionStore()
const { userResource } = usersStore()
const editando = ref(false)

onMounted(() => {
	membresia.fetch()
	pedirEnlacesDeAyuda()
})

const m = computed(() => membresia.data)
const estado = computed(() => estadoDelPase(m.value))

/** «14 enero 2027» se lee «14 de enero de 2027». */
const hasta = computed(() =>
	(m.value?.period_end || '').replace(
		/^(\d+) (\S+) (\d{4})$/,
		'$1 de $2 de $3',
	),
)
/** Lo que solo trae el anual: «Mascotas y Retratos». Lo dice el servidor. */
const exclusivos = computed(() =>
	enumerar((m.value?.comparativa?.cursos_solo_anual || []).map(sinCurso)),
)

const NOMBRES = {
	mensual: () => __('Monthly pass'),
	anual: () => __('Annual pass'),
	membresia: () => __('Your pass'),
	mes: () => __('A single month'),
	regalo: () => __('Your gift'),
	vitalicio: () => __('Lifetime access'),
}
/** Los precios que enseña la página son los que cobra el checkout. */
const MONEDAS = {
	mxn: () => __('Prices in Mexican pesos, for the country in your profile.'),
	usd: () => __('Prices in US dollars, for the country in your profile.'),
	eur: () => __('Prices in euros, for the country in your profile.'),
	local: () => __('Prices are shown in your local currency at checkout.'),
}
const ETIQUETAS = {
	activo: () => __('Active pass'),
	pendiente: () => __('Payment pending'),
	cancelado: () => __('Canceled'),
	vencido: () => __('Expired pass'),
}
const FECHAS = {
	renueva: () => __('Renews on'),
	vence: () => __('Expires on'),
	termina: () => __('Ends on'),
}
const NOTAS = {
	vitalicio: () => __('You do not have to renew anything.'),
	renovable: () =>
		__('It does not renew by itself. You can renew it at the same price.'),
	gracia: () =>
		__('Your pass already expired. You can still renew it at the same price.'),
	noSeRenueva: () => __('It does not renew by itself.'),
	suscribirse: () =>
		__(
			'Subscribe for {0} a month. Your first payment comes when this one ends.',
		).format(m.value.price_display),
	mora: () =>
		__(
			'Your payment did not go through. You still have access; update your card to keep it.',
		),
	moraPaypal: () =>
		__(
			'Your payment did not go through. You still have access; check your payment method in PayPal to keep it.',
		),
	cancelado: () => __('You keep your access until that day.'),
	canceladoPaypal: () =>
		__(
			'You keep your access until that day. After that you can choose a new pass.',
		),
}

const VOLVER = '?volver=/lms/membresia'
const PORTAL = '/api/method/taar_lms.api.ir_a_portal'
const PAYPAL = 'https://www.paypal.com/myaccount/autopay/'
/** La misma puerta que usa la landing: sabe explicarse si la compra no puede empezar. */
const comprar = (plan) => `/comprar/${plan}${VOLVER}`
const mensual = computed(() => (m.value?.especial ? 'especial' : 'mensual'))

const incluyeAbierto = ref(false)
const cual = ref('anual')
const verIncluye = (pase) => {
	cual.value = pase
	incluyeAbierto.value = true
}

const PRINCIPAL = {
	tarjeta: {
		texto: () => __('Update my card'),
		href: () => `${PORTAL}?paso=tarjeta`,
	},
	paypal: { texto: () => __('Open my PayPal'), href: () => PAYPAL },
	renovar: {
		texto: () => __('Renew my pass'),
		href: () => m.value.renovar + VOLVER,
	},
	suscribirse: { texto: () => __('Subscribe'), href: () => comprar('mensual') },
	reactivar: { texto: () => __('Reactivate my pass'), href: () => PORTAL },
}

const confirmando = ref(false)
const conservas = computed(() =>
	m.value.period_end
		? __('You keep your access until {0}').format(
				hasta.value.replace(/ de \d{4}$/, ''),
			)
		: '',
)
const renglon = (accion) =>
	({
		mejorar: {
			icono: 'CalendarRange',
			titulo: __('Change to the annual pass'),
			detalle:
				m.value.price_display_mejora &&
				__('Adds {0} for {1} a year').format(
					exclusivos.value,
					m.value.price_display_mejora,
				),
			href: `${PORTAL}?mejorar=1`,
		},
		tarjeta: {
			icono: 'CreditCard',
			titulo: __('Change my card'),
			href: `${PORTAL}?paso=tarjeta`,
		},
		recibos: {
			icono: 'ReceiptText',
			titulo: __('See my receipts'),
			href: PORTAL,
		},
		paypal: {
			icono: 'ExternalLink',
			titulo: __('Open my PayPal'),
			detalle: __('That is where you change your account or card'),
			href: PAYPAL,
		},
		cancelar: {
			icono: 'X',
			titulo: __('Cancel my pass'),
			detalle: conservas.value,
			...(m.value.proveedor === 'paypal'
				? { accion: () => (confirmando.value = true) }
				: { href: `${PORTAL}?paso=cancelar` }),
		},
	})[accion]

const cancelar = createResource({
	url: 'taar_lms.paypal_suscripcion.cancelar_mi_suscripcion',
	method: 'POST',
	onSuccess(data) {
		confirmando.value = false
		membresia.setData(data)
	},
})

usePageMeta(() => ({ title: __('Membership'), icon: brand.favicon }))
</script>
