<!--
	Pagar un destino de pago único (un pedido de materiales `kit/<pedido>` o una
	Gift Card `regalo-N`) con tarjeta, PayPal o Mercado Pago, sin salir de la
	escuela. Es el mismo camino que el modal de la landing (checkout.js), con los
	mismos métodos del servidor (taar_lms.pagos):

	- Tarjeta: el formulario de Stripe incrustado (pagar_con_tarjeta). Al pagar,
	  Stripe vuelve solo a la página que diga el servidor (Mis pedidos).
	- PayPal: su botón (paypal_crear_orden al pulsar, paypal_capturar al aprobar).
	- Mercado Pago: sale a su página (mp_preparar) y vuelve sola.

	Qué métodos hay y las llaves públicas los dice `opciones`.
-->
<template>
	<div class="pago">
		<div v-if="info.loading && !info.data" class="pago-espera">
			<LoadingIndicator class="size-5 text-ink-gray-5" />
		</div>
		<p v-else-if="mensaje" class="pago-error">{{ mensaje }}</p>
		<template v-else-if="metodos.length">
			<div v-if="conPrecio && info.data?.precio" class="pago-precio">
				<span>{{ info.data.producto?.titulo }}</span><b>{{ info.data.precio.texto }}</b>
			</div>
			<div class="pago-metodos" role="group" :aria-label="__('How to pay')">
				<button
					v-for="m in metodos"
					:key="m"
					type="button"
					:aria-pressed="elegido === m"
					@click="elegir(m)"
				>
					{{ m === 'tarjeta' ? __('Card') : NOMBRES[m] }}
				</button>
			</div>
			<p v-if="error" class="pago-error">{{ error }}</p>
			<div v-show="elegido === 'tarjeta'">
				<div v-if="cargando === 'tarjeta'" class="pago-espera">
					<LoadingIndicator class="size-5 text-ink-gray-5" />
				</div>
				<div ref="cajaStripe" class="pago-stripe"></div>
			</div>
			<div v-show="elegido === 'paypal'">
				<p class="pago-ayuda">{{ __('PayPal opens a window to finish; you come back here on your own.') }}</p>
				<div v-if="cargando === 'paypal'" class="pago-espera">
					<LoadingIndicator class="size-5 text-ink-gray-5" />
				</div>
				<div :id="idPaypal"></div>
			</div>
			<div v-show="elegido === 'mercadopago'" class="pago-mp">
				<p class="pago-ayuda">
					{{ __('We take you to Mercado Pago to pay with your account and you come back here on your own.') }}
				</p>
				<button type="button" class="pago-boton" :disabled="cargando === 'mercadopago'" @click="irAMercadoPago">
					{{ cargando === 'mercadopago' ? __('Opening Mercado Pago…') : __('Continue with Mercado Pago') }}
				</button>
			</div>
		</template>
	</div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { LoadingIndicator, call, createResource } from 'frappe-ui'

const props = defineProps({
	destino: { type: String, required: true },
	volver: { type: String, default: '' },
	conPrecio: { type: Boolean, default: false },
})

const NOMBRES = { paypal: 'PayPal', mercadopago: 'Mercado Pago' }
const idPaypal = `pago-paypal-${Math.random().toString(36).slice(2, 8)}`
const elegido = ref('')
const cargando = ref('')
const error = ref('')
const cajaStripe = ref(null)
let checkoutStripe = null
let paypalMontado = false

const info = createResource({
	url: 'taar_lms.pagos.opciones',
	makeParams: () => ({ destino: props.destino, moneda: 'mxn' }),
	auto: true,
	onSuccess(datos) {
		if (datos?.metodos?.length) elegir(datos.metodos[0])
	},
})

const metodos = computed(() => info.data?.metodos || [])
const mensaje = computed(() => {
	if (info.error) return __('We could not open the payment. Try again in a moment.')
	const d = info.data
	if (d?.sin_modal) return __('Online payment is paused right now. Write to us on WhatsApp.')
	if (d?.error) return d.texto || d.titulo || __('This payment can no longer be opened.')
	return ''
})

const cargados = {}
function cargarScript(src) {
	if (!cargados[src]) {
		cargados[src] = new Promise((ok, mal) => {
			const s = document.createElement('script')
			s.src = src
			s.onload = ok
			s.onerror = () => {
				delete cargados[src]
				mal(new Error(src))
			}
			document.head.appendChild(s)
		})
	}
	return cargados[src]
}

