<template>
	<!-- El asistente de bienvenida, a pantalla completa.

	     No se puede cerrar: quien acaba de pagar tiene que salir de aquí con su
	     contraseña puesta. Si cierra la pestaña le vuelve a salir al entrar,
	     porque lo que decide si aparece vive en el servidor. -->
	<Teleport to="body">
		<section
			v-if="show"
			ref="pantalla"
			role="dialog"
			aria-modal="true"
			aria-labelledby="taar-bienvenida"
			class="taar-bajo-borde fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-surface-base text-ink-gray-9"
		>
			<div v-if="cargando" class="grid min-h-full place-items-center">
				<LoadingIndicator class="size-6 text-ink-gray-5" />
			</div>

			<!-- El pago todavía no se confirma: OXXO y transferencia tardan horas. -->
			<div v-else-if="estado === 'pago_pendiente'" class="taar-hoja">
				<img :src="logo" alt="TanArtistic" class="taar-logo w-32 self-start" />
				<main class="my-auto py-8">
					<span class="relative mb-6 block size-[6.5rem]">
						<Mancha :orden="3" estado="hecho" :lado="104" mini />
						<Clock
							aria-hidden="true"
							class="absolute inset-0 m-auto size-11 text-[#07181f]"
							:stroke-width="1.8"
						/>
					</span>
					<h1 id="taar-bienvenida" class="taar-titulo taar-grande">
						{{ __('Your payment is on its way') }}
					</h1>
					<p class="taar-apoyo">
						{{
							__(
								'Payments with OXXO or bank transfer take a few hours to be confirmed.',
							)
						}}
						{{ avisoDeAcceso[0]
						}}<strong class="break-words text-ink-gray-9">{{
							datos?.email
						}}</strong
						>{{ avisoDeAcceso[1] }}
						{{ __('You do not need to do anything else.') }}
					</p>
				</main>
				<Ayuda :enlace="soporte" />
			</div>

			<!-- Ya tenía cuenta antes de este pago. No se le deja poner contraseña:
			     cualquiera podría pagar con el correo de otra persona y quedarse
			     con su cuenta. Entra con la suya, o abriendo su correo. -->
			<form
				v-else-if="estado === 'existente'"
				class="taar-hoja"
				@submit.prevent="entrarConContrasena()"
			>
				<img :src="logo" alt="TanArtistic" class="taar-logo w-32 self-start" />
				<main class="grid gap-6 py-8 lg:my-auto">
					<div>
						<h1 id="taar-bienvenida" class="taar-titulo taar-grande">
							{{ __('You already have an account') }}
						</h1>
						<p class="taar-apoyo">
							{{
								enlaceEnviado
									? __('We sent you a link to {0}. Check your inbox.').format(
											datos?.email || '',
										)
									: __(
											'Log in with your usual password and your purchase is there.',
										)
							}}
						</p>
					</div>
					<!-- Para que el gestor de contraseñas sepa de quién es. -->
					<input
						type="email"
						class="hidden"
						autocomplete="username"
						:value="datos?.email"
						readonly
					/>
					<Contrasena v-model="password" />
					<p class="text-[0.9375rem] text-ink-gray-6">
						{{ __('Your account is') }}
						<strong class="break-words text-ink-gray-9">{{
							datos?.email
						}}</strong>
					</p>
				</main>
				<footer class="mt-auto grid gap-1.5 lg:mt-0">
					<Falla :texto="error" />
					<button class="taar-boton" :disabled="ocupado">
						{{ ocupado ? __('One moment…') : __('Go in') }}
					</button>
					<button
						v-if="!enlaceEnviado"
						type="button"
						class="taar-segundo"
						:disabled="ocupado"
						@click="enviarEnlace()"
					>
						{{ __('I do not remember it, send me a link') }}
					</button>
					<Ayuda :enlace="soporte" />
				</footer>
			</form>

			<!-- El final. Mientras lo lee, el aviso de Stripe termina de repartirle
			     sus cursos por detrás. -->
			<div v-else-if="paso === 'listo'" class="taar-hoja">
				<Salpicadura :orden="3" chica />
				<h1
					id="taar-bienvenida"
					ref="titulo"
					tabindex="-1"
					class="taar-titulo text-center text-[2.75rem] outline-none sm:text-[3.125rem]"
				>
					{{
						nombreCorto
							? __('All set, {0}!').format(nombreCorto)
							: __('All set!')
					}}
				</h1>
				<p
					class="mb-6 mt-3 text-center text-[1.125rem] leading-snug text-ink-gray-7"
				>
					{{ porQue }}
				</p>
				<div
					v-if="empieza"
					class="taar-tarjeta flex items-center gap-3.5 p-2.5"
				>
					<img
						v-if="empieza.portada"
						:src="empieza.portada"
						alt=""
						class="taar-foto size-[5.75rem] shrink-0 rounded-[0.625rem] object-cover"
					/>
					<span class="grid min-w-0 gap-1">
						<span class="text-[0.875rem] text-ink-gray-6">{{
							empieza.por === 'compra' ? __('Your course') : __('Start here')
						}}</span>
						<strong class="text-[1.125rem] leading-tight">{{
							empieza.titulo
						}}</strong>
					</span>
				</div>
				<div class="mt-auto grid gap-1.5 pt-8">
					<button
						v-if="empieza"
						type="button"
						class="taar-boton"
						@click="entrar(rutaDeInicio)"
					>
						{{
							empieza.del_mes ? __('Start the project') : __('Start the course')
						}}
					</button>
					<button
						type="button"
						:class="empieza ? 'taar-segundo' : 'taar-boton'"
						@click="entrar({ name: 'Home' })"
					>
						{{ __('Go to Home') }}
					</button>
				</div>
			</div>

			<!-- Los pasos. En computadora, la contraseña y la comunidad van a dos
			     columnas, con su imagen a la derecha. -->
			<form
				v-else
				class="flex min-h-full"
				novalidate
				@submit.prevent="continuar()"
			>
				<div
					class="mx-auto flex min-w-0 flex-1 flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[1.125rem] lg:pb-10"
					:class="
						conImagen
							? 'lg:px-14'
							: conFotos
								? 'max-w-[62.5rem]'
								: 'max-w-[32.5rem]'
					"
				>
					<header
						class="flex min-h-11 items-center justify-between"
						:class="{ 'lg:max-w-[26.875rem]': conImagen }"
					>
						<button
							v-if="puedeVolver"
							type="button"
							class="taar-redondo taar-foco"
							:aria-label="__('Back')"
							@click="volver()"
						>
							<ChevronLeft class="size-5" />
						</button>
						<span v-else class="w-11" />
						<ol
							class="flex gap-2.5"
							:aria-label="
								__('Step {0} of {1}').format(pasoVisible, totalPasos)
							"
						>
							<li v-for="n in totalPasos" :key="n">
								<Mancha
									:orden="n - 1"
									:estado="
										n < pasoVisible
											? 'hecho'
											: n === pasoVisible
												? 'actual'
												: 'pendiente'
									"
									:lado="32"
									mini
								/>
							</li>
						</ol>
						<span
							class="w-11 whitespace-nowrap text-end text-[0.875rem] text-ink-gray-6"
							aria-hidden="true"
							>{{ __('{0} of {1}').format(pasoVisible, totalPasos) }}</span
						>
					</header>

					<div
						class="flex flex-1 flex-col lg:my-auto lg:flex-none lg:py-8"
						:class="{ 'lg:w-full lg:max-w-[28.125rem]': conImagen }"
					>
						<main class="grid content-start gap-5 pb-6 pt-7">
							<template v-if="paso === 'cuenta'">
								<Polaroids class="mb-2 justify-self-center lg:hidden" />
								<div>
									<h1
										id="taar-bienvenida"
										ref="titulo"
										tabindex="-1"
										class="taar-titulo taar-grande taar-mas-grande"
									>
										{{
											nombreCorto
												? __('Welcome, {0}!').format(nombreCorto)
												: __('Welcome!')
										}}
									</h1>
									<p class="taar-apoyo">
										{{ __('Create your password to log in.') }}
									</p>
								</div>
								<!-- El correo se puede corregir: escribirlo mal al pagar es de
								     lo más común. Va aquí porque decide QUÉ cuenta recibe esta
								     contraseña. -->
								<Campo
									v-if="editandoCorreo"
									:etiqueta="__('Email')"
									:ayuda="
										__('Here is where your access and your invoices arrive.')
									"
								>
									<template #default="{ id }">
										<input
											:id="id"
											v-model="correo"
											type="email"
											autocomplete="username"
											class="taar-campo"
										/>
									</template>
								</Campo>
								<Contrasena
									v-model="password"
									nueva
									:ayuda="__('Minimum 8 characters.')"
								/>
								<p
									v-if="!editandoCorreo && correo"
									class="text-[0.9375rem] leading-normal text-ink-gray-6"
								>
									{{ __('You log in with') }}
									<strong class="break-words text-ink-gray-9">{{
										correo
									}}</strong
									>.
									<button
										type="button"
										class="taar-foco whitespace-nowrap rounded font-semibold text-[color:var(--taar-acento)] underline underline-offset-[3px]"
										@click="editandoCorreo = true"
									>
										{{ __('Not your email?') }}
									</button>
								</p>
							</template>

							<template v-else-if="paso === 'datos'">
								<div>
									<h1
										id="taar-bienvenida"
										ref="titulo"
										tabindex="-1"
										class="taar-titulo taar-grande"
									>
										{{ __('Your details') }}
									</h1>
									<p class="taar-apoyo">
										{{ __('Check that they are right.') }}
									</p>
								</div>
								<div class="grid grid-cols-2 gap-2.5">
									<Campo :etiqueta="__('First Name')">
										<template #default="{ id }">
											<input
												:id="id"
												v-model="nombre"
												autocomplete="given-name"
												class="taar-campo"
											/>
										</template>
									</Campo>
									<Campo :etiqueta="__('Last Name')">
										<template #default="{ id }">
											<input
												:id="id"
												v-model="apellido"
												autocomplete="family-name"
												class="taar-campo"
											/>
										</template>
									</Campo>
								</div>
								<!-- El país va antes: de él sale la lada. -->
								<BuscadorDePais v-model="pais" :paises="datos?.paises" />
								<Campo
									etiqueta="WhatsApp"
									:ayuda="__('This is where we write to you.')"
								>
									<template #default="{ id }">
										<span class="flex gap-2.5">
											<!-- La lada sale del país y no se toca. Si no conocemos la
											     de su país, la escribe. -->
											<span
												v-if="lada"
												class="taar-campo !w-[4.5rem] shrink-0 !bg-transparent !px-2 text-center"
												>{{ lada }}</span
											>
											<input
												v-else
												v-model="ladaEscrita"
												type="tel"
												placeholder="+00"
												:aria-label="__('Country code')"
												class="taar-campo !w-[4.5rem] shrink-0 !px-2 text-center"
											/>
											<input
												:id="id"
												v-model="celularLocal"
												type="tel"
												autocomplete="tel-national"
												placeholder="55 1234 5678"
												class="taar-campo"
											/>
										</span>
									</template>
								</Campo>
								<Campo
									:etiqueta="__('Birthday')"
									opcional
									:ayuda="__('To wish you a happy one.')"
								>
									<template #default="{ id }">
										<span class="grid grid-cols-2 gap-2.5">
											<select
												:id="id"
												v-model="diaCumple"
												class="taar-campo"
												:aria-label="__('Birthday: day')"
											>
												<option value="">{{ __('Day') }}</option>
												<option
													v-for="d in diasDelMes(mesCumple)"
													:key="d"
													:value="d"
												>
													{{ d }}
												</option>
											</select>
											<select
												v-model="mesCumple"
												class="taar-campo"
												:aria-label="__('Birthday: month')"
											>
												<option value="">{{ __('Month') }}</option>
												<option v-for="(m, i) in MESES" :key="m" :value="i + 1">
													{{ m }}
												</option>
											</select>
										</span>
									</template>
								</Campo>
							</template>

							<!-- Las preguntas, una por pantalla. Las opciones las manda el
							     servidor. -->
							<template v-else-if="paso === 'preguntas'">
								<div>
									<p
										class="mb-1.5 text-[0.9375rem] font-semibold text-[color:var(--taar-acento)]"
									>
										{{
											__('Question {0} of {1}').format(
												indicePregunta + 1,
												preguntas.length,
											)
										}}
									</p>
									<h1
										id="taar-bienvenida"
										ref="titulo"
										:key="indicePregunta"
										tabindex="-1"
										class="taar-titulo text-[1.875rem] !leading-[1.08] outline-none"
										:class="conFotos ? 'lg:text-[3rem]' : 'lg:text-[2.5rem]'"
									>
										{{ tituloDePregunta }}
									</h1>
									<p v-if="conFotos" class="mt-2.5 text-[1rem] text-ink-gray-6">
										{{
											comproUnCurso
												? __('This is how we know what to teach you.')
												: __('With this we tell you where to start.')
										}}
									</p>
								</div>
								<div
									role="radiogroup"
									aria-labelledby="taar-bienvenida"
									class="grid gap-2.5"
									:class="conFotos ? 'grid-cols-2 gap-3 lg:grid-cols-4' : ''"
								>
									<label
										v-for="opcion in opciones"
										:key="opcion.valor"
										class="taar-opcion"
										:class="
											opcion.foto
												? 'flex-col overflow-hidden rounded-2xl'
												: 'min-h-[3.75rem] items-center gap-3.5 rounded-[0.875rem] px-4 py-3'
										"
									>
										<input
											v-model="respuestas[preguntaActual.campo]"
											type="radio"
											:name="preguntaActual.campo"
											:value="opcion.valor"
											class="taar-radio absolute opacity-0"
										/>
										<img
											v-if="opcion.foto"
											:src="opcion.foto"
											alt=""
											class="taar-foto block h-[7.25rem] w-full object-cover lg:h-[11.875rem]"
											:style="{ objectPosition: opcion.donde }"
										/>
										<span v-else class="taar-punto" aria-hidden="true" />
										<span
											class="text-[1rem] leading-[1.3]"
											:class="opcion.foto ? 'p-3 font-semibold' : 'font-medium'"
											>{{ opcion.texto }}</span
										>
										<span
											v-if="
												opcion.foto &&
												respuestas[preguntaActual.campo] === opcion.valor
											"
											aria-hidden="true"
											class="absolute end-2 top-2 grid size-[1.875rem] place-items-center rounded-full bg-[#605fd8] text-white"
										>
											<Check class="size-4" :stroke-width="2.6" />
										</span>
									</label>
								</div>
							</template>

							<template v-else-if="paso === 'comunidad'">
								<Conversacion class="justify-self-center lg:hidden" />
								<div>
									<h1
										id="taar-bienvenida"
										ref="titulo"
										tabindex="-1"
										class="taar-titulo taar-grande taar-mas-grande"
									>
										{{ __('Be part of the community') }}
									</h1>
									<p class="taar-apoyo">
										{{
											__(
												'Ask questions, share your artwork and keep up with what is new.',
											)
										}}
									</p>
								</div>
							</template>
						</main>

						<footer
							class="mt-auto grid gap-1.5 lg:mt-0"
							:class="{ 'lg:max-w-[16.25rem]': conFotos }"
						>
							<Falla :texto="error" />
							<template v-if="paso === 'comunidad'">
								<a
									:href="asistente.comunidad"
									target="_blank"
									rel="noopener"
									class="taar-boton"
									@click="abrioComunidad()"
								>
									<MessageSquare aria-hidden="true" class="size-5 shrink-0" />
									{{ __('Join the WhatsApp group') }}
								</a>
								<button class="taar-segundo">{{ __('Not now') }}</button>
							</template>
							<button v-else class="taar-boton" :disabled="ocupado">
								{{ ocupado ? __('One moment…') : __('Continue') }}
							</button>
							<Ayuda v-if="paso === 'cuenta'" :enlace="soporte" />
						</footer>
					</div>
				</div>
				<aside
					v-if="conImagen"
					class="hidden flex-1 place-items-center bg-[var(--taar-suave)] p-10 lg:grid"
				>
					<Polaroids v-if="paso === 'cuenta'" />
					<Conversacion v-else />
				</aside>
			</form>
		</section>
	</Teleport>
