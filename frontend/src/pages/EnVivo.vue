<template>
	<div class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="mx-auto max-w-[60rem] lg:mx-0">
			<Encabezado :titulo="__('Live')" :volver="{ name: 'Proyecto' }" />

			<div
				v-if="sesionesEnVivo.loading && !sesionesEnVivo.data"
				class="flex justify-center py-24"
			>
				<LoadingIndicator class="size-5 text-ink-gray-5" />
			</div>

			<template v-else>
				<ProximaSesion
					v-if="proxima"
					:sesion="proxima"
					:puedeEntrar="datos.puede_entrar"
					:puedeModerar="esModerador"
					@programar="programando = true"
				/>

				<!-- Sin fecha la pantalla no se queda muda: se dice dónde se avisa. -->
				<div v-else class="mt-8 max-w-md">
					<h2 class="taar-titulo text-[1.875rem]">
						{{ __('There is no session scheduled right now.') }}
					</h2>
					<p class="mt-3 text-[1.0625rem] leading-normal text-ink-gray-6">
						{{ __('The next one will show up here, and we will email you.') }}
					</p>
					<button
						v-if="esModerador"
						type="button"
						class="taar-boton mt-6"
						@click="programando = true"
					>
						{{ __('Schedule a live session') }}
					</button>
				</div>

				<section v-if="siguientes.length" class="mt-12">
					<h2 class="taar-titulo text-[1.5rem]">{{ __('Coming up later') }}</h2>
					<ProximaSesion
						v-for="sesion in siguientes"
						:key="sesion.nombre"
						:sesion="sesion"
						:puedeEntrar="datos.puede_entrar"
						:puedeModerar="esModerador"
						siguiente
					/>
				</section>
			</template>
		</div>
	</div>

	<ProgramarSesionModal v-if="programando" v-model="programando" />
</template>

<script setup>
import { computed, inject, onMounted, ref } from 'vue'
import { LoadingIndicator, usePageMeta } from 'frappe-ui'
import Encabezado from '@/components/Estudio/Encabezado.vue'
import ProgramarSesionModal from '@/components/ProgramarSesionModal.vue'
import ProximaSesion from '@/components/ProximaSesion.vue'
import { sessionStore } from '@/stores/session'
import { pedirSesiones, sesionesEnVivo } from '@/utils/envivo'

const { brand } = sessionStore()
const user = inject('$user')
const programando = ref(false)

// Lo decide el servidor con el mismo criterio con el que luego deja programar,
// editar y cancelar: Moderator o System Manager. Esconder los botones no es la
// protección: los endpoints vuelven a comprobarlo.
const esModerador = computed(
	() => !!(sesionesEnVivo.data?.puede_moderar ?? user.data?.is_moderator),
)

onMounted(() => pedirSesiones())

const datos = computed(() => sesionesEnVivo.data || {})
const proxima = computed(() => datos.value.proxima)
const siguientes = computed(() => datos.value.siguientes || [])

usePageMeta(() => ({ title: __('Live'), icon: brand.favicon }))
</script>