function mensajeDe(r) {
	return r?.texto || r?.titulo || __('Something went wrong. Try again or use another method.')
}

async function elegir(m) {
	elegido.value = m
	error.value = ''
	if (m === 'tarjeta' && !checkoutStripe) await montarTarjeta()
	if (m === 'paypal' && !paypalMontado) await montarPaypal()
}

async function montarTarjeta() {
	cargando.value = 'tarjeta'
	try {
		const [r] = await Promise.all([
			call('taar_lms.pagos.pagar_con_tarjeta', { destino: props.destino, volver: props.volver, moneda: 'mxn' }),
			cargarScript('https://js.stripe.com/v3/'),
		])
		if (r?.error || !r?.client_secret) throw new Error(mensajeDe(r))
		const stripe = window.Stripe(info.data.claves.stripe, { locale: 'es-419' })
		const crear = stripe.initEmbeddedCheckout || stripe.createEmbeddedCheckoutPage
		checkoutStripe = await crear.call(stripe, { fetchClientSecret: () => Promise.resolve(r.client_secret) })
		checkoutStripe.mount(cajaStripe.value)
	} catch (e) {
		error.value = e.message || __('We could not open the card form.')
	} finally {
		cargando.value = ''
	}
}

async function montarPaypal() {
	cargando.value = 'paypal'
	try {
		const src =
			'https://www.paypal.com/sdk/js?client-id=' +
			encodeURIComponent(info.data.claves.paypal) +
			'&currency=MXN&intent=capture&components=buttons&disable-funding=card,paylater&locale=es_MX'
		await cargarScript(src)
		await window.paypal
			.Buttons({
				style: { layout: 'horizontal', color: 'gold', shape: 'rect', label: 'pay', height: 48, tagline: false },
				createOrder: async () => {
					const r = await call('taar_lms.pagos.paypal_crear_orden', { destino: props.destino, moneda: 'mxn' })
					if (r?.error || !r?.id) {
						error.value = mensajeDe(r)
						throw new Error(error.value)
					}
					return r.id
				},
				onApprove: async (data, actions) => {
					const r = await call('taar_lms.pagos.paypal_capturar', { orden: data.orderID })
					if (r?.reintentar) return actions.restart()
					if (r?.error) {
						error.value = mensajeDe(r)
						return
					}
					window.location.href = r.url
				},
				onError: () => {
					error.value = __('PayPal could not complete the payment. Try again or use another method.')
				},
			})
			.render('#' + idPaypal)
		paypalMontado = true
	} catch (e) {
		error.value = e.message || __('We could not load PayPal.')
	} finally {
		cargando.value = ''
	}
}

async function irAMercadoPago() {
	cargando.value = 'mercadopago'
	error.value = ''
	try {
		const r = await call('taar_lms.pagos.mp_preparar', { destino: props.destino })
		if (r?.error || !r?.url) throw new Error(mensajeDe(r))
		window.location.href = r.url
	} catch (e) {
		error.value = e.message || __('We could not open Mercado Pago.')
		cargando.value = ''
	}
}

watch(
	() => props.destino,
	() => {
		checkoutStripe?.destroy()
		checkoutStripe = null
		info.reload()
	}
)

onBeforeUnmount(() => checkoutStripe?.destroy())
</script>

<style scoped>
.pago { display: flex; flex-direction: column; gap: 12px; }
.pago-precio { display: flex; justify-content: space-between; gap: 10px; font-size: 14px; padding-bottom: 8px; border-bottom: 1px solid #ededed; }
.pago-espera { display: flex; justify-content: center; padding: 18px 0; }
.pago-metodos { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); grid-auto-flow: column; gap: 8px; }
.pago-metodos button { border: 1px solid #e2e2e2; background: #fff; border-radius: 8px; min-height: 48px; font-size: 13px; font-weight: 500; padding: 4px; color: #0f0f0f; }
.pago-metodos button[aria-pressed='true'] { border-color: #807fec; box-shadow: 0 0 0 1px #807fec; background: #faf9ff; }
.pago-ayuda { margin: 0 0 8px; font-size: 12.5px; color: #7c7c7c; }
.pago-error { margin: 0; font-size: 13px; color: #b3261e; background: #fdeaea; border-radius: 8px; padding: 8px 10px; }
.pago-stripe { min-height: 40px; }
.pago-boton { width: 100%; min-height: 48px; border: 0; border-radius: 8px; background: #0f0f0f; color: #fff; font-weight: 600; font-size: 14px; }
.pago-boton[disabled] { opacity: 0.6; }
</style>
