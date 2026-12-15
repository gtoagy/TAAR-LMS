<!--
	Pedir el kit de un curso: la hoja del prototipo aprobado el 12-dic-2026.

	Paso 1, la dirección como la pide Envia: el código postal llena ciudad, estado
	y colonias (taar_lms.envios.consultar_cp); calle, número e interior van aparte.
	Máximo dos columnas. Paso 2, el pago con los tres métodos (PagoMetodos).

	Las cifras salen del servidor: `kits.cotizar` da el envío y el total, y
	`kits.preparar` crea el pedido con sus propios precios al pasar al pago.
-->
<template>
	<Teleport to="body">
		<div v-if="abierto" class="kc-velo" @click.self="cerrar">
			<div class="kc-hoja" role="dialog" aria-modal="true" :aria-label="__('Order the kit')">
				<div class="kc-top">
					<h3>{{ paso === 1 ? __('Where do we send it?') : __('Pay for your kit') }}</h3>
					<button type="button" class="kc-cerrar" :aria-label="__('Close')" @click="cerrar">✕</button>
				</div>
				<div class="kc-pasos" aria-hidden="true"><span class="on"></span><span :class="{ on: paso === 2 }"></span></div>

				<!-- 1. Dirección -->
				<form v-if="paso === 1" class="kc-cuerpo" novalidate @submit.prevent="continuar">
					<div class="kc-fila">
						<div>
							<label for="kc-cp">{{ __('Postal code') }}</label>
							<input id="kc-cp" v-model="f.cp" inputmode="numeric" maxlength="5" placeholder="97000"
								autocomplete="postal-code" @input="cambiaCp" />
							<p v-if="err.cp" class="kc-error">{{ err.cp }}</p>
						</div>
						<div v-if="lugar?.encontrado">
							<label for="kc-ce">{{ __('City and state') }}</label>
							<input id="kc-ce" readonly :value="`${lugar.ciudad}, ${lugar.estado}`" />
						</div>
					</div>
					<p v-if="buscando" class="kc-ayuda">{{ __('Looking up your postal code…') }}</p>
					<p v-else-if="f.cp.length < 5" class="kc-ayuda">{{ __('With your postal code we fill in city, state and neighborhood.') }}</p>

					<template v-if="f.cp.length === 5 && !buscando && lugar">
						<template v-if="!lugar.encontrado">
							<div class="kc-fila">
								<div>
									<label for="kc-ciudad">{{ __('City or municipality') }}</label>
									<input id="kc-ciudad" v-model="f.ciudad" />
									<p v-if="err.ciudad" class="kc-error">{{ err.ciudad }}</p>
								</div>
								<div>
									<label for="kc-estado">{{ __('State') }}</label>
									<select id="kc-estado" v-model="f.estado_mx">
										<option value="">{{ __('Choose…') }}</option>
										<option v-for="e in estados" :key="e">{{ e }}</option>
									</select>
									<p v-if="err.estado_mx" class="kc-error">{{ err.estado_mx }}</p>
								</div>
							</div>
							<p class="kc-ayuda kc-arriba">{{ __("We couldn't find that postal code. Check it or type your city and state.") }}</p>
						</template>
						<div v-if="lugar.encontrado && !otraColonia">
							<label for="kc-colonia">{{ __('Neighborhood (colonia)') }}</label>
							<select id="kc-colonia" v-model="f.colonia">
								<option value="">{{ __('Choose your neighborhood') }}</option>
								<option v-for="c in lugar.colonias" :key="c">{{ c }}</option>
							</select>
							<p v-if="err.colonia" class="kc-error">{{ err.colonia }}</p>
							<button type="button" class="kc-link" @click="otraColonia = true; f.colonia = ''">
								{{ __("My neighborhood isn't listed") }}
							</button>
						</div>
						<div v-else>
							<label for="kc-colonia-t">{{ __('Neighborhood (colonia)') }}</label>
							<input id="kc-colonia-t" v-model="f.colonia" :placeholder="__('Type your neighborhood')" />
							<p v-if="err.colonia" class="kc-error">{{ err.colonia }}</p>
						</div>
						<div class="kc-fila">
							<div>
								<label for="kc-calle">{{ __('Street') }}</label>
								<input id="kc-calle" v-model="f.calle" autocomplete="address-line1" />
								<p v-if="err.calle" class="kc-error">{{ err.calle }}</p>
							</div>
							<div>
								<label for="kc-numero">{{ __('Number') }}</label>
								<input id="kc-numero" v-model="f.numero" />
								<p v-if="err.numero" class="kc-error">{{ err.numero }}</p>
							</div>
						</div>
						<div class="kc-fila">
							<div>
								<label for="kc-interior">{{ __('Apt. or interior (optional)') }}</label>
								<input id="kc-interior" v-model="f.interior" />
							</div>
							<div>
								<label for="kc-ref">{{ __('References (optional)') }}</label>
								<input id="kc-ref" v-model="f.referencias" :placeholder="__('Green gate')" />
							</div>
						</div>
						<div class="kc-fila kc-junta">
							<div>
								<label for="kc-receptor">{{ __('Who receives it') }}</label>
								<input id="kc-receptor" v-model="f.receptor" autocomplete="name" />
								<p v-if="err.receptor" class="kc-error">{{ err.receptor }}</p>
							</div>
							<div>
								<label for="kc-tel">{{ __('Phone (10 digits)') }}</label>
								<input id="kc-tel" v-model="f.telefono" inputmode="tel" autocomplete="tel" />
								<p v-if="err.telefono" class="kc-error">{{ err.telefono }}</p>
							</div>
						</div>
					</template>
					<p v-if="errorServidor" class="kc-error kc-error--caja">{{ errorServidor }}</p>
				</form>

				<!-- 2. Pago -->
				<div v-else class="kc-cuerpo">
					<div class="kc-dir">
						<b>{{ f.receptor }}</b> · {{ f.telefono }}<br />{{ lineaDireccion }}
						<button type="button" class="kc-link" @click="paso = 1">{{ __('Change address') }}</button>
					</div>
					<div class="kc-resumen">
						<div><span>{{ kit.titulo }}</span><span>{{ pesos(cotizacion.subtotal) }}</span></div>
						<div><span>{{ __('Shipping') }}</span><span>{{ envioTexto }}</span></div>
						<div class="kc-total"><span>{{ __('Total') }}</span><span>{{ pesos(total) }}</span></div>
					</div>
					<PagoMetodos :destino="pedido.destino" :volver="volver" />
				</div>

				<div v-if="paso === 1" class="kc-pie">
					<div class="kc-llega">
						<span>{{ __('Shipping') }}: {{ envioPie }}</span>
						<b>{{ __('Arrives {0}').format(llegaTexto) }}</b>
					</div>
					<button type="button" class="kc-boton" :disabled="f.cp.length !== 5 || enviando" @click="continuar">
						{{ enviando ? __('One moment…') : __('Continue to payment') }}
					</button>
				</div>
				<div v-else class="kc-pie">
					<div class="kc-llega"><span>{{ __('Arrives in {0}').format(ciudad) }}</span><b>{{ llegaTexto }}</b></div>
				</div>
			</div>
		</div>
	</Teleport>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { call } from 'frappe-ui'
