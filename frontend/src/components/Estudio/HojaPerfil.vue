<template>
	<!-- El perfil propio, en una hoja: la foto y el nombre se editan, y el alumno
	     también su país y su celular; el correo no, y el cumpleaños se pone una sola vez. El equipo además tiene su biografía, que
	     sale en la ficha de sus cursos. -->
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
			<template v-if="!delEquipo">
				<Campo v-slot="{ id }" :etiqueta="__('Email')">
					<CampoFijo :id="id" :valor="userResource.data?.email" />
					<p class="mt-2 text-[0.875rem] leading-snug text-ink-gray-6">
						{{ __('You signed up with this email.') }}
						<EscribirASoporte>{{
							__('Write to us to change it')
						}}</EscribirASoporte>
					</p>
				</Campo>
				<!-- Un servidor anterior no manda los países: sin ellos no se pide. -->
				<template v-if="suyo.data?.paises">
					<div>
						<BuscadorDePais
							v-model="contacto.pais"
							:paises="suyo.data.paises"
						/>
						<p class="mt-2 text-[0.875rem] leading-snug text-ink-gray-6">
							{{
								conSuscripcion
									? __(
											'Your subscription keeps the currency you already pay in.',
										)
									: __('The currency of the prices depends on your country.')
							}}
						</p>
					</div>
					<Campo
						v-slot="{ id }"
						etiqueta="WhatsApp"
						opcional
						:ayuda="__('This is where we write to you.')"
					>
						<CampoCelular
							:id="id"
							v-model="contacto.celular"
							:pais="contacto.pais"
							:prefijos="suyo.data.prefijos"
						/>
					</Campo>
				</template>
				<Campo v-if="fijo" v-slot="{ id }" :etiqueta="__('Birthday')">
					<CampoFijo :id="id" :valor="fijo" />
					<p class="mt-2 text-[0.875rem] leading-snug text-ink-gray-6">
						{{ __('Is it wrong?') }}
						<EscribirASoporte>{{ __('Write to us') }}</EscribirASoporte>
					</p>
				</Campo>
				<Campo
					v-else-if="suyo.data"
					v-slot="{ id }"
					:etiqueta="__('Birthday')"
					opcional
					:ayuda="__('Check it carefully: you cannot change it later.')"
				>
					<CampoCumple :id="id" v-model:dia="dia" v-model:mes="mes" />
				</Campo>
			</template>
			<Campo v-else v-slot="{ id }" :etiqueta="__('About you')" opcional>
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
import { computed, reactive, ref, watch } from 'vue'
import { call, createResource, toast } from 'frappe-ui'
import FotoDePerfil from '@/components/Controls/FotoDePerfil.vue'
import Campo from '@/components/Estudio/Campo.vue'
import BuscadorDePais from '@/components/Estudio/Bienvenida/BuscadorDePais.vue'
import CampoCelular from '@/components/Estudio/CampoCelular.vue'
import CampoCumple from '@/components/Estudio/CampoCumple.vue'
import CampoFijo from '@/components/Estudio/CampoFijo.vue'
import EscribirASoporte from '@/components/Estudio/EscribirASoporte.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import { usersStore } from '@/stores/user'
import { sanitizeHTML } from '@/utils'
import { pedirEnlacesDeAyuda } from '@/utils/ayuda'
import { leerCumple, MESES } from '@/utils/bienvenida'
import { catalogo, esDelEquipo, membresia } from '@/utils/estudio'
import { bioAHtml, htmlABio } from '@/utils/perfil'

const abierta = defineModel({ type: Boolean })
const emit = defineEmits(['guardado'])
const { userResource } = usersStore()

const datos = reactive({
	user_image: '',
	first_name: '',
	last_name: '',
	bio: '',
})
const dia = ref('')
const mes = ref('')
const error = ref('')
const guardando = ref(false)

const delEquipo = computed(() => esDelEquipo(userResource.data))
const contacto = reactive({ pais: '', celular: '' })
const suyo = createResource({
	url: 'taar_lms.api.mi_perfil',
	onSuccess(d) {
		contacto.pais = d.pais || ''
		contacto.celular = d.celular || ''
	},
})
/** Paga una suscripción: su moneda no cambia aunque cambie el país. */
const conSuscripcion = computed(() => !!membresia.data?.precio)
const fijo = computed(() => {
	const c = leerCumple(suyo.data?.cumpleanos)
	return c && __('{0} of {1}').format(c.dia, MESES[c.mes - 1])
})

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
		dia.value = mes.value = ''
		perfil.fetch()
		if (delEquipo.value) return
		suyo.fetch()
		pedirEnlacesDeAyuda()
	},
	{ immediate: true },
)

const guardar = async () => {
	error.value = ''
	if (!datos.first_name.trim()) {
		error.value = __('Write your name.')
		return
	}
	if (!dia.value !== !mes.value) {
		error.value = __(
			'Choose the day and the month of your birthday, or leave both empty.',
		)
		return
	}
	const cambio =
		!!suyo.data?.paises &&
		(contacto.pais !== suyo.data.pais || contacto.celular !== suyo.data.celular)
	if (cambio && contacto.celular && contacto.celular.length < 9) {
		error.value = __('That mobile number does not look complete.')
		return
	}
	guardando.value = true
	try {
		if (cambio) {
			const r = await call('taar_lms.api.guardar_contacto', { ...contacto })
			// Los precios van en la moneda del país: lo ya cargado se quedó viejo.
			if (r.pais !== suyo.data.pais)
				for (const precios of [membresia, catalogo])
					if (precios.data) precios.reload()
			Object.assign(contacto, r)
			suyo.setData({ ...suyo.data, ...r })
		}
		if (mes.value) {
			const { cumpleanos } = await call('taar_lms.api.guardar_cumpleanos', {
				cumpleanos: `${mes.value}-${dia.value}`,
			})
			// Ya quedó: si lo de abajo falla, el segundo intento no lo repite.
			dia.value = mes.value = ''
			suyo.setData({ ...suyo.data, cumpleanos })
		}
		await call('frappe.client.set_value', {
			doctype: 'User',
			name: userResource.data.name,
			fieldname: {
				user_image: datos.user_image || null,
				first_name: datos.first_name.trim(),
				last_name: datos.last_name.trim(),
				...(delEquipo.value && { bio: sanitizeHTML(bioAHtml(datos.bio)) }),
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
