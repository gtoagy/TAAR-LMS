<template>
	<NoPermission v-if="!isLoggedIn" />
	<div v-else class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="mx-auto max-w-[60rem] lg:mx-0">
			<Encabezado :titulo="__('Your pieces')" :volver="{ name: 'Yo' }" />

			<div
				v-if="misObras.loading && !misObras.data"
				class="flex justify-center py-20"
			>
				<LoadingIndicator class="size-5 text-ink-gray-5" />
			</div>
			<p v-else-if="misObras.error" class="mt-6 text-[1rem] text-ink-gray-6">
				{{ __('We could not load your pieces.') }}
				<button
					type="button"
					class="taar-foco min-h-11 font-bold text-[var(--taar-acento)] underline"
					@click="misObras.reload()"
				>
					{{ __('Try again') }}
				</button>
			</p>

			<!-- La pared vacía: el lugar de la primera obra. -->
			<div
				v-else-if="!obras.length"
				class="mx-auto mt-9 max-w-sm text-center lg:mx-0"
			>
				<Polaroid
					class="mx-auto w-[13.75rem]"
					:portada="enCurso?.portada || PORTADA_VACIA"
					:boceto="!!enCurso"
					:giro="-2.2"
				/>
				<h2 class="taar-titulo mt-8 text-[1.625rem]">
					{{ __('Your first piece goes here') }}
				</h2>
				<p class="mt-3 text-[1rem] leading-normal text-ink-gray-6">
					{{
						enCurso
							? __('Finish your project to hang it on your wall.')
							: __('Finish your course to hang it on your wall.')
					}}
				</p>
				<router-link
					:to="{ name: enCurso ? 'Proyecto' : 'Courses' }"
					class="taar-boton mt-5"
				>
					{{
						enCurso?.hechos || !enCurso ? __('Keep painting') : __('Go paint')
					}}
				</router-link>
			</div>

			<ul
				v-else
				class="mt-9 grid grid-cols-2 gap-x-[1.125rem] gap-y-7 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-7"
			>
				<li v-for="(obra, i) in obras" :key="obra.id">
					<Polaroid
						:foto="obra.foto"
						:portada="obra.portada"
						:giro="GIROS[i % GIROS.length]"
						:ruta="rutaDeLeccion(obra.curso, obra.numero)"
					>
						<strong
							class="mt-2 block text-[0.9375rem] font-bold leading-tight"
							>{{ obra.titulo }}</strong
						>
						<span
							v-if="obra.entregada"
							class="mt-0.5 block text-[0.8125rem] font-medium text-[#4c595f]"
						>
							{{ mesDe(obra.fecha) }}
						</span>
						<span
							v-else
							class="mt-0.5 flex items-center gap-1.5 text-[0.8125rem] font-bold text-[#4b4ac0]"
						>
							<Camera class="size-[0.9375rem]" aria-hidden="true" />
							{{ __('Upload your photo') }}
						</span>
					</Polaroid>
				</li>
				<li v-if="enCurso">
					<router-link
						:to="{ name: 'Proyecto' }"
						class="taar-foco flex h-full min-h-[12.5rem] flex-col items-center justify-center gap-2.5 border-2 border-dashed border-[var(--taar-trazo)] p-3 text-center text-ink-gray-9"
					>
						<span
							class="flex flex-wrap justify-center gap-[3px]"
							aria-hidden="true"
						>
							<Mancha
								v-for="n in enCurso.pasos"
								:key="n"
								:orden="n - 1"
								:estado="
									n <= enCurso.hechos
										? 'hecho'
										: n === enCurso.hechos + 1
											? 'actual'
											: 'pendiente'
								"
								:lado="15"
								mini
							/>
						</span>
						<strong class="text-[0.9375rem] font-bold leading-tight">{{
							enCurso.titulo
						}}</strong>
						<span class="text-[0.8125rem] text-ink-gray-6">
							{{ __('{0} of {1} steps').format(enCurso.hechos, enCurso.pasos) }}
						</span>
					</router-link>
				</li>
			</ul>
		</div>
	</div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { LoadingIndicator, usePageMeta } from 'frappe-ui'
import { Camera } from 'lucide-vue-next'
import Encabezado from '@/components/Estudio/Encabezado.vue'
import Mancha from '@/components/Estudio/Mancha.vue'
import Polaroid from '@/components/Estudio/Polaroid.vue'
import NoPermission from '@/components/NoPermission.vue'
import { sessionStore } from '@/stores/session'
import { mesDe, misObras, rutaDeLeccion } from '@/utils/estudio'

const GIROS = [-1.6, 1.4, 1.2, -1.2, 1.7]
const PORTADA_VACIA =
	'data:image/svg+xml,' +
	encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#f1eee1"/></svg>',
	)

const { brand, isLoggedIn } = sessionStore()
onMounted(() => isLoggedIn && misObras.fetch())

const obras = computed(() => misObras.data?.obras || [])
const enCurso = computed(() => misObras.data?.en_curso)

usePageMeta(() => ({ title: __('Your pieces'), icon: brand.favicon }))
</script>