import PagoMetodos from '@/components/PagoMetodos.vue'
import { pesos, rangoDeLlegada } from '@/utils/kits'

const props = defineProps({
	curso: { type: String, required: true },
	kit: { type: Object, required: true },
	estados: { type: Array, default: () => [] },
	envioIncluido: { type: Boolean, default: false },
	envioPreview: { type: String, default: '' },
	diasMin: { type: Number, default: 5 },
	diasMax: { type: Number, default: 8 },
})
const abierto = defineModel('open', { type: Boolean, default: false })

const paso = ref(1)
const f = reactive({ cp: '', ciudad: '', estado_mx: '', colonia: '', calle: '', numero: '', interior: '', referencias: '', receptor: '', telefono: '' })
const err = reactive({})
const lugar = ref(null)
const buscando = ref(false)
const otraColonia = ref(false)
const enviando = ref(false)
const errorServidor = ref('')
const cotizacion = ref(null)
const pedido = ref(null)

const llegaTexto = computed(() => rangoDeLlegada(props.diasMin, props.diasMax))
const ciudad = computed(() => (lugar.value?.encontrado ? lugar.value.ciudad : f.ciudad))
const envioTexto = computed(() => {
	const o = cotizacion.value?.envio?.[0]
	if (!o || !o.precio) return __('Included')
	return pesos(o.precio)
})
const total = computed(() => cotizacion.value?.envio?.[0]?.total ?? cotizacion.value?.subtotal ?? 0)
// El pie del paso 1: el precio real en cuanto hay cotización para ese CP; antes,
// la tarifa fija si es la que se cobra, o «según tu código postal».
const cotizando = ref(false)
const cotizadoCp = ref('')
const envioPie = computed(() => {
	if (props.envioIncluido) return __('included')
	if (cotizacion.value && cotizadoCp.value === f.cp) return envioTexto.value
	if (cotizando.value) return __('calculating…')
	return props.envioPreview || __('according to your postal code')
})

