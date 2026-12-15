<!--
	«Mis pedidos», la segunda pestaña de la Tienda (prototipo del 12-dic-2026).
	Cada pedido con sus cuatro pasos, la guía y el rastreo, lo que se pagó, la
	dirección y los avisos de la paquetería. Al volver de pagar con tarjeta trae
	`session_id`: el servidor confirma el pago ahí mismo si el aviso de Stripe
	todavía no llega.
-->
<template>
	<div class="mp">
		<h1>{{ __('Store') }}</h1>
		<nav class="mp-tabs">
			<router-link :to="{ name: 'Tienda' }">{{ __('Products') }}</router-link>
			<span class="on">{{ __('My orders') }}</span>
		</nav>

		<div v-if="pedidos.loading && !pedidos.data" class="mp-espera"><LoadingIndicator class="size-5 text-ink-gray-5" /></div>
		<p v-else-if="!lista.length" class="mp-vacio">
			{{ __('You have no orders yet. Your course kit is in the «Materials list» lesson, or in Products.') }}
		</p>
		<article v-for="p in lista" :id="p.referencia" :key="p.referencia" class="mp-pedido" :class="{ resaltado: p.referencia === route.query.pedido }">
			<div class="mp-top">
				<h2>{{ p.titulo }}</h2>
				<span class="mp-tag" :class="{ 'mp-tag--ok': p.paso === 3 }">{{ __(p.pasos[p.paso]) }}</span>
			</div>
			<div class="mp-linea">
				<div v-for="(paso, i) in p.pasos" :key="paso" :class="{ on: i <= p.paso }">{{ __(paso) }}</div>
			</div>
			<p class="mp-dato">
				<template v-if="p.paso < 2">{{ __('Arrives {0}. We will write to you when it ships.').format(rangoDelPedido(p.llega)) }}</template>
				<template v-else-if="p.paso === 2">
					{{ __('Shipped with {0}, tracking number {1}.').format(p.paqueteria || __('the courier'), p.guia) }}
					<a v-if="p.rastreo_url" :href="p.rastreo_url" target="_blank" rel="noopener">{{ __('Track') }}</a>
				</template>
				<template v-else>{{ __('It arrived. Time to paint!') }}</template>
			</p>
			<div class="mp-caja">
				<div class="mp-resumen">
					<div><span>{{ p.titulo }}</span><span>{{ p.subtotal_texto }}</span></div>
					<div><span>{{ __('Shipping') }}</span><span>{{ p.envio_texto === 'Gratis' ? __('Included') : p.envio_texto }}</span></div>
					<div class="mp-total"><span>{{ __('You paid') }}</span><span>{{ p.total_texto }}</span></div>
				</div>
				<div class="mp-dir"><b>{{ p.receptor }}</b><br />{{ p.direccion }}</div>
				<div v-if="p.avisos.length">
					<b class="mp-sub">{{ __('Courier updates') }}</b>
					<ul class="mp-hist">
						<li v-for="(a, i) in p.avisos" :key="i"><span>{{ fechaCorta(a.cuando) }}</span><span>{{ a.texto }}</span></li>
					</ul>
				</div>
			</div>
		</article>
	</div>
</template>

<script setup>
import { computed, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { LoadingIndicator, createResource, usePageMeta } from 'frappe-ui'
import { fechaCorta, rangoDelPedido } from '@/utils/kits'

const route = useRoute()
const pedidos = createResource({
	url: 'taar_lms.kits.mis_pedidos',
	makeParams: () => ({ session_id: route.query.session_id || null }),
	auto: true,
	async onSuccess() {
		if (!route.query.pedido) return
		await nextTick()
		document.getElementById(route.query.pedido)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
	},
})
const lista = computed(() => pedidos.data || [])
usePageMeta(() => ({ title: __('My orders') }))
</script>

<style scoped>
.mp { max-width: 760px; margin: 0 auto; padding: 22px 20px 60px; color: #0f0f0f; font-size: 14px; }
h1 { font-size: 24px; font-weight: 700; margin: 0 0 14px; }
.mp-tabs { display: flex; gap: 18px; border-bottom: 1px solid #ededed; margin: 0 0 18px; }
.mp-tabs > * { padding: 10px 0; font-size: 14px; color: #7c7c7c; border-bottom: 2px solid transparent; margin-bottom: -1px; text-decoration: none; }
.mp-tabs .on { color: #0f0f0f; font-weight: 600; border-color: #0f0f0f; }
.mp-espera { display: flex; justify-content: center; padding: 40px 0; }
.mp-vacio { color: #525252; }
.mp-pedido { border: 1px solid #ededed; border-radius: 10px; padding: 16px; display: flex; flex-direction: column; gap: 12px; margin-bottom: 14px; background: #fff; scroll-margin-top: 16px; }
.mp-pedido.resaltado { border-color: #c9c6f7; }
.mp-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
.mp-top h2 { margin: 0; font-size: 15px; font-weight: 600; }
.mp-tag { display: inline-block; background: #f0edff; color: #4b3fc4; border-radius: 6px; padding: 2px 8px; font-size: 12px; font-weight: 600; }
.mp-tag--ok { background: #e6f6ec; color: #1d7a45; }
.mp-linea { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.mp-linea div { display: flex; flex-direction: column; gap: 6px; font-size: 11.5px; color: #7c7c7c; }
.mp-linea div::before { content: ''; height: 4px; border-radius: 4px; background: #e7e7e7; }
.mp-linea div.on { color: #0f0f0f; font-weight: 500; }
.mp-linea div.on::before { background: #807fec; }
.mp-dato { margin: 0; font-size: 13px; color: #525252; }
.mp-dato a { color: #4b3fc4; font-weight: 500; }
.mp-caja { border-top: 1px solid #ededed; padding-top: 12px; display: flex; flex-direction: column; gap: 10px; }
.mp-resumen { display: flex; flex-direction: column; gap: 6px; font-size: 13.5px; }
.mp-resumen div { display: flex; justify-content: space-between; gap: 10px; }
.mp-total { font-weight: 700; font-size: 15px; padding-top: 6px; border-top: 1px solid #ededed; }
.mp-dir { background: #fafafa; border-radius: 8px; padding: 10px 12px; font-size: 13px; color: #525252; }
.mp-dir b { color: #0f0f0f; font-weight: 600; }
.mp-sub { font-size: 13px; }
.mp-hist { margin: 8px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; font-size: 12.5px; }
.mp-hist li { display: flex; gap: 10px; }
.mp-hist li span:first-child { color: #7c7c7c; width: 110px; flex: none; }
</style>
