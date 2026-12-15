<!--
	El bloque del kit en la lección de materiales (prototipo del 12-dic-2026).

	Sale solo en la lección que el TAAR Kit tiene como «Lección de materiales».
	Sin pedido: «Pídelo armado» con el precio, «Pedir mi kit» y «Qué trae».
	Con pedido: su estado en cuatro pasos (Pagado · Armando tu caja · En camino ·
	Entregado), en lugar del botón.
-->
<template>
	<section v-if="kit && datos.data?.pedido" class="kl kl-estado" :aria-label="__('Your order')">
		<div class="kl-estado-top">
			<h3>{{ __('Your materials kit') }}</h3>
			<span class="kl-tag" :class="{ 'kl-tag--ok': pedido.paso === 3 }">{{ __(pedido.pasos[pedido.paso]) }}</span>
		</div>
		<div class="kl-linea">
			<div v-for="(p, i) in pedido.pasos" :key="p" :class="{ on: i <= pedido.paso }">{{ __(p) }}</div>
		</div>
		<p class="kl-dato">
			<template v-if="pedido.paso < 2">{{ __('Arrives {0}. We will write to you when it ships.').format(rangoDelPedido(pedido.llega)) }}</template>
			<template v-else-if="pedido.paso === 2">
				{{ __('Shipped with {0}, tracking number {1}.').format(pedido.paqueteria || __('the courier'), pedido.guia) }}
				<a v-if="pedido.rastreo_url" :href="pedido.rastreo_url" target="_blank" rel="noopener">{{ __('Track') }}</a>
			</template>
			<template v-else>{{ __('It arrived. Time to paint!') }}</template>
		</p>
		<div>
			<router-link :to="{ name: 'MisPedidos', query: { pedido: pedido.referencia } }" class="kl-btn2">
				{{ __('See my order') }}
			</router-link>
		</div>
	</section>

	<section v-else-if="kit" class="kl" :aria-label="__('Materials kit')">
		<img v-if="kit.foto" :src="kit.foto" :alt="kit.titulo" class="kl-foto" />
		<div v-else class="kl-caja" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
		<div>
			<h3>{{ __('Get it ready-made') }}</h3>
			<p>{{ __('Everything on this list, in a box delivered to your home.') }}</p>
			<div class="kl-precio">
				<b>{{ pesos(kit.desde) }}</b>
				<span>{{
					datos.data.envio_incluido
						? __('Shipping included anywhere in Mexico')
						: datos.data.envio_texto
							? __('Plus shipping: {0}').format(datos.data.envio_texto)
							: __('Plus shipping, according to your postal code')
				}}</span>
			</div>
		</div>
		<div class="kl-acciones">
			<button v-if="datos.data.vendible && !kit.agotado" type="button" class="kl-btn" @click="comprar = true">
				{{ __('Order my kit') }}
			</button>
			<span v-else class="kl-nota">{{ kit.agotado ? __('Out of stock for now.') : __('You can order it very soon.') }}</span>
			<button type="button" class="kl-link" :aria-expanded="verPiezas" @click="verPiezas = !verPiezas">
				{{ verPiezas ? __('Hide') : __("What's inside") }} ({{ kit.piezas }} {{ __('pieces') }})
			</button>
		</div>
		<ul v-if="verPiezas" class="kl-piezas">
			<li v-for="a in kit.articulos" :key="a.articulo">{{ a.cantidad }} × {{ a.nombre }}</li>
		</ul>
		<KitCompra
			v-model:open="comprar"
			:curso="kit.curso"
			:kit="kit"
			:estados="datos.data.estados || []"
			:envio-incluido="!!datos.data.envio_incluido"
			:envio-preview="datos.data.envio_texto"
			:dias-min="datos.data.dias_min"
			:dias-max="datos.data.dias_max"
		/>
	</section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { createResource } from 'frappe-ui'
