<template>
	<div
		class="mt-7 lg:mt-9"
		:class="
			siguiente
				? 'max-w-xl border-t border-[var(--taar-linea)] pt-7'
				: 'lg:grid lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-center lg:gap-14'
		"
	>
		<PolaroidGrande
			v-if="!siguiente"
			class="mx-auto mb-9 w-[19rem] max-w-[92%] lg:mb-0 lg:w-full"
			:foto="fotoDeTan"
			:alt="__('Tan in her studio')"
			:giro="-2"
			:cintas="1"
			proporcion="aspect-[3/2]"
		/>

		<div class="min-w-0">
			<span class="taar-etiqueta" :class="{ 'taar-etiqueta-viva': abierta }">
				{{
					abierta
						? __('Live now')
						: puedeModerar && apuntadas
							? cuantas
							: cuantoFalta(sesion)
				}}
			</span>
			<component
				:is="siguiente ? 'h3' : 'h2'"
				class="taar-titulo mt-3.5"
				:class="
					siguiente ? 'text-[1.5rem]' : 'text-[1.875rem] lg:text-[2.625rem]'
				"
			>
				{{ diaDe(sesion) }}
			</component>
			<p class="mt-2 text-[1.0625rem] text-ink-gray-9">
				<strong>{{ horaDe(sesion) }}</strong> {{ zonaDe(sesion) }}
			</p>
			<p
				class="mt-3 whitespace-pre-line text-[1rem] leading-normal text-ink-gray-6"
			>
				{{
					sesion.descripcion ||
					__(
						'We meet to look at how your piece is going and to answer your questions.',
					)
				}}
			</p>

			<div class="mt-5 grid max-w-md gap-2">
				<!-- El botón solo existe si el servidor mandó el enlace: uno que no
				     lleva a ninguna parte se acaba pulsando igual. -->
				<button
					v-if="sesion.entrar"
					type="button"
					class="taar-boton"
					@click="entrar"
				>
					{{ __('Join the session') }}
					<ArrowRight class="size-5" :stroke-width="2" aria-hidden="true" />
				</button>
				<router-link
					v-else-if="!puedeEntrar && !puedeModerar"
					:to="{ name: 'Membresia' }"
					class="taar-boton"
				>
					{{ __('See the membership') }}
				</router-link>

				<!-- Decir que vienes no abre ninguna puerta: quien no lo pulse verá el
				     botón de entrar igual a su hora. -->
				<template
					v-if="haySesionIniciada && puedeEntrar && !abierta && !puedeModerar"
				>
					<button
						v-if="!apuntada"
						type="button"
						class="taar-boton"
						:disabled="apuntarme.loading"
						@click="apuntarse"
					>
						{{ __("I'm going") }}
					</button>
					<div
						v-else
						class="flex min-h-[3.25rem] items-center gap-3 rounded-full bg-[var(--taar-suave)] px-5 text-[1rem] text-ink-gray-9"
					>
						<Check
							class="size-5 shrink-0 text-[var(--taar-acento)]"
							:stroke-width="2.2"
							aria-hidden="true"
						/>
						<strong class="flex-1">{{ __("You're signed up") }}</strong>
						<button
							type="button"
							class="taar-foco min-h-11 font-semibold text-[var(--taar-acento)] underline"
							:disabled="desapuntarme.loading"
							@click="desapuntarse"
						>
							{{ __("I can't make it") }}
						</button>
					</div>

					<!-- Fuera de Apple es un enlace directo a Google Calendar; en Apple
					     se elige, porque el aparato no dice cuál usa. -->
					<Dropdown
						v-if="calendario.opciones"
						:options="calendario.opciones"
						align="center"
					>
						<button type="button" class="taar-foco taar-calendario">
							<CalendarDays
								class="size-5 text-[var(--taar-acento)]"
								:stroke-width="1.7"
								aria-hidden="true"
							/>
							{{ __('Add to my calendar') }}
						</button>
					</Dropdown>
					<a
						v-else
						:href="calendario.href"
						target="_blank"
						rel="noopener"
						class="taar-foco taar-calendario"
					>
						<CalendarDays
							class="size-5 text-[var(--taar-acento)]"
							:stroke-width="1.7"
							aria-hidden="true"
						/>
						{{ __('Add to my calendar') }}
					</a>
				</template>

				<button
					v-if="puedeModerar"
					type="button"
					class="taar-boton"
					:class="{ 'taar-boton-claro': sesion.entrar }"
					@click="editando = true"
				>
					{{ __('Edit the session') }}
				</button>
			</div>

			<ul v-if="puedeModerar" class="mt-4 max-w-md">
				<FilaYo
					v-if="!siguiente"
					icono="Plus"
					:titulo="__('Schedule another session')"
					:accion="() => $emit('programar')"
				/>
				<FilaYo
					icono="X"
					:titulo="__('Cancel this session')"
					:detalle="__('We ask you before deleting it')"
					:accion="() => (confirmando = true)"
				/>
			</ul>

			<!-- Solo a quien ya dijo que viene: el aviso de la última hora es para ella. -->
			<AvisoUnaHoraAntes
				v-if="haySesionIniciada && puedeEntrar && !abierta && apuntada"
				class="max-w-md"
			/>
		</div>

		<ProgramarSesionModal
			v-if="editando"
			v-model="editando"
			:original="sesion"
		/>

		<!-- Se pregunta antes porque esto no se deshace, y porque lo que se borra
		     no está solo aquí: la reunión desaparece con ella. -->
		<Dialog
			v-model:open="confirmando"
			:title="__('Cancel this session?')"
			:actions="[
				{
					label: __('Cancel session'),
					variant: 'solid',
					theme: 'red',
					loading: cancelarSesion.loading,
					onClick: ({ close }) => cancelar(close),
				},
			]"
		>
			<template #default>
				<p class="text-body text-ink-gray-7">
					{{
						sesion.proveedor === 'Google Meet'
							? __(
									'The event is removed from the school Google Calendar too. This cannot be undone.',
								)
							: __(
									'The Zoom meeting is deleted too, so a link someone already saved stops working. This cannot be undone.',
								)
					}}
				</p>
			</template>
		</Dialog>
	</div>
