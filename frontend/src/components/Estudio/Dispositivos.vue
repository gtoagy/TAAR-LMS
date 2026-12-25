<template>
	<div v-if="aparatos.data?.length">
		<!-- Los aparatos de la cuenta que reciben avisos: para quitar el que ya no se
		     tiene en la mano, y para probar que llegan. -->
		<button
			type="button"
			class="taar-foco min-h-11 text-[0.9375rem] font-bold text-[var(--taar-acento)] underline"
			@click="abierta = true"
		>
			{{ __('Your devices') }}
		</button>
		<Hoja v-model="abierta" :titulo="__('Your devices')">
			<ul>
				<li
					v-for="d in aparatos.data"
					:key="d.name"
					class="flex items-center gap-3.5 border-b border-[var(--taar-linea)] py-2"
				>
					<component
						:is="d.plataforma === 'computadora' ? Monitor : Smartphone"
						class="size-[1.375rem] shrink-0 text-[var(--taar-acento)]"
						:stroke-width="1.7"
						aria-hidden="true"
					/>
					<span class="min-w-0 flex-1">
						<strong class="block text-[1rem] font-bold">{{ d.nombre }}</strong>
						<span class="block text-[0.875rem] leading-snug text-ink-gray-6">
							{{ situacion(d) }}
						</span>
					</span>
					<button
						type="button"
						class="taar-foco min-h-11 text-[0.9375rem] font-bold text-[var(--taar-acento)] underline"
						:disabled="quitando"
						:aria-label="`${__('Remove')} ${d.nombre}`"
						@click="quitar(d)"
					>
						{{ __('Remove') }}
					</button>
				</li>
			</ul>
			<template #pie>
				<button
					type="button"
					class="taar-boton taar-boton-claro"
					:disabled="probando"
					@click="probar"
				>
					{{ __('Send a test notification') }}
				</button>
			</template>
		</Hoja>
	</div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { call, createResource, toast } from 'frappe-ui'
import { Monitor, Smartphone } from 'lucide-vue-next'
import Hoja from '@/components/Estudio/Hoja.vue'
import {
	apagarAvisos,
	configuracionPush,
	endpointLocal,
	estadoPush,
} from '@/utils/avisosPush'
import { delServidor } from '@/utils/estudio'

const METODOS = 'taar_lms.avisos_push'
const abierta = ref(false)
const quitando = ref(false)
const probando = ref(false)

const aparatos = createResource({ url: `${METODOS}.mis_dispositivos` })
const cargar = async () => {
	await aparatos.fetch({ endpoint: await endpointLocal() })
	if (!aparatos.data?.length) abierta.value = false
}
// Encender o apagar el interruptor cambia la lista.
watch(
	[() => configuracionPush.data?.habilitado, estadoPush],
	([si]) => si && cargar().catch(() => {}),
	{ immediate: true },
)

const situacion = (d) => {
	if (d.este) return __('This device')
	if (d.en_pausa) return __('Stopped receiving after several failed attempts')
	return d.ultimo_envio
		? __('Last notification {0}').format(delServidor(d.ultimo_envio).fromNow())
		: __('Ready to receive')
}

const quitar = async (d) => {
	quitando.value = true
	try {
		// Este se apaga con su marca: si no, al volver a abrir se registra solo.
		if (d.este) await apagarAvisos()
		else await call(`${METODOS}.quitar`, { dispositivo: d.name })
		await cargar()
	} catch {
		toast.error(__('The device was not removed.'))
	} finally {
		quitando.value = false
	}
}

const probar = async () => {
	probando.value = true
	try {
		const { enviados } = await call(`${METODOS}.probar`)
		if (enviados) toast.success(__('Test notification sent'))
		else toast.error(__('It could not be delivered'))
	} catch {
		toast.error(__('The test notification was not sent.'))
	} finally {
		probando.value = false
	}
}
</script>