</template>

<script setup>
import { LoadingIndicator, toast } from 'frappe-ui'
import { computed, h, nextTick, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Check, ChevronLeft, Clock, MessageSquare } from 'lucide-vue-next'
import BuscadorDePais from '@/components/Estudio/Bienvenida/BuscadorDePais.vue'
import Campo from '@/components/Estudio/Campo.vue'
import Contrasena from '@/components/Estudio/Bienvenida/Contrasena.vue'
import Conversacion from '@/components/Estudio/Bienvenida/Conversacion.vue'
import Mancha from '@/components/Estudio/Mancha.vue'
import Polaroids from '@/components/Estudio/Bienvenida/Polaroids.vue'
import Salpicadura from '@/components/Estudio/Salpicadura.vue'
import logo from '@/assets/taar-logo.webp'
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/user'
import { diasDelMes, leerCumple, MESES, temaDe } from '@/utils/bienvenida'
import { olvidarPagoPendiente } from '@/utils/pagoPendiente'
import { fijarToken, llamar } from '@/utils/tokenCsrf'

const show = defineModel({ type: Boolean })

const props = defineProps({
	// Con session_id venimos de pagar. Sin él, es alguien que ya entró y a quien
	// todavía no le hemos preguntado.
	sessionId: { type: String, default: null },
})

