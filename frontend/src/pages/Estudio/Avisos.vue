<template>
	<div class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="mx-auto max-w-[42.5rem] lg:mx-0">
			<Encabezado :titulo="__('Alerts')" :volver="volver" />
			<InterruptorAvisos class="mt-6" />

			<div
				v-if="notifications.loading && !notifications.data"
				class="flex justify-center py-24"
			>
				<LoadingIndicator class="size-5 text-ink-gray-5" />
			</div>
			<p
				v-else-if="notifications.error"
				class="mt-8 text-[1rem] text-ink-gray-6"
			>
				{{ __('We could not load your alerts.') }}
				<button
					type="button"
					class="taar-foco min-h-11 font-bold text-[var(--taar-acento)] underline"
					@click="notifications.reload()"
				>
					{{ __('Try again') }}
				</button>
			</p>
			<div v-else-if="!grupos.length" class="mt-10 max-w-md">
				<h2 class="taar-titulo text-[1.625rem]">
					{{ __('Nothing new for now') }}
				</h2>
				<p class="mt-3 text-[1rem] leading-normal text-ink-gray-6">
					{{
						__(
							'Here you will see when someone replies to you or a live session is about to start.',
						)
					}}
				</p>
			</div>

			<section v-for="(grupo, i) in grupos" :key="grupo.nombre" class="mt-7">
				<div class="flex min-h-11 items-center justify-between gap-3">
					<h2 class="taar-titulo text-[1.375rem]">{{ grupo.nombre }}</h2>
					<button
						v-if="i === 0 && hayNuevos"
						type="button"
						class="taar-foco min-h-11 text-[0.9375rem] font-bold text-[var(--taar-acento)] underline"
						:disabled="markAllAsRead.loading"
						@click="markAllAsRead.submit()"
					>
						{{ __('Mark as read') }}
					</button>
				</div>
				<ul>
					<li
						v-for="n in grupo.avisos"
						:key="n.name"
						class="border-b border-[var(--taar-linea)]"
					>
						<button
							type="button"
							class="taar-foco flex w-full items-center gap-3.5 py-3.5 text-start text-ink-gray-9"
							@click="abrir(n)"
						>
							<span
								v-if="esDeSesion(n)"
								class="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--taar-suave)] text-[var(--taar-acento)]"
							>
								<Video
									class="size-[1.375rem]"
									:stroke-width="1.7"
									aria-hidden="true"
								/>
							</span>
							<Retrato
								v-else
								class="size-12 text-[1.375rem]"
								:foto="fotoDe(n)"
								:nombre="n.from_user_details?.full_name"
							/>
							<span class="min-w-0 flex-1">
								<!-- eslint-disable-next-line vue/no-v-html -->
								<span
									class="block break-words text-[1rem] leading-snug [&_b]:font-bold [&_strong]:font-bold"
									v-html="asunto(n)"
								/>
								<span class="mt-0.5 block text-[0.875rem] text-ink-gray-6">
									{{ delServidor(n.creation).fromNow() }}
								</span>
							</span>
							<span
								v-if="!n.read"
								class="size-2.5 shrink-0 rounded-full bg-[var(--taar-primary)]"
							>
								<span class="sr-only">{{ __('New') }}</span>
							</span>
						</button>
					</li>
				</ul>
			</section>
			<Dispositivos class="mt-7" />
		</div>
	</div>
</template>

<script setup>
import { computed, inject, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DOMPurify from 'dompurify'
import { LoadingIndicator, usePageMeta } from 'frappe-ui'
import { Video } from 'lucide-vue-next'
import Dispositivos from '@/components/Estudio/Dispositivos.vue'
import Encabezado from '@/components/Estudio/Encabezado.vue'
import InterruptorAvisos from '@/components/Estudio/InterruptorAvisos.vue'
import Retrato from '@/components/Estudio/Retrato.vue'
import {
	markAllAsRead,
	markAsRead,
	notifications,
} from '@/stores/notifications'
import { sessionStore } from '@/stores/session'
import { delServidor } from '@/utils/estudio'
import { enlaceDelSitio, navegarDentro } from '@/utils/avisosPush'

// Los avisos automáticos no los manda una persona: llevan la cara de la escuela.
const LOGO = '/assets/lms/frontend/manifest/apple-icon-180.png'

const dayjs = inject('$dayjs')
const router = useRouter()
const { brand, isLoggedIn } = sessionStore()

// Se llega desde la campana de Inicio o desde Yo: se vuelve a la que era.
const volver = { name: window.history.state?.back === '/' ? 'Home' : 'Yo' }

onMounted(() => {
	if (isLoggedIn) notifications.reload()
	else router.replace({ name: 'Yo' })
})

/** El aviso solo trae letra normal y negritas. */
const asunto = (n) =>
	DOMPurify.sanitize(n.subject || '', {
		ALLOWED_TAGS: ['b', 'strong'],
		ALLOWED_ATTR: [],
	})
const fotoDe = (n) =>
	!n.from_user || n.from_user === 'Administrator'
		? LOGO
		: n.from_user_details?.user_image
const esDeSesion = (n) => /\/en-vivo/.test(n.link || '')
const hayNuevos = computed(() => notifications.data?.some((n) => !n.read))

const grupos = computed(() => {
	const hoy = []
	const semana = []
	const antes = []
	for (const n of notifications.data || []) {
		const cuando = delServidor(n.creation).local()
		if (cuando.isSame(dayjs(), 'day')) hoy.push(n)
		else if (dayjs().diff(cuando, 'day') < 7) semana.push(n)
		else antes.push(n)
	}
	return [
		{ nombre: __('Today'), avisos: hoy },
		{ nombre: __('This week'), avisos: semana },
		{ nombre: __('Earlier'), avisos: antes },
	].filter((g) => g.avisos.length)
})

const abrir = (n) => {
	if (!n.read) markAsRead.submit({ name: n.name })
	const enlace = n.link && enlaceDelSitio(n.link)
	if (enlace && !navegarDentro(router, n.link)) window.location.assign(enlace)
}

usePageMeta(() => ({ title: __('Alerts'), icon: brand.favicon }))
</script>
