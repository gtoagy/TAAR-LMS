<template>
	<NoPermission v-if="!isLoggedIn" />
	<div v-else class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="mx-auto max-w-[60rem] lg:mx-0">
			<Encabezado :titulo="__('Achievements')" :volver="{ name: 'Yo' }" />

			<div
				v-if="medallas.loading && !medallas.data"
				class="flex justify-center py-20"
			>
				<LoadingIndicator class="size-5 text-ink-gray-5" />
			</div>
			<p v-else-if="!medallas.data" class="mt-7 text-[1rem] text-ink-gray-6">
				{{ __('We could not load your medals.') }}
				<button
					type="button"
					class="taar-foco min-h-11 font-bold text-[var(--taar-acento)] underline"
					@click="medallas.reload()"
				>
					{{ __('Try again') }}
				</button>
			</p>
			<template v-else>
				<p class="mt-4 text-[1.0625rem] leading-normal text-ink-gray-7">
					<strong v-if="ganadas.length" class="font-bold text-ink-gray-9">
						{{
							ganadas.length === 1
								? __('1 medal.')
								: __('{0} medals.').format(ganadas.length)
						}}
					</strong>
					<template v-else>{{
						__('Each course has its medal. You earn it when you finish it.')
					}}</template>
					<template v-if="ganadas.length && sigue">
						{{ ' ' + __('Up next: {0}.').format(sigue.nombre) }}
					</template>
				</p>

				<ul
					v-if="ganadas.length"
					class="mt-7 grid grid-cols-2 gap-x-[1.125rem] gap-y-6 sm:grid-cols-4 lg:grid-cols-5"
				>
					<li v-for="m in ganadas" :key="m.curso">
						<button
							type="button"
							class="taar-foco block w-full rounded-2xl text-center leading-snug"
							@click="abierta = m"
						>
							<Medalla :medalla="m" class="mx-auto mb-2 w-[86%]" />
							<strong class="block text-[1rem] font-bold text-ink-gray-9">{{
								m.nombre
							}}</strong>
							<span class="block text-[0.875rem] text-ink-gray-6">{{
								delServidor(m.fecha).format('D MMM YYYY')
							}}</span>
						</button>
					</li>
				</ul>

				<template v-if="faltan.length">
					<h2 class="taar-titulo mb-5 mt-11 text-[1.625rem]">
						{{ __('To earn') }}
					</h2>
					<ul
						class="grid grid-cols-3 gap-x-2.5 gap-y-5 sm:grid-cols-5 lg:grid-cols-6 lg:gap-x-[1.125rem]"
					>
						<li v-for="m in faltan" :key="m.curso">
							<router-link
								:to="{ name: 'CourseDetail', params: { courseName: m.curso } }"
								class="taar-foco block rounded-2xl text-center text-[0.875rem] font-bold leading-snug text-ink-gray-9"
							>
								<Medalla :medalla="m" gris class="mx-auto mb-2 w-[86%]" />
								{{ m.nombre }}
							</router-link>
						</li>
					</ul>
				</template>
			</template>

			<!-- Los que ya se dieron siguen aquí. -->
			<ListaCertificados
				v-if="userResource.data"
				:persona="userResource.data.name"
			>
				<template #titulo>
					<h2 class="taar-titulo mb-5 mt-11 text-[1.625rem]">
						{{ __('Certificates') }}
					</h2>
				</template>
			</ListaCertificados>
		</div>
		<MedallaGanada
			v-if="abierta"
			:medalla="abierta"
			en-logros
			@cerrar="abierta = null"
		/>
	</div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { LoadingIndicator, usePageMeta } from 'frappe-ui'
import Encabezado from '@/components/Estudio/Encabezado.vue'
import ListaCertificados from '@/components/Estudio/ListaCertificados.vue'
import Medalla from '@/components/Estudio/Medalla.vue'
import MedallaGanada from '@/components/Estudio/MedallaGanada.vue'
import NoPermission from '@/components/NoPermission.vue'
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/user'
import { delServidor, medallas } from '@/utils/estudio'

const { brand, isLoggedIn } = sessionStore()
const { userResource } = usersStore()

onMounted(() => isLoggedIn && medallas.fetch())
const ganadas = computed(() => medallas.data.ganadas)
const faltan = computed(() => medallas.data.faltan)
/** Solo se anuncia la de un curso que ya es suyo. */
const sigue = computed(() => faltan.value.find((m) => m.inscrito))
const abierta = ref(null)

usePageMeta(() => ({ title: __('Achievements'), icon: brand.favicon }))
</script>
