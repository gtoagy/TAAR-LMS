<!--
	La Tienda (tablero del 12-dic-2026): pestañas «Productos» y «Mis pedidos».
	Productos = el kit de cada curso (cualquier alumno lo puede pedir) y las Gift
	Cards. Sin botón en el menú por ahora: se llega desde la lección, el correo de
	«va en camino» y la campana.
-->
<template>
	<div class="ti">
		<h1>{{ __('Store') }}</h1>
		<nav class="ti-tabs">
			<span class="on">{{ __('Products') }}</span>
			<router-link :to="{ name: 'MisPedidos' }">{{ __('My orders') }}</router-link>
		</nav>

		<div v-if="catalogoKits.loading && !catalogoKits.data" class="ti-espera"><LoadingIndicator class="size-5 text-ink-gray-5" /></div>
		<template v-else>
			<section v-for="k in kits" :key="k.curso" class="ti-card">
				<img v-if="k.foto" :src="k.foto" :alt="k.titulo" class="ti-foto" />
				<div v-else class="ti-caja" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
				<div class="ti-info">
					<span class="ti-cap">{{ __('Materials kit') }}</span>
					<h2>{{ k.titulo }}</h2>
					<p v-if="k.descripcion">{{ k.descripcion }}</p>
					<div class="ti-precio">
						<b>{{ pesos(k.desde) }}</b>
						<span>{{ catalogoKits.data.envio_incluido ? __('Shipping included anywhere in Mexico') : __('Plus shipping') }}</span>
					</div>
					<div class="ti-acc">
						<button v-if="catalogoKits.data.vendible && !k.agotado" type="button" class="ti-btn" @click="abrirKit(k)">{{ __('Order my kit') }}</button>
						<span v-else class="ti-nota">{{ k.agotado ? __('Out of stock for now.') : __('You can order it very soon.') }}</span>
						<button type="button" class="ti-link" @click="abierto[k.curso] = !abierto[k.curso]">
							{{ abierto[k.curso] ? __('Hide') : __("What's inside") }} ({{ k.piezas }} {{ __('pieces') }})
						</button>
					</div>
					<ul v-if="abierto[k.curso]" class="ti-piezas">
						<li v-for="a in k.articulos" :key="a.articulo">{{ a.cantidad }} × {{ a.nombre }}</li>
					</ul>
				</div>
			</section>

			<section class="ti-card ti-card--regalo">
				<div class="ti-regalo" aria-hidden="true">🎁</div>
				<div class="ti-info">
					<span class="ti-cap">{{ __('Gift Card') }}</span>
					<h2>{{ __('Give the whole school as a gift') }}</h2>
					<p>{{ __('All courses and monthly projects. The person receives a code and activates it whenever they want.') }}</p>
					<div class="ti-meses">
						<button v-for="m in [3, 6, 12]" :key="m" type="button" :aria-pressed="meses === m" @click="meses = m">
							{{ __('{0} months').format(m) }}
						</button>
					</div>
					<div v-if="meses" class="ti-pago">
						<PagoMetodos :destino="`regalo-${meses}`" :volver="'/lms/tienda'" con-precio />
					</div>
				</div>
			</section>
		</template>

		<KitCompra
			v-if="kitElegido"
			v-model:open="comprando"
			:curso="kitElegido.curso"
			:kit="kitElegido"
			:estados="catalogoKits.data?.estados || []"
			:envio-incluido="!!catalogoKits.data?.envio_incluido"
			:envio-preview="''"
			:dias-min="catalogoKits.data?.dias_min || 5"
			:dias-max="catalogoKits.data?.dias_max || 8"
		/>
	</div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { LoadingIndicator, usePageMeta } from 'frappe-ui'
import KitCompra from '@/components/KitCompra.vue'
import PagoMetodos from '@/components/PagoMetodos.vue'
import { catalogoKits, pedirCatalogo, pesos } from '@/utils/kits'