const router = useRouter()

/* Dos piezas de una línea que se repiten en varias pantallas. */
const Falla = ({ texto }) =>
	texto
		? h(
				'p',
				{
					role: 'alert',
					class:
						'mb-2 text-[0.9375rem] font-semibold leading-snug text-ink-red-6',
				},
				texto,
			)
		: null
Falla.props = ['texto']
const Ayuda = ({ enlace }) =>
	enlace
		? h(
				'a',
				{
					href: enlace,
					target: '_blank',
					rel: 'noopener',
					class:
						'taar-foco flex min-h-11 items-center justify-self-center self-center rounded text-[0.9375rem] text-ink-gray-6 underline underline-offset-[3px]',
				},
				__('Need help? Write to us'),
			)
		: null
Ayuda.props = ['enlace']

/** Partido por donde va el correo, para resaltarlo. */
const avisoDeAcceso = __(
	'As soon as it arrives we will write to {0} with your access.',
)
	.format('|')
	.split('|')

const pantalla = ref(null)
const titulo = ref(null)
const paso = ref('cuenta')
const estado = ref(null)
const datos = ref(null)
const asistente = ref(null)
const cargando = ref(true)
const ocupado = ref(false)
const error = ref('')

const nombre = ref('')
const apellido = ref('')
const correo = ref('')
const editandoCorreo = ref(false)
const password = ref('')
const enlaceEnviado = ref(false)
const pais = ref('')
const diaCumple = ref('')
const mesCumple = ref('')