import KitCompra from '@/components/KitCompra.vue'
import { pesos, rangoDelPedido } from '@/utils/kits'

const props = defineProps({ leccion: { type: String, required: true } })
const comprar = ref(false)
const verPiezas = ref(false)

const datos = createResource({
	url: 'taar_lms.kits.kit_de_leccion',
	makeParams: () => ({ leccion: props.leccion }),
	auto: true,
})
const kit = computed(() => datos.data?.kit || null)
const pedido = computed(() => datos.data?.pedido || null)
watch(() => props.leccion, () => datos.reload())
</script>

<style scoped>
.kl { border: 1px solid #ededed; border-radius: 10px; padding: 16px; display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 16px; align-items: center; margin: 24px 0 4px; background: #fff; color: #0f0f0f; font-size: 14px; }
@media (max-width: 640px) { .kl { grid-template-columns: 84px minmax(0, 1fr); gap: 12px; padding: 14px; } }
.kl h3 { margin: 0; font-size: 15px; font-weight: 600; }
.kl p { margin: 3px 0 0; color: #525252; font-size: 13px; }
.kl-foto { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 8px; }
.kl-caja { aspect-ratio: 1; border-radius: 8px; background: linear-gradient(160deg, #f6e7cf, #e6c99c); position: relative; overflow: hidden; }
.kl-caja::before { content: ''; position: absolute; inset: 38% 0 auto; height: 14%; background: #d3ab70; }
.kl-caja i { position: absolute; bottom: 12%; width: 14%; height: 44%; border-radius: 3px; }
.kl-caja i:nth-child(1) { left: 16%; background: #f4f1ea; } .kl-caja i:nth-child(2) { left: 36%; background: #2b2b2b; }
.kl-caja i:nth-child(3) { left: 56%; background: #a0522d; } .kl-caja i:nth-child(4) { left: 76%; background: #c9a227; }
.kl-precio { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; margin-top: 8px; }
.kl-precio b { font-size: 17px; }
.kl-precio span { font-size: 12.5px; color: #7c7c7c; }
.kl-acciones { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.kl-btn { display: inline-flex; align-items: center; justify-content: center; background: #807fec; color: #fff; border: 0; border-radius: 8px; font-weight: 600; min-height: 44px; padding: 0 18px; font-size: 14px; }
.kl-btn2 { display: inline-flex; align-items: center; justify-content: center; background: #fff; border: 1px solid #e2e2e2; border-radius: 8px; min-height: 40px; padding: 0 14px; font-size: 13px; font-weight: 500; color: #0f0f0f; text-decoration: none; }
.kl-link { border: 0; background: none; color: #4b3fc4; font-weight: 500; padding: 6px 0; font-size: 13px; }
.kl-nota { font-size: 13px; color: #7c7c7c; }
.kl-piezas { grid-column: 1 / -1; margin: 0; padding: 10px 0 0; list-style: none; border-top: 1px solid #ededed; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 16px; font-size: 12.5px; color: #525252; }
@media (max-width: 640px) { .kl-piezas { grid-template-columns: minmax(0, 1fr); } }
.kl-estado { display: flex; flex-direction: column; gap: 12px; align-items: stretch; }
.kl-estado-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
.kl-tag { display: inline-block; background: #f0edff; color: #4b3fc4; border-radius: 6px; padding: 2px 8px; font-size: 12px; font-weight: 600; }
.kl-tag--ok { background: #e6f6ec; color: #1d7a45; }
.kl-linea { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.kl-linea div { display: flex; flex-direction: column; gap: 6px; font-size: 11.5px; color: #7c7c7c; }
.kl-linea div::before { content: ''; height: 4px; border-radius: 4px; background: #e7e7e7; }
.kl-linea div.on { color: #0f0f0f; font-weight: 500; }
.kl-linea div.on::before { background: #807fec; }
.kl-dato a { color: #4b3fc4; font-weight: 500; }
</style>