async function cotizar() {
	const cp = f.cp
	cotizando.value = true
	try {
		const r = await call('taar_lms.kits.cotizar', { articulos: [], cp, curso: props.curso })
		// Si cambió el CP mientras llegaba la respuesta, esta ya no sirve.
		if (cp === f.cp) {
			cotizacion.value = r
			cotizadoCp.value = cp
		}
		return r
	} finally {
		cotizando.value = false
	}
}
const volver = computed(() => window.location.pathname)
const lineaDireccion = computed(() => {
	const interior = f.interior ? ` int. ${f.interior}` : ''
	const estado = lugar.value?.encontrado ? lugar.value.estado : f.estado_mx
	return `${f.calle} ${f.numero}${interior}, col. ${f.colonia}, ${f.cp} ${ciudad.value}, ${estado}`
})

let ultimoCp = ''
async function cambiaCp() {
	f.cp = f.cp.replace(/\D/g, '').slice(0, 5)
	delete err.cp
	if (f.cp.length !== 5 || f.cp === ultimoCp) return
	ultimoCp = f.cp
	buscando.value = true
	otraColonia.value = false
	f.colonia = ''
	try {
		lugar.value = await call('taar_lms.envios.consultar_cp', { cp: f.cp })
		if (lugar.value?.encontrado) {
			f.ciudad = lugar.value.ciudad
			f.estado_mx = lugar.value.estado
			if (lugar.value.colonias.length === 1) f.colonia = lugar.value.colonias[0]
		} else {
			f.ciudad = ''
			f.estado_mx = ''
		}
	} catch {
		lugar.value = { encontrado: false, colonias: [] }
	} finally {
		buscando.value = false
	}
	// El precio del envío a ese CP, para enseñarlo antes de pagar. Si falla, el
	// error sale al continuar, que vuelve a cotizar.
	if (!props.envioIncluido) cotizar().catch(() => {})
}

function validar() {
	Object.keys(err).forEach((k) => delete err[k])
	if (!/^\d{5}$/.test(f.cp)) err.cp = __('The postal code must have 5 digits.')
	if (!f.colonia.trim()) err.colonia = lugar.value?.encontrado && !otraColonia.value ? __('Choose your neighborhood.') : __('Type your neighborhood.')
	if (!f.ciudad.trim()) err.ciudad = __('Type your city or municipality.')
	if (!f.estado_mx) err.estado_mx = __('Choose your state.')
	if (!f.calle.trim()) err.calle = __('Type the street.')
	if (!f.numero.trim()) err.numero = __('Type the number (or S/N).')
	if (!f.receptor.trim()) err.receptor = __('Who receives it?')
	if (f.telefono.replace(/\D/g, '').length !== 10) err.telefono = __('It must have 10 digits: the courier calls if they cannot find the house.')
	return !Object.keys(err).length
}

function mensajeDe(e) {
	const texto = e?.messages?.[0] || e?.message || ''
	return texto.replace(/<[^>]+>/g, '') || __('Something went wrong. Try again.')
}