const nombreCorto = computed(() => nombre.value.trim().split(/\s+/)[0] || '')

/* El soporte y los prefijos llegan con los datos del pago mientras es invitado,
 * y con el estado del asistente después. */
const soporte = computed(
	() => asistente.value?.soporte || datos.value?.soporte || '',
)
const prefijos = computed(
	() => asistente.value?.prefijos || datos.value?.prefijos || {},
)

/* ── El celular ───────────────────────────────────────────────────────────────
 * Se guarda partido. Junto en un campo, un borrado de más se llevaba la lada y
 * el número quedaba inservible para WhatsApp sin que nadie lo notara. */
const celularLocal = ref('')
const ladaEscrita = ref('')
const lada = computed(
	() =>
		Object.entries(prefijos.value).find(([, p]) => p === pais.value)?.[0] || '',
)

/** El número completo, que es lo único que viaja al servidor. */
const celular = computed(() => {
	const l = (lada.value || ladaEscrita.value || '').replace(/[^\d+]/g, '')
	const n = (celularLocal.value || '').replace(/\D/g, '')
	if (!l || !n) return ''
	return `${l.startsWith('+') ? l : `+${l}`}${n}`
})

/* Lo que llega de Stripe viene entero: se parte una vez, al cargar. El país se
 * toma de esa lada y no de la dirección de facturación, porque el número es lo
 * que se va a usar para escribirle. */
