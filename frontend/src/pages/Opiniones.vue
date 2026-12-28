<template>
	<div class="h-full">
		<!-- En el móvil sobra: la barra superior ya dice dónde está. -->
		<header
			v-if="!titulo"
			class="sticky top-0 z-10 flex items-center justify-between border-b bg-surface-base px-3 py-2.5 sm:px-5"
		>
			<Breadcrumbs
				class="h-7"
				:items="[{ label: __('Opinions'), route: { name: 'Opiniones' } }]"
			/>
		</header>
		<NoPermission v-if="!isLoggedIn || (user.data && !puedeVer)" />
		<div v-else class="p-4 sm:p-5">
			<div class="mx-auto max-w-3xl">
				<h1 v-if="!titulo" class="text-title font-semibold text-ink-gray-9">
					{{ __('Opinions') }}
				</h1>
				<p class="mt-1 text-body text-ink-gray-7">
					{{
						__(
							'What students tell us about the platform. Only the team sees it.',
						)
					}}
				</p>

				<div v-if="!lista.data" class="mt-10 flex justify-center">
					<LoadingIndicator
						v-if="!lista.error"
						class="size-5 text-ink-gray-5"
					/>
					<Button v-else @click="lista.reload()">{{ __('Try again') }}</Button>
				</div>
				<p
					v-else-if="!lista.data.length"
					class="mt-10 text-center text-body text-ink-gray-6"
				>
					{{ __('Nobody has told us anything yet.') }}
				</p>
				<template v-else>
					<div class="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
						<button
							v-for="f in filtros"
							:key="f.valor"
							type="button"
							:aria-pressed="elegido === f.valor"
							class="taar-foco flex min-h-11 items-center justify-center gap-2 rounded-full border px-3 text-[0.9375rem] font-bold"
							:class="
								elegido === f.valor
									? 'border-[var(--ink-gray-9)] bg-[var(--ink-gray-9)] text-[var(--surface-base)]'
									: 'border-[var(--taar-trazo)] text-ink-gray-9'
							"
							@click="elegido = f.valor"
						>
							{{ f.texto }}
							<span class="font-medium tabular-nums">{{ f.cuantas }}</span>
						</button>
					</div>
					<ul class="mt-4">
						<li
							v-for="o in visibles"
							:key="o.id"
							class="flex gap-3.5 border-b border-[var(--taar-linea)] py-4"
						>
							<Carita :boca="bocaDe(o.animo)" class="size-9 shrink-0" />
							<div class="min-w-0 flex-1">
								<p class="text-[1rem] leading-snug text-ink-gray-9">
									<strong class="font-bold">{{ o.nombre }}</strong>
									<span class="text-ink-gray-6">
										· {{ o.animo }} · {{ fecha(o.fecha) }}
									</span>
								</p>
								<p
									v-if="o.texto"
									class="mt-1 whitespace-pre-line break-words text-[1rem] leading-normal text-ink-gray-8"
								>
									{{ o.texto }}
								</p>
							</div>
						</li>
					</ul>
				</template>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed, inject, ref, watch } from 'vue'
import {
	Breadcrumbs,
	Button,
	createResource,
	LoadingIndicator,
	usePageMeta,
} from 'frappe-ui'
import Carita from '@/components/Estudio/Carita.vue'
import NoPermission from '@/components/NoPermission.vue'
import { sessionStore } from '@/stores/session'
import { delServidor } from '@/utils/estudio'
import { useTituloMovil } from '@/utils/navegacionMovil'
import { ANIMOS } from '@/utils/opiniones'

const user = inject('$user')
const { brand, isLoggedIn } = sessionStore()
const { titulo } = useTituloMovil()
const puedeVer = computed(
	() => !!(user.data?.is_moderator || user.data?.is_system_manager),
)

const lista = createResource({ url: 'taar_lms.opiniones.lista' })
watch(puedeVer, (si) => si && lista.fetch(), { immediate: true })

const elegido = ref('')
const de = (valor) => lista.data.filter((o) => !valor || o.animo === valor)
const visibles = computed(() => de(elegido.value))
const filtros = computed(() =>
	[
		{ valor: '', texto: __('All opinions') },
		...ANIMOS.map(({ valor }) => ({ valor, texto: valor })),
	].map((f) => ({ ...f, cuantas: de(f.valor).length })),
)
const bocaDe = (animo) => ANIMOS.find((a) => a.valor === animo)?.boca || ''
const fecha = (f) => delServidor(f).format('D MMM YYYY')

usePageMeta(() => ({ title: __('Opinions'), icon: brand.favicon }))
</script>
