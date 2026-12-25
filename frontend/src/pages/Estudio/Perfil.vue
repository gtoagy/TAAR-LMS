<template>
	<!-- El equipo conserva el perfil de siempre, con sus pestañas de permisos y
	     horarios. Los alumnos ven este: quién es, qué cuenta y sus certificados. -->
	<PerfilDelEquipo v-if="esDelEquipo(yo)" :username="username" />
	<NoPermission v-else-if="!yo" />
	<div v-else class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div v-if="perfil.data" class="mx-auto max-w-[42.5rem] lg:mx-0">
			<header class="flex items-center gap-3.5">
				<button
					type="button"
					class="taar-foco taar-redondo"
					:aria-label="__('Back')"
					@click="volver"
				>
					<ChevronLeft class="size-5" :stroke-width="1.7" aria-hidden="true" />
				</button>
				<Retrato
					class="size-[3.75rem] text-[1.75rem]"
					:foto="perfil.data.user_image"
					:nombre="perfil.data.full_name"
				/>
				<h1 class="taar-titulo min-w-0 flex-1 text-[1.625rem] sm:text-[2rem]">
					{{ perfil.data.full_name }}
				</h1>
				<button
					v-if="esMio"
					type="button"
					class="taar-foco taar-redondo"
					:aria-label="__('Edit my profile')"
					@click="editando = true"
				>
					<Pencil class="size-5" :stroke-width="1.7" aria-hidden="true" />
				</button>
			</header>
			<p
				v-if="bio"
				class="mt-7 whitespace-pre-line text-[1.0625rem] leading-relaxed text-ink-gray-8"
			>
				{{ bio }}
			</p>
			<a
				v-if="instagram"
				:href="instagram"
				target="_blank"
				rel="noopener"
				class="taar-foco mt-3 inline-flex min-h-11 items-center gap-2 text-[1rem] font-bold text-[var(--taar-acento)] underline"
			>
				<Instagram class="size-5" :stroke-width="1.7" aria-hidden="true" />
				Instagram
			</a>
			<ListaCertificados
				:key="perfil.data.name"
				class="mt-8"
				:persona="perfil.data.name"
			/>
		</div>
		<p v-else-if="perfil.error" class="text-[1rem] text-ink-gray-6">
			{{ __('We could not find this profile.') }}
		</p>
		<HojaPerfil v-if="esMio" v-model="editando" @guardado="perfil.reload()" />
	</div>
</template>

<script setup>
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { createResource, usePageMeta } from 'frappe-ui'
import { ChevronLeft, Instagram, Pencil } from 'lucide-vue-next'
import HojaPerfil from '@/components/Estudio/HojaPerfil.vue'
import ListaCertificados from '@/components/Estudio/ListaCertificados.vue'
import Retrato from '@/components/Estudio/Retrato.vue'
import NoPermission from '@/components/NoPermission.vue'
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/user'
import { esDelEquipo } from '@/utils/estudio'
import { enlaceDeInstagram, htmlABio } from '@/utils/perfil'

const PerfilDelEquipo = defineAsyncComponent(
	() => import('@/pages/Profile.vue'),
)

const props = defineProps({ username: { type: String, required: true } })
const route = useRoute()
const router = useRouter()
const { brand } = sessionStore()
const { userResource } = usersStore()

const yo = computed(() => userResource.data)
const esMio = computed(() => yo.value?.username === props.username)
const editando = ref(false)

const perfil = createResource({
	url: 'lms.lms.api.get_profile_details',
	makeParams: () => ({ username: props.username }),
})

watch(
	[() => props.username, yo, () => route.name],
	() => {
		if (!yo.value || esDelEquipo(yo.value)) return
		// Los enlaces viejos a las pestañas del perfil propio.
		const nueva = { ProfileAvisos: 'Avisos', ProfileCertificates: 'Logros' }[
			route.name
		]
		if (nueva && esMio.value) router.replace({ name: nueva })
		else if (perfil.data?.username !== props.username) perfil.fetch()
	},
	{ immediate: true },
)

const bio = computed(() => htmlABio(perfil.data?.bio))
const instagram = computed(() => enlaceDeInstagram(perfil.data?.instagram))
const volver = () =>
	window.history.state?.back ? router.back() : router.push({ name: 'Yo' })

usePageMeta(() => ({
	title: perfil.data?.full_name || __('Profile'),
	icon: brand.favicon,
}))
</script>
