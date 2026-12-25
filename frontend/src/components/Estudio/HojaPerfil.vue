<template>
	<!-- Editar el perfil propio, en una hoja: la foto, el nombre y lo que se cuenta. -->
	<Hoja v-model="abierta" :titulo="__('Your profile')">
		<form
			id="taar-perfil"
			class="grid gap-5 pt-3"
			novalidate
			@submit.prevent="guardar"
		>
			<FotoDePerfil v-model="datos.user_image" :nombre="datos.first_name" />
			<Campo v-slot="{ id }" :etiqueta="__('First Name')">
				<input
					:id="id"
					v-model="datos.first_name"
					class="taar-campo"
					autocomplete="given-name"
					maxlength="140"
				/>
			</Campo>
			<Campo v-slot="{ id }" :etiqueta="__('Last Name')">
				<input
					:id="id"
					v-model="datos.last_name"
					class="taar-campo"
					autocomplete="family-name"
					maxlength="140"
				/>
			</Campo>
			<Campo v-slot="{ id }" etiqueta="Instagram" opcional>
				<input
					:id="id"
					v-model="datos.instagram"
					class="taar-campo"
					:placeholder="__('@yourusername')"
					autocapitalize="none"
					autocorrect="off"
					spellcheck="false"
				/>
			</Campo>
			<Campo v-slot="{ id }" :etiqueta="__('About you')" opcional>
				<textarea
					:id="id"
					v-model="datos.bio"
					class="taar-campo"
					rows="3"
					:placeholder="__('Tell us what you like to paint')"
				/>
			</Campo>
		</form>
		<template #pie>
			<p v-if="error" role="alert" class="mb-3 text-[0.9375rem] text-ink-red-6">
				{{ error }}
			</p>
			<button
				type="submit"
				form="taar-perfil"
				class="taar-boton"
				:disabled="guardando || !perfil.data"
			>
				{{ guardando ? __('Saving...') : __('Save') }}
			</button>
		</template>
	</Hoja>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { call, createResource, toast } from 'frappe-ui'
import FotoDePerfil from '@/components/Controls/FotoDePerfil.vue'
import Campo from '@/components/Estudio/Campo.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import { usersStore } from '@/stores/user'
import { sanitizeHTML } from '@/utils'
import { bioAHtml, htmlABio } from '@/utils/perfil'

const abierta = defineModel({ type: Boolean })
const emit = defineEmits(['guardado'])
const { userResource } = usersStore()

const datos = reactive({
	user_image: '',
	first_name: '',
	last_name: '',
	instagram: '',
	bio: '',
})
const error = ref('')
const guardando = ref(false)

const perfil = createResource({
	url: 'lms.lms.api.get_profile_details',
	makeParams: () => ({ username: userResource.data?.username }),
	onSuccess(p) {
		for (const campo of Object.keys(datos)) datos[campo] = p[campo] || ''
		datos.bio = htmlABio(p.bio)
	},
	onError() {
		error.value = __('We could not load your profile. Close and try again.')
	},
})
watch(
	abierta,
	(si) => {
		if (!si) return
		error.value = ''
		perfil.fetch()
	},
	{ immediate: true },
)

const guardar = async () => {
	error.value = ''
	if (!datos.first_name.trim()) {
		error.value = __('Write your name.')
		return
	}
	guardando.value = true
	try {
		await call('frappe.client.set_value', {
			doctype: 'User',
			name: userResource.data.name,
			fieldname: {
				user_image: datos.user_image || null,
				first_name: datos.first_name.trim(),
				last_name: datos.last_name.trim(),
				instagram: datos.instagram.trim(),
				bio: sanitizeHTML(bioAHtml(datos.bio)),
			},
		})
		userResource.reload()
		emit('guardado')
		abierta.value = false
		toast.success(__('Your profile was saved'))
	} catch (e) {
		error.value = e?.messages?.[0] || __('The change was not saved.')
	} finally {
		guardando.value = false
	}
}
</script>