pedirCatalogo()
const kits = computed(() => catalogoKits.data?.kits || [])
const abierto = reactive({})
const kitElegido = ref(null)
const comprando = ref(false)
const meses = ref(0)

function abrirKit(k) {
	kitElegido.value = k
	comprando.value = true
}

usePageMeta(() => ({ title: __('Store') }))
</script>

<style scoped>
.ti { max-width: 760px; margin: 0 auto; padding: 22px 20px 60px; color: #0f0f0f; font-size: 14px; }
h1 { font-size: 24px; font-weight: 700; margin: 0 0 14px; }
.ti-tabs { display: flex; gap: 18px; border-bottom: 1px solid #ededed; margin: 0 0 18px; }
.ti-tabs > * { padding: 10px 0; font-size: 14px; color: #7c7c7c; border-bottom: 2px solid transparent; margin-bottom: -1px; text-decoration: none; }
.ti-tabs .on { color: #0f0f0f; font-weight: 600; border-color: #0f0f0f; }
.ti-espera { display: flex; justify-content: center; padding: 40px 0; }
.ti-card { border: 1px solid #ededed; border-radius: 10px; padding: 16px; display: grid; grid-template-columns: 140px minmax(0, 1fr); gap: 18px; margin-bottom: 14px; background: #fff; }
@media (max-width: 640px) { .ti-card { grid-template-columns: minmax(0, 1fr); } .ti-foto, .ti-caja, .ti-regalo { max-width: 160px; } }
.ti-foto { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 8px; }
.ti-caja { aspect-ratio: 1; border-radius: 8px; background: linear-gradient(160deg, #f6e7cf, #e6c99c); position: relative; overflow: hidden; }
.ti-caja::before { content: ''; position: absolute; inset: 38% 0 auto; height: 14%; background: #d3ab70; }
.ti-caja i { position: absolute; bottom: 12%; width: 14%; height: 44%; border-radius: 3px; }
.ti-caja i:nth-child(1) { left: 16%; background: #f4f1ea; } .ti-caja i:nth-child(2) { left: 36%; background: #2b2b2b; }
.ti-caja i:nth-child(3) { left: 56%; background: #a0522d; } .ti-caja i:nth-child(4) { left: 76%; background: #c9a227; }
.ti-regalo { aspect-ratio: 1; border-radius: 8px; background: #f0edff; display: grid; place-items: center; font-size: 44px; }
.ti-info { display: flex; flex-direction: column; gap: 6px; }
.ti-cap { font-size: 12px; font-weight: 600; color: #7c7c7c; }
.ti-info h2 { margin: 0; font-size: 17px; font-weight: 600; }
.ti-info p { margin: 0; color: #525252; font-size: 13.5px; }
.ti-precio { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; margin-top: 4px; }
.ti-precio b { font-size: 18px; }
.ti-precio span { font-size: 12.5px; color: #7c7c7c; }
.ti-acc { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 6px; }
.ti-btn { background: #807fec; color: #fff; border: 0; border-radius: 8px; font-weight: 600; min-height: 44px; padding: 0 18px; font-size: 14px; }
.ti-link { border: 0; background: none; color: #4b3fc4; font-weight: 500; padding: 6px 0; font-size: 13px; }
.ti-nota { font-size: 13px; color: #7c7c7c; }
.ti-piezas { margin: 4px 0 0; padding: 10px 0 0; list-style: none; border-top: 1px solid #ededed; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 16px; font-size: 12.5px; color: #525252; }
@media (max-width: 640px) { .ti-piezas { grid-template-columns: minmax(0, 1fr); } }
.ti-meses { display: flex; gap: 8px; margin-top: 6px; }
.ti-meses button { flex: 1; border: 1px solid #e2e2e2; background: #fff; border-radius: 8px; min-height: 44px; font-size: 13.5px; font-weight: 500; }
.ti-meses button[aria-pressed='true'] { border-color: #807fec; box-shadow: 0 0 0 1px #807fec; background: #faf9ff; }
.ti-pago { margin-top: 8px; }
</style>