const ponerCelular = (valor) => {
	const digitos = (valor || '').trim().replace(/[^\d+]/g, '')
	if (!digitos) return
	if (!digitos.startsWith('+')) {
		celularLocal.value = digitos
		return
	}
	// De más larga a más corta: +593 antes que +59.
	const l = Object.keys(prefijos.value)
		.sort((a, b) => b.length - a.length)
		.find((p) => digitos.startsWith(p))
	if (l) {
		celularLocal.value = digitos.slice(l.length)
		pais.value = prefijos.value[l]
		return
	}
	// Una lada que no conocemos: «+» y dos dígitos, que es lo que miden casi
	// todas. La casilla queda escribible para que la corrija.
	ladaEscrita.value = digitos.slice(0, 3)
	celularLocal.value = digitos.slice(3)
}

/* ── Las preguntas ────────────────────────────────────────────────────────── */

const indicePregunta = ref(0)
const respuestas = ref({})
const preguntas = computed(() => asistente.value?.preguntas || [])
const preguntaActual = computed(() => preguntas.value[indicePregunta.value])
const comproUnCurso = computed(() => !!asistente.value?.curso)

/** Con su foto y su nombre corto las que reconocemos; las demás, tal cual. */
const opciones = computed(() =>
	(preguntaActual.value?.opciones || []).map((valor) => ({
		valor,
		texto: valor,
		...(preguntaActual.value.campo === 'tema_de_interes' ? temaDe(valor) : {}),
	})),
)
const conFotos = computed(
	() =>
		paso.value === 'preguntas' &&
		opciones.value.length > 0 &&
		opciones.value.every((o) => o.foto),
)
const tituloDePregunta = computed(() => {
	if (!conFotos.value) return preguntaActual.value?.titulo
	return comproUnCurso.value
		? __('What would you like to paint next?')
		: __('What would you like to paint first?')
})

