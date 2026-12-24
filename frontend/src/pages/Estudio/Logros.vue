<template>
	<NoPermission v-if="!isLoggedIn" />
	<div v-else class="w-full px-5 pb-10 pt-[1.125rem] sm:px-10 sm:pt-9">
		<div class="mx-auto max-w-[42.5rem] lg:mx-0">
			<Encabezado :titulo="__('Achievements')" :volver="{ name: 'Yo' }" />
			<ListaCertificados
				v-if="userResource.data"
				class="mt-7"
				:persona="userResource.data.name"
			>
				<template #vacio>
					<h2 class="taar-titulo text-[1.625rem]">
						{{ __('Your first certificate goes here') }}
					</h2>
					<p class="mt-3 max-w-md text-[1rem] leading-normal text-ink-gray-6">
						{{ __('You get one when you finish a course.') }}
					</p>
					<router-link
						:to="{ name: 'Courses' }"
						class="taar-boton mt-6 sm:!w-auto sm:!inline-flex"
					>
						{{ __('Go to my courses') }}
					</router-link>
				</template>
			</ListaCertificados>
		</div>
	</div>
</template>

<script setup>
import { usePageMeta } from 'frappe-ui'
import Encabezado from '@/components/Estudio/Encabezado.vue'
import ListaCertificados from '@/components/Estudio/ListaCertificados.vue'
import NoPermission from '@/components/NoPermission.vue'
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/user'

const { brand, isLoggedIn } = sessionStore()
const { userResource } = usersStore()

usePageMeta(() => ({ title: __('Achievements'), icon: brand.favicon }))
</script>