async function continuar() {
	errorServidor.value = ''
	if (!validar()) return
	enviando.value = true
	try {
		if (!cotizacion.value || cotizadoCp.value !== f.cp) await cotizar()
		const opcion = cotizacion.value.envio?.[0]
		pedido.value = await call('taar_lms.kits.preparar', {
			articulos: [],
			direccion: { ...f, correo: '' },
			envio: opcion.id,
			curso: props.curso,
		})
		paso.value = 2
	} catch (e) {
		errorServidor.value = mensajeDe(e)
	} finally {
		enviando.value = false
	}
}

function cerrar() {
	abierto.value = false
}

watch(abierto, (v) => {
	if (v) {
		paso.value = 1
		errorServidor.value = ''
		setTimeout(() => document.getElementById('kc-cp')?.focus(), 60)
	}
})
</script>

<style scoped>
.kc-velo { position: fixed; inset: 0; z-index: 60; background: rgba(15, 15, 15, 0.42); display: flex; align-items: center; justify-content: center; padding: 20px; }
.kc-hoja { background: #fff; border-radius: 12px; width: 560px; max-width: 100%; max-height: 100%; display: flex; flex-direction: column; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2); color: #0f0f0f; font-size: 14px; }
@media (max-width: 640px) {
	.kc-velo { align-items: flex-end; padding: 0; }
	.kc-hoja { width: 100%; max-height: 92svh; border-radius: 16px 16px 0 0; }
	.kc-junta { grid-template-columns: minmax(0, 1fr) !important; }
}
@media (prefers-reduced-motion: no-preference) { .kc-hoja { animation: kc-sube 0.22s ease-out; } @keyframes kc-sube { from { transform: translateY(16px); opacity: 0; } } }
.kc-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 16px 20px 10px; }
.kc-top h3 { margin: 0; font-size: 16px; font-weight: 600; }
.kc-cerrar { border: 0; background: #f3f3f3; width: 32px; height: 32px; border-radius: 50%; font-size: 15px; }
.kc-pasos { display: flex; gap: 6px; padding: 0 20px 12px; }
.kc-pasos span { flex: 1; height: 3px; border-radius: 3px; background: #e7e7e7; }
.kc-pasos span.on { background: #807fec; }
.kc-cuerpo { padding: 4px 20px 10px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
.kc-fila { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
label { display: block; font-size: 12px; font-weight: 500; color: #525252; margin: 0 0 4px; }
input, select { width: 100%; background: #f3f3f3; border: 1px solid #f3f3f3; border-radius: 8px; min-height: 40px; padding: 0 11px; font-size: 16px; color: #0f0f0f; }
@media (min-width: 641px) { input, select { font-size: 14px; min-height: 38px; } }
input:focus, select:focus { background: #fff; border-color: #807fec; outline: 0; box-shadow: none; }
input[readonly] { color: #525252; }
.kc-ayuda { margin: 0; font-size: 12px; color: #7c7c7c; }
.kc-arriba { margin-top: -6px; }
.kc-error { margin: 4px 0 0; font-size: 12px; color: #c0362c; }
.kc-error--caja { background: #fdeaea; border-radius: 8px; padding: 8px 10px; }
.kc-link { border: 0; background: none; color: #4b3fc4; font-weight: 500; padding: 6px 0 0; font-size: 13px; }
.kc-dir { background: #fafafa; border-radius: 8px; padding: 10px 12px; font-size: 13px; color: #525252; }
.kc-dir b { color: #0f0f0f; font-weight: 600; }
.kc-resumen { display: flex; flex-direction: column; gap: 6px; font-size: 13.5px; }
.kc-resumen div { display: flex; justify-content: space-between; gap: 10px; }
.kc-total { font-weight: 700; font-size: 15px; padding-top: 6px; border-top: 1px solid #ededed; }
.kc-pie { padding: 12px 20px 18px; border-top: 1px solid #ededed; display: flex; flex-direction: column; gap: 10px; }
.kc-llega { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 13px; }
.kc-llega b { font-weight: 600; }
.kc-boton { width: 100%; min-height: 44px; border: 0; border-radius: 8px; background: #807fec; color: #fff; font-weight: 600; font-size: 14px; }
.kc-boton[disabled] { opacity: 0.45; cursor: not-allowed; }
</style>