/* ── El recorrido ─────────────────────────────────────────────────────────────
 * Cada quien pasa solo por lo que le falta, y el contador cuenta eso. Se decide
 * UNA VEZ: si se recalculara, al guardar sus datos ese paso desaparecería y
 * parecería que no avanzó. */
const recorridoFijo = ref(null)
const suRecorrido = computed(() => {
	if (recorridoFijo.value) return recorridoFijo.value
	const a = asistente.value
	const pasos = []
	if (estado.value === 'nueva') pasos.push('cuenta')
	if (a?.faltan_datos !== false) pasos.push('datos')
	// Antes de abrir la sesión no se sabe: se cuentan, que es lo normal.
	if (!a || (a.faltan_respuestas !== false && preguntas.value.length))
		pasos.push('preguntas')
	if (!a || a.comunidad) pasos.push('comunidad')
	return [...pasos, 'listo']
})
const totalPasos = computed(() => suRecorrido.value.length - 1)
const pasoVisible = computed(() => suRecorrido.value.indexOf(paso.value) + 1)
const conImagen = computed(() => ['cuenta', 'comunidad'].includes(paso.value))

// A la contraseña no se vuelve: ya quedó puesta y el servidor no la cambia aquí.
const puedeVolver = computed(() => {
	if (paso.value === 'preguntas' && indicePregunta.value > 0) return true
	const antes = suRecorrido.value[suRecorrido.value.indexOf(paso.value) - 1]
	return !!antes && antes !== 'cuenta'
})

const volver = () => {
	error.value = ''
	if (paso.value === 'preguntas' && indicePregunta.value > 0) {
		indicePregunta.value -= 1
		return
	}
	paso.value = suRecorrido.value[suRecorrido.value.indexOf(paso.value) - 1]
}

/** Al siguiente de SU recorrido. */
const avanzar = async () => {
	// Si las preguntas y el grupo no llegaron al abrir la sesión, se piden otra
	// vez. Y si tampoco llegan, se saltan: preguntarle importa menos que dejarle
	// entrar a lo que pagó.
	if (!asistente.value) await cargarAsistente().catch(() => {})
	let i = suRecorrido.value.indexOf(paso.value) + 1
	while (
		(suRecorrido.value[i] === 'preguntas' && !preguntas.value.length) ||
		(suRecorrido.value[i] === 'comunidad' && !asistente.value?.comunidad)
	)
		i += 1
	paso.value = suRecorrido.value[i] || 'listo'
}

// Cada pantalla nueva empieza arriba y se anuncia a quien usa lector.
watch([paso, indicePregunta], async () => {
	await nextTick()
	pantalla.value?.scrollTo(0, 0)
	titulo.value?.focus({ preventScroll: true })
})

/* ── Carga ────────────────────────────────────────────────────────────────────
 * Todo va por `llamar`: si el servidor rechaza algo por el token de la sesión,
 * pide el bueno y lo repite (utils/tokenCsrf.js). */

const cargar = async () => {
	cargando.value = true
	try {
		if (props.sessionId) {
			const d = await llamar('taar_lms.api.info_post_pago', {
				session_id: props.sessionId,
			})
			datos.value = d
			estado.value = d?.estado
			correo.value = d?.email || ''
			nombre.value = d?.nombre || ''
			apellido.value = d?.apellido || ''
			pais.value = d?.pais || ''
			ponerCelular(d?.celular)
		} else {
			estado.value = 'con_sesion'
		}
		// Quien acaba de pagar todavía es invitado: pedir esto antes de que cree su
		// contraseña devuelve «no tiene permiso» y tumbaba el asistente entero.
		if (estado.value === 'con_sesion') await cargarAsistente()
	} catch (err) {
		// Sin saber en qué punto está es mejor no enseñar un asistente a medias.
		estado.value = null
		show.value = false
		toast.error(mensajeDe(err))
	}
	cargando.value = false
}