</template>

<script setup>
import { Dialog, Dropdown, createResource, toast } from 'frappe-ui'
import { ArrowRight, CalendarDays, Check } from 'lucide-vue-next'
import { computed, inject, ref, watch } from 'vue'
import AvisoUnaHoraAntes from '@/components/AvisoUnaHoraAntes.vue'
import FilaYo from '@/components/Estudio/FilaYo.vue'
import PolaroidGrande from '@/components/Estudio/PolaroidGrande.vue'
import ProgramarSesionModal from '@/components/ProgramarSesionModal.vue'
import {
	ahora,
	calendarioDeEsteAparato,
	cuantoFalta,
	estaAbierta,
	diaDe,
	horaDe,
	refrescarSesiones,
	sesionesEnVivo,
	zonaDe,
	zonaDelNavegador,
} from '@/utils/envivo'
import fotoDeTan from '@/assets/tan-en-vivo.webp'

defineEmits(['programar'])

const props = defineProps({
	sesion: { type: Object, required: true },
	puedeEntrar: { type: Boolean, default: false },
	// Esconder los botones no es la protección: `editar_sesion()` y
	// `cancelar_sesion()` vuelven a comprobar el rol en el servidor. Aquí solo se
	// evita enseñar algo que no lleva a ninguna parte.
	puedeModerar: { type: Boolean, default: false },
	// Las que vienen detrás de la próxima: misma tarjeta, pero no pueden decir
	// «próxima» todas a la vez.
	siguiente: { type: Boolean, default: false },
})

const abierta = computed(() => estaAbierta(props.sesion, ahora.value))

// Al cruzar la hora hay que volver a preguntar: la respuesta que tenemos se
// pidió cuando todavía no tocaba, así que viene sin enlace por muy abierta que
// esté ahora la sesión.
watch(abierta, (ahoraAbierta) => {
	if (ahoraAbierta && !props.sesion.entrar) refrescarSesiones()
})

const entrar = () => {
	window.open(props.sesion.entrar, '_blank', 'noopener')
}

// El recurso de sesiones se guarda en el navegador, y a un invitado el servidor
// le responde 403 en vez de una respuesta vacía: el `fetch` falla y la tarjeta
// se queda pintada con lo último que hubo. Eso ya enseñaba el título y la hora
// de más, pero «ya estás anotada» es de una persona concreta y no puede quedarse
// en la pantalla de quien viene después en un ordenador prestado.
const usuario = inject('$user', null)
const haySesionIniciada = computed(() => !!usuario?.data)

const calendario = computed(() => calendarioDeEsteAparato(props.sesion))

const apuntada = computed(() => !!props.sesion.apuntada)
const apuntadas = computed(() => props.sesion.apuntadas || 0)

const cuantas = computed(() =>
	apuntadas.value === 1
		? __('1 person is going')
		: __('{0} people are going').format(apuntadas.value),
)

const apuntarme = createResource({ url: 'taar_lms.envivo.apuntarme' })
const desapuntarme = createResource({ url: 'taar_lms.envivo.desapuntarme' })

/**
 * Apunta el resultado en el recurso compartido en vez de volver a pedirlo.
 *
 * Lo que cambia son dos datos que ya vienen en la respuesta, y `refrescarSesiones()`
 * dejaría el botón muerto el viaje entero para enterarse de algo que ya sabemos.
 * Como la tarjeta del inicio mira este mismo objeto, las dos se enteran a la vez.
 */
function anotarEstado(datos) {
	const sesiones = sesionesEnVivo.data
	// Puede ser la próxima o cualquiera de las que vienen detrás.
	const sesion = [sesiones?.proxima, ...(sesiones?.siguientes || [])].find(
		(s) => s?.nombre === props.sesion.nombre,
	)
	if (!sesion) return
	sesion.apuntada = datos.apuntada
	sesion.apuntadas = datos.cuantas
}

function apuntarse() {
	apuntarme.submit(
		{ nombre: props.sesion.nombre, zona: zonaDelNavegador() },
		{
			onSuccess: anotarEstado,
			onError(err) {
				toast.error(
					err.messages?.[0] || err.message || __('You were not signed up.'),
				)
			},
		},
	)
}

function desapuntarse() {
	desapuntarme.submit(
		{ nombre: props.sesion.nombre },
		{
			onSuccess: anotarEstado,
			onError(err) {
				toast.error(
					err.messages?.[0] || err.message || __('You were not signed up.'),
				)
			},
		},
	)
}

const editando = ref(false)
const confirmando = ref(false)

const cancelarSesion = createResource({
	url: 'taar_lms.envivo.cancelar_sesion',
})

function cancelar(close) {
	cancelarSesion.submit(
		{ nombre: props.sesion.nombre },
		{
			onSuccess() {
				refrescarSesiones()
				toast.success(__('Session cancelled.'))
				close()
			},
			onError(err) {
				toast.error(
					err.messages?.[0] ||
						err.message ||
						__('The session was not cancelled.'),
				)
			},
		},
	)
}
</script>

<style>
.taar-calendario {
	display: flex;
	min-height: 3rem;
	width: 100%;
	align-items: center;
	justify-content: center;
	gap: 0.75rem;
	border-radius: 9999px;
	color: var(--ink-gray-9);
	font-size: 1rem;
	font-weight: 700;
}
</style>
