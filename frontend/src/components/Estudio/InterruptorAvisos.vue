<template>
	<!-- Los avisos con la app cerrada, en el aparato que tiene en la mano. -->
	<div v-if="visible" class="taar-tarjeta flex items-center gap-3.5 px-4 py-3">
		<Bell
			class="size-[1.375rem] shrink-0 text-[var(--taar-acento)]"
			:stroke-width="1.7"
			aria-hidden="true"
		/>
		<span class="min-w-0 flex-1">
			<strong :id="id" class="block text-[1rem] font-bold text-ink-gray-9">
				{{
					isMobile ? __('Alerts on this phone') : __('Alerts on this computer')
				}}
			</strong>
			<span
				v-if="detalle"
				class="mt-0.5 block text-[0.875rem] leading-snug text-ink-gray-6"
			>
				{{ detalle }}
			</span>
		</span>
		<button
			v-if="estadoPush === 'falta-instalar'"
			type="button"
			class="taar-foco min-h-11 text-[0.9375rem] font-bold text-[var(--taar-acento)] underline"
			@click="guiaInstalarAbierta = true"
		>
			{{ __('See how') }}
		</button>
		<button
			v-else-if="estadoPush !== 'negado'"
			type="button"
			role="switch"
			:aria-checked="encendido"
			:aria-labelledby="id"
			:disabled="cambiando"
			class="taar-foco relative h-[1.875rem] w-[3.125rem] shrink-0 rounded-full transition-colors before:absolute before:-inset-2 before:content-[''] disabled:opacity-60"
			:class="encendido ? 'bg-[var(--taar-primary)]' : 'bg-[#8a9296]'"
			@click="cambiar"
		>
			<span
				class="absolute start-[0.1875rem] top-[0.1875rem] size-6 rounded-full bg-white transition-transform motion-reduce:transition-none"
				:class="{ 'translate-x-5': encendido }"
			/>
		</button>
	</div>
</template>

<script setup>
import { computed, onMounted, ref, useId } from 'vue'
import { call, toast } from 'frappe-ui'
import { Bell } from 'lucide-vue-next'
import { guiaInstalarAbierta } from '@/utils/appInstalable'
import { useScreenSize } from '@/utils/composables'
import {
	activarAvisos,
	apagarAvisos,
	configuracionPush,
	estadoPush,
	refrescarEstadoPush,
} from '@/utils/avisosPush'

const id = useId()
const { isMobile } = useScreenSize()
const cambiando = ref(false)

const visible = computed(
	() => !['sin-configurar', 'no-soportado'].includes(estadoPush.value),
)
// Quien los silenció desde el perfil de antes los ve apagados aquí.
const encendido = computed(
	() => estadoPush.value === 'activos' && !configuracionPush.data?.silenciado,
)
const detalle = computed(
	() =>
		({
			negado: __(
				'They are blocked. Allow them in your phone or browser settings.',
			),
			'falta-instalar': __('On iPhone they arrive with the app installed.'),
		})[estadoPush.value] || '',
)

onMounted(() => refrescarEstadoPush())

const cambiar = async () => {
	cambiando.value = true
	try {
		if (encendido.value) {
			await apagarAvisos()
			return
		}
		// El permiso, lo primero: Safari solo lo enseña dentro del toque.
		const estado = await activarAvisos()
		if (configuracionPush.data?.silenciado) {
			await call('taar_lms.avisos_push.silenciar', { silenciado: false })
			await configuracionPush.fetch()
		}
		if (estado === 'con-permiso')
			toast.error(
				__('This device could not be registered. Try again in a moment.'),
			)
	} catch {
		toast.error(__('The change was not saved.'))
	} finally {
		cambiando.value = false
	}
}
</script>