const cargarAsistente = async () => {
	const a = await llamar('taar_lms.api.estado_onboarding')
	asistente.value = a
	if (a?.respuestas) respuestas.value = { ...a.respuestas }

	// Lo que ya se sabe se propone. Lo que llegó con el pago no se pisa.
	if (a?.datos) {
		if (!nombre.value) nombre.value = a.datos.nombre || ''
		if (!apellido.value) apellido.value = a.datos.apellido || ''
		if (!pais.value) pais.value = a.datos.pais || ''
		if (!celularLocal.value) ponerCelular(a.datos.celular)
		const cumple = leerCumple(a.datos.cumpleanos)
		if (cumple && !mesCumple.value) {
			mesCumple.value = cumple.mes
			diaCumple.value = cumple.dia
		}
	}
	if (a?.paises?.length && !datos.value?.paises)
		datos.value = { ...(datos.value || {}), paises: a.paises }

	if (!a?.pendiente) {
		show.value = false
		return
	}
	if (!recorridoFijo.value) recorridoFijo.value = suRecorrido.value

	// Se mira contra el recorrido y no contra si trae pago: quien puso su
	// contraseña y dejó el asistente a medias vuelve con ese pago guardado y la
	// sesión abierta, y pedirle otra contraseña lo dejaba encerrado aquí.
	if (!suRecorrido.value.includes(paso.value)) paso.value = suRecorrido.value[0]
}

watch(
	() => [show.value, props.sessionId],
	() => {
		if (show.value) cargar()
	},
	{ immediate: true },
)

/* Mientras está abierto, lo de detrás ni se mueve ni se puede tocar. */
const taparFondo = (tapar) => {
	document.body.style.overflow = tapar ? 'hidden' : ''
	const app = document.getElementById('app')
	if (app) app.inert = tapar
}
watch(show, (abierto) => taparFondo(!!abierto), { immediate: true })
onUnmounted(() => taparFondo(false))

/* ── Lo que hace cada botón ───────────────────────────────────────────────── */

const mensajeDe = (err) =>
	__(
		typeof err === 'string'
			? err
			: (err?.messages?.[0] ?? err?.message ?? 'Error'),
	)

/** Corre algo con el botón apagado; si falla, lo dice encima del botón. */
const conAviso = async (hacer) => {
	if (ocupado.value) return
	ocupado.value = true
	error.value = ''
	try {
		await hacer()
	} catch (err) {
		error.value = mensajeDe(err)
	}
	ocupado.value = false
}

const continuar = () => {
	const PASOS = {
		cuenta: crearContrasena,
		datos: guardarDatos,
		preguntas: siguientePregunta,
		comunidad: avanzar,
	}
	return conAviso(PASOS[paso.value])
}

const crearContrasena = async () => {
	if (password.value.length < 8)
		throw __('The password must have at least 8 characters.')

	const r = await llamar('taar_lms.api.completar_registro', {
		session_id: props.sessionId,
		password: password.value,
		correo: correo.value || undefined,
	})

	// El servidor se niega si esa cuenta existía antes del pago. No es un error:
	// es el candado que impide quedarse con la cuenta de otra persona.
	if (r && r.ok === false) {
		password.value = ''
		estado.value = 'existente'
		enlaceEnviado.value = true
		return
	}

	// La sesión acaba de nacer: desde ahora se habla con su token, y la app tiene
	// que releer quién es antes de pedir nada más.
	fijarToken(r?.csrf_token)
	await refrescarSesion()
	await avanzar()
}

const refrescarSesion = async () => {
	try {
		const cookies = new URLSearchParams(document.cookie.split('; ').join('&'))
		const quien = cookies.get('user_id')
		if (!quien || quien === 'Guest')
			throw new Error('la sesión no llegó al navegador')

		// Por propiedad y no desestructurando: así se escribe en el ref de dentro
		// del store y todo lo que dependa de él se entera.
		const session = sessionStore()
		session.user = quien
		await usersStore().userResource.reload()
	} catch (e) {
		// Al recargar, el servidor ya reconoce la sesión y el asistente se abre
		// solo por el paso que sigue.
		window.location.reload()
	}
}

/** Obligatorios: nombre, país y celular. El cumpleaños no. */
const guardarDatos = async () => {
	// En el orden en que los ve.
	if (!nombre.value.trim()) throw __('Tell us your name.')
	if (!pais.value) throw __('Tell us which country you are painting from.')
	if (!celularLocal.value.trim())
		throw __('Leave us your mobile number so we can reach you.')
	if (celular.value.replace(/\D/g, '').length < 8)
		throw __('That mobile number does not look complete.')
	if (!diaCumple.value !== !mesCumple.value)
		throw __(
			'Choose the day and the month of your birthday, or leave both empty.',
		)

	const r = await llamar('taar_lms.api.guardar_datos', {
		nombre: nombre.value,
		apellido: apellido.value || undefined,
		celular: celular.value,
		pais: pais.value,
		cumpleanos: mesCumple.value ? `${mesCumple.value}-${diaCumple.value}` : '',
	})
	empieza.value = r?.empieza || null
	// No se recarga el estado: `cargarAsistente` cierra el asistente cuando ya no
	// falta nada, que es justo lo que puede acabar de pasar.
	await avanzar()
}

const siguientePregunta = async () => {
	if (!respuestas.value[preguntaActual.value.campo])
		throw __('Choose an option to continue.')
	if (indicePregunta.value < preguntas.value.length - 1) {
		indicePregunta.value += 1
		return
	}

	const r = await llamar('taar_lms.api.guardar_onboarding', {
		respuestas: respuestas.value,
		celular: celular.value || undefined,
		pais: pais.value || undefined,
	})
	empieza.value = r?.empieza || null

	// La señal en memoria se apaga ya, o la app se lo volvería a poner encima.
	const { userResource } = usersStore()
	if (userResource?.data) userResource.data.taar_onboarding_pendiente = 0
	await avanzar()
}

const abrioComunidad = () => {
	// Un registro, no un requisito: si falla, ya está en el grupo.
	llamar('taar_lms.api.marcar_paso', { paso: 'comunidad' }).catch(() => {})
	avanzar()
}

/* ── El final ─────────────────────────────────────────────────────────────── */

const empieza = ref(null)
const porQue = computed(() => {
	const tema = temaDe(respuestas.value.tema_de_interes || '')?.corto
	if (empieza.value?.por === 'compra')
		return __('Your course is waiting for you.')
	if (empieza.value?.por === 'tema' && tema)
		return __('You chose {0}: this one is for you.').format(tema)
	if (empieza.value?.por === 'mes')
		return __('It is the project we are painting this month.')
	return __('Your courses are waiting for you.')
})
const rutaDeInicio = computed(() =>
	empieza.value?.del_mes
		? { name: 'Proyecto' }
		: { name: 'CourseDetail', params: { courseName: empieza.value?.curso } },
)

/** Entra recargando, para que la app lea sus cursos recién repartidos. */
const entrar = (ruta) => {
	olvidarPagoPendiente()
	window.location.href = router.resolve(ruta).href
}

/* ── Quien ya tenía cuenta ────────────────────────────────────────────────── */

const entrarConContrasena = () =>
	conAviso(async () => {
		if (!password.value) throw __('Write your password.')
		try {
			await llamar('login', { usr: datos.value.email, pwd: password.value })
		} catch (err) {
			throw err?.exc_type === 'AuthenticationError'
				? __('That password is not right. Try again or ask for a link.')
				: err
		}
		window.location.href = window.location.pathname
	})

const enviarEnlace = () =>
	conAviso(async () => {
		await llamar('taar_lms.api.enviar_enlace_acceso', {
			session_id: props.sessionId,
		})
		enlaceEnviado.value = true
	})
</script>

<style scoped>
.taar-hoja {
	display: flex;
	flex-direction: column;
	min-height: 100%;
	max-width: 28rem;
	margin: 0 auto;
	padding: 1.625rem 1.25rem max(1.5rem, env(safe-area-inset-bottom));
}
.taar-grande {
	font-size: 2.375rem;
	line-height: 1.02;
	outline: none;
}
@media (min-width: 1024px) {
	.taar-mas-grande {
		font-size: 3.5rem;
	}
}
.taar-apoyo {
	text-wrap: pretty;
	margin-top: 0.625rem;
	font-size: 1.0625rem;
	line-height: 1.45;
	color: var(--ink-gray-6);
}
.taar-segundo {
	display: flex;
	min-height: 3.25rem;
	align-items: center;
	justify-content: center;
	border-radius: 9999px;
	padding: 0.375rem 1.375rem;
	font-size: 1rem;
	font-weight: 700;
	color: var(--ink-gray-9);
}
.taar-segundo:focus-visible {
	outline: 2px solid var(--taar-acento);
	outline-offset: -2px;
}
.taar-opcion {
	position: relative;
	display: flex;
	cursor: pointer;
	border: 1px solid var(--taar-linea);
	background: var(--taar-tarjeta);
}
.taar-opcion:has(:checked) {
	border-color: var(--taar-primary);
	background: var(--taar-suave);
	box-shadow: inset 0 0 0 1px var(--taar-primary);
}
.taar-opcion:has(:focus-visible) {
	outline: 2px solid var(--ink-gray-9);
	outline-offset: 2px;
}
.taar-punto {
	width: 1.375rem;
	height: 1.375rem;
	flex: none;
	border: 1.5px solid var(--taar-trazo);
	border-radius: 50%;
	background: var(--taar-tarjeta);
}
.taar-radio:checked ~ .taar-punto {
	border: 7px solid var(--taar-primary);
	background: #fff;
}
</style>
