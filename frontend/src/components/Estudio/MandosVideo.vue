<template>
	<!-- Los controles del video, encima de él. Un toque los enseña y se esconden
	     solos; en pausa se quedan. Viven dentro de la caja de Plyr para seguir ahí
	     en pantalla completa. En el iPhone esa la pone el sistema, con sus controles. -->
	<Teleport :to="caja">
		<div
			ref="raiz"
			class="mandos"
			:class="{
				'mandos--visibles': visibles,
				'mandos--velo': conVelo,
				'mandos--fin': terminado,
				'mandos--atraviesa': atraviesa && !empezado,
			}"
			@pointerdown="tactil = $event.pointerType !== 'mouse'"
			@pointermove="$event.pointerType === 'mouse' && mostrar()"
			@focusin="mostrar"
			@dblclick="alDobleClic"
		>
			<div
				v-if="listo && !empezado"
				class="centro mandos-inicio"
				@click="reproducir"
			>
				<template v-if="desde">
					<button type="button" class="pildora">
						<LoaderCircle
							v-if="cargando"
							class="girando size-5"
							aria-hidden="true"
						/>
						<Play
							v-else
							class="size-5"
							fill="currentColor"
							aria-hidden="true"
						/>
						{{ __('Continue') }}
					</button>
					<button type="button" class="liga" @click.stop="desdeElPrincipio">
						{{ __('Start from the beginning') }}
					</button>
				</template>
				<button
					v-else
					type="button"
					class="redondo principal"
					:aria-label="__('Play')"
				>
					<LoaderCircle
						v-if="cargando"
						class="girando size-8"
						aria-hidden="true"
					/>
					<Play v-else class="size-8" fill="currentColor" aria-hidden="true" />
				</button>
			</div>

			<template v-if="empezado">
				<div class="capa" aria-hidden="true" @click="alTocar" />
				<span
					v-if="burbuja"
					class="burbuja"
					:class="`burbuja--${burbuja.lado}`"
					aria-hidden="true"
				>
					{{
						burbuja.lado === 'atras'
							? `« ${burbuja.segundos} s`
							: `${burbuja.segundos} s »`
					}}
				</span>

				<button
					v-if="enSilencio && !terminado"
					type="button"
					class="pildora sonido"
					@click="activarSonido"
				>
					<VolumeX class="size-5" aria-hidden="true" />
					{{ __('Unmute') }}
				</button>

				<div v-if="terminado" class="centro">
					<button
						v-if="textoSiguiente && (completa || acostado)"
						type="button"
						class="pildora"
						@click="emit('siguiente')"
					>
						{{ textoSiguiente }}
						<ArrowRight class="size-[1.1875rem]" aria-hidden="true" />
					</button>
					<button type="button" class="pildora otra" @click="desdeElPrincipio">
						<RotateCcw class="size-5" aria-hidden="true" />
						{{ __('Watch again') }}
					</button>
				</div>

				<div v-else class="controles">
					<div class="tres">
						<button
							type="button"
							class="redondo"
							:aria-label="__('Go back 10 seconds')"
							@click="saltar(-SALTO_SEGUNDOS)"
						>
							<RotateCcw
								class="size-10"
								:stroke-width="1.6"
								aria-hidden="true"
							/>
							<span class="diez" aria-hidden="true">10</span>
						</button>
						<button
							type="button"
							class="redondo principal"
							:aria-label="corriendo ? __('Pause') : __('Play')"
							@click="alternar"
						>
							<LoaderCircle
								v-if="cargando"
								class="girando size-8"
								aria-hidden="true"
							/>
							<Pause
								v-else-if="corriendo"
								class="size-8"
								fill="currentColor"
								aria-hidden="true"
							/>
							<Play
								v-else
								class="size-8"
								fill="currentColor"
								aria-hidden="true"
							/>
						</button>
						<button
							type="button"
							class="redondo"
							:disabled="!dejaAdelantar()"
							:aria-label="__('Skip ahead 10 seconds')"
							@click="saltar(SALTO_SEGUNDOS)"
						>
							<RotateCw
								class="size-10"
								:stroke-width="1.6"
								aria-hidden="true"
							/>
							<span class="diez" aria-hidden="true">10</span>
						</button>
					</div>
					<div class="pie">
						<span>{{ reloj(puesto) }}</span>
						<input
							class="rango"
							type="range"
							min="0"
							step="1"
							:max="Math.floor(duracion) || 1"
							:value="Math.floor(puesto)"
							:style="{
								'--lleno': `${duracion ? (puesto / duracion) * 100 : 0}%`,
							}"
							:aria-label="__('Seek')"
							:aria-valuetext="`${reloj(puesto)} / ${reloj(duracion)}`"
							@input="alArrastrar"
							@change="alSoltar"
						/>
						<button
							type="button"
							class="chico"
							:aria-label="`${__('Speed')}: ${velocidad}×`"
							@click="eligiendo = true"
						>
							{{ velocidad }}×
						</button>
						<button
							type="button"
							class="chico"
							:aria-label="
								completa ? __('Exit fullscreen') : __('Enter fullscreen')
							"
							@click="player.fullscreen.toggle()"
						>
							<component
								:is="completa ? Minimize : Maximize"
								class="size-6"
								:stroke-width="1.8"
								aria-hidden="true"
							/>
						</button>
					</div>
				</div>
			</template>
		</div>
	</Teleport>
	<Hoja
		v-model="eligiendo"
		:titulo="__('Speed')"
		:donde="completa ? caja : 'body'"
	>
		<div class="velocidades">
			<button
				v-for="v in VELOCIDADES"
				:key="v"
				type="button"
				class="taar-foco"
				:aria-pressed="v === velocidad"
				@click="elegir(v)"
			>
				{{ v === 1 ? __('Normal') : `${v}×` }}
				<Check
					v-if="v === velocidad"
					class="size-[1.375rem]"
					:stroke-width="2.6"
					aria-hidden="true"
				/>
			</button>
		</div>
	</Hoja>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
	ArrowRight,
	Check,
	LoaderCircle,
	Maximize,
	Minimize,
	Pause,
	Play,
	RotateCcw,
	RotateCw,
	VolumeX,
} from 'lucide-vue-next'
import Hoja from '@/components/Estudio/Hoja.vue'
import { crearContadorDeToques, SALTO_SEGUNDOS } from '@/utils/dobleToque'
import { crearPantallaEncendida } from '@/utils/pantallaEncendida'
import { dejaAdelantar, VELOCIDADES } from '@/utils/plyr'

const props = defineProps({
	player: { type: Object, required: true },
	// Lo que dice el botón de seguir cuando el de la página no está a la vista.
	textoSiguiente: { type: String, default: '' },
})
const emit = defineEmits(['siguiente'])

const ESCONDER_MS = 3000
const BURBUJA_MS = 800

const { player } = props
const caja = player.elements.container
const raiz = ref(null)

const listo = ref(Boolean(player.ready))
const empezado = ref(false)
const corriendo = ref(false)
const cargando = ref(false)
const terminado = ref(false)
const completa = ref(false)
const duracion = ref(0)
const velocidad = ref(1)
const eligiendo = ref(false)
const desde = ref(player.taar?.desde || 0)
const tiempo = ref(desde.value)

/* ── Enseñar y esconder ───────────────────────────────────────────────────── */

const recien = ref(false)
let esconder = null
const mostrar = () => {
	recien.value = true
	clearTimeout(esconder)
	esconder = setTimeout(() => (recien.value = false), ESCONDER_MS)
}
const visibles = computed(
	() =>
		empezado.value &&
		!terminado.value &&
		(recien.value ||
			!corriendo.value ||
			cargando.value ||
			arrastre.value !== null)
)
const conVelo = computed(
	() =>
		visibles.value || terminado.value || (!empezado.value && desde.value > 0)
)

/* ── Reproducir ───────────────────────────────────────────────────────────── */

// Dónde tiene que estar el video al arrancar. Si el teléfono no hizo caso del
// segundo de la dirección, se corrige con el video ya andando.
let objetivo = desde.value || null

// Un teléfono puede negarse a arrancar un video que se le pide desde fuera, y
// entonces Vimeo lo arranca en silencio. Con el dedo, el primer toque atraviesa
// los controles y le llega directo a Vimeo, que así sí suena. Si con el ratón
// tampoco arranca, el siguiente clic hace lo mismo.
const atraviesa = ref(
	Boolean(player.isVimeo) && window.matchMedia('(pointer: coarse)').matches
)
const ARRANCAR_MS = 6000
let arranque = null
const noArranco = () => {
	clearTimeout(arranque)
	// Plyr ya lo daba por andando.
	player.media.paused = true
	corriendo.value = false
	cargando.value = false
	atraviesa.value = true
}
const reproducir = async () => {
	cargando.value = true
	clearTimeout(arranque)
	if (!empezado.value) arranque = setTimeout(noArranco, ARRANCAR_MS)
	try {
		await player.play()
	} catch {
		noArranco()
	}
}

// En silencio sin que nadie lo pidiera: Plyr no se entera, hay que preguntarle
// a Vimeo.
const enSilencio = ref(false)
const revisarSonido = async () => {
	if (!player.isVimeo) return
	const callado = await player.embed.getMuted().catch(() => false)
	enSilencio.value = callado && !player.muted
}
const activarSonido = async () => {
	enSilencio.value = false
	await player.embed.setMuted(false).catch(() => {})
	if (!(await player.embed.getPaused().catch(() => false))) return
	// El teléfono lo pausó por ponerle sonido desde fuera: que el toque que sigue
	// le llegue a Vimeo, desde donde iba.
	objetivo = desde.value = Math.floor(tiempo.value)
	empezado.value = false
	noArranco()
}
const alternar = () => {
	if (!corriendo.value) return reproducir()
	player.pause()
}
const desdeElPrincipio = () => {
	objetivo = 0
	desde.value = 0
	tiempo.value = 0
	// Pedido desde aquí arrancaría en silencio: queda el botón de reproducir.
	if (atraviesa.value && !empezado.value) return
	// Primero reproducir: Plyr vuelve a pausar lo que se mueve estando en pausa.
	reproducir()
	moverA(0)
}

// Vimeo tarda en moverse y mientras sigue avisando del segundo viejo: hasta que
// llega, vale el pedido. Si no, dos saltos seguidos contarían como uno.
const LLEGAR_MS = 3000
let camino = null
const moverA = (segundo) => {
	tiempo.value = segundo
	clearTimeout(camino?.tope)
	camino = { segundo, tope: setTimeout(() => (camino = null), LLEGAR_MS) }
	player.currentTime = segundo
}
const vaEnCamino = () => {
	if (!camino || Math.abs(player.currentTime - camino.segundo) > 2)
		return !!camino
	clearTimeout(camino.tope)
	camino = null
	return false
}

const burbuja = ref(null)
let quitarBurbuja = null
const saltar = (segundos) => {
	mostrar()
	if (segundos > 0 && !dejaAdelantar()) return
	const fin = duracion.value ? duracion.value - 1 : Infinity
	terminado.value = false
	moverA(Math.max(0, Math.min(fin, tiempo.value + segundos)))

	const lado = segundos < 0 ? 'atras' : 'adelante'
	const antes = burbuja.value?.lado === lado ? burbuja.value.segundos : 0
	burbuja.value = { lado, segundos: antes + Math.abs(segundos) }
	clearTimeout(quitarBurbuja)
	quitarBurbuja = setTimeout(() => (burbuja.value = null), BURBUJA_MS)
}

/* ── La barra ─────────────────────────────────────────────────────────────── */

const arrastre = ref(null)
const puesto = computed(() => arrastre.value ?? tiempo.value)
const alArrastrar = (e) => {
	arrastre.value = Number(e.target.value)
	mostrar()
}
const alSoltar = (e) => {
	const nuevo = Number(e.target.value)
	arrastre.value = null
	mostrar()
	if (nuevo > tiempo.value && !dejaAdelantar()) {
		e.target.value = Math.floor(tiempo.value)
		return
	}
	moverA(nuevo)
}
const reloj = (s) =>
	`${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

const elegir = (v) => {
	player.speed = v
	eligiendo.value = false
}

/* ── Tocar el video ───────────────────────────────────────────────────────── */

const tactil = ref(false)
const tocar = crearContadorDeToques()
const COSTADO = 0.35
const alTocar = (e) => {
	// Con el ratón los controles salen al moverlo; el clic pausa.
	if (!tactil.value) return alternar()
	const { left, width } = e.currentTarget.getBoundingClientRect()
	const x = (e.clientX - left) / width
	const zona = x < COSTADO ? 'atras' : x > 1 - COSTADO ? 'adelante' : 'centro'
	if (tocar(zona, Date.now()) && zona !== 'centro')
		return saltar(zona === 'atras' ? -SALTO_SEGUNDOS : SALTO_SEGUNDOS)
	if (recien.value) recien.value = false
	else mostrar()
}

// Plyr pone la pantalla completa con el doble clic. Vale con el ratón sobre el
// video; con el dedo son diez segundos, y en los botones son dos clics seguidos.
const alDobleClic = (e) => {
	if (tactil.value || !e.target.classList.contains('capa')) e.stopPropagation()
}

/* ── El teclado, en toda la lección ───────────────────────────────────────── */

const alTeclear = (e) => {
	if (activo !== player || !listo.value || e.defaultPrevented) return
	if (e.ctrlKey || e.metaKey || e.altKey) return
	if (document.querySelector('[role="dialog"]')) return
	const en = e.target
	if (
		en.closest?.(
			'input:not([type="range"]), textarea, select, [contenteditable="true"]'
		)
	)
		return
	const tecla = e.key.toLowerCase()
	if (tecla === ' ' || tecla === 'k') {
		// La barra espaciadora sigue siendo del botón al que se llegó con Tab.
		const boton = en.closest?.('button, a, summary, [role]')
		const suyo = raiz.value?.contains(boton) && !boton.matches(':focus-visible')
		if (tecla === ' ' && boton && !suyo) return
		if (!e.repeat) {
			if (terminado.value) desdeElPrincipio()
			else alternar()
			mostrar()
		}
	} else if (!empezado.value) return
	else if (tecla === 'arrowleft') saltar(-SALTO_SEGUNDOS)
	else if (tecla === 'arrowright') saltar(SALTO_SEGUNDOS)
	else if (e.repeat) return
	else if (tecla === 'f') player.fullscreen.toggle()
	else if (tecla === 'm') player.muted = !player.muted
	else return
	e.preventDefault()
}

/* ── El teléfono acostado ─────────────────────────────────────────────────── */

// La misma condición que en los estilos de Lesson.vue.
const giro = window.matchMedia(
	'(orientation: landscape) and (max-height: 500px) and (pointer: coarse)'
)
const acostado = ref(giro.matches)
const alGirar = () => (acostado.value = giro.matches)
watch(
	acostado,
	(si) => si && !completa.value && caja.scrollIntoView({ block: 'start' }),
	{ flush: 'post' }
)

/* ── Lo que cuenta el reproductor ─────────────────────────────────────────── */

const pantalla = crearPantallaEncendida()

const EVENTOS = {
	ready() {
		listo.value = true
		velocidad.value = player.speed || 1
	},
	play() {
		if (empezado.value) return
		cargando.value = true
		clearTimeout(arranque)
		arranque = setTimeout(noArranco, ARRANCAR_MS)
	},
	playing() {
		clearTimeout(arranque)
		revisarSonido()
		if (!empezado.value) mostrar()
		empezado.value = true
		corriendo.value = true
		cargando.value = false
		terminado.value = false
		activo = player
		pantalla.encender()
	},
	waiting() {
		if (corriendo.value) cargando.value = true
	},
	pause() {
		corriendo.value = false
		cargando.value = false
		pantalla.enPausa()
	},
	ended() {
		corriendo.value = false
		cargando.value = false
		terminado.value = empezado.value
		pantalla.enPausa()
	},
	timeupdate() {
		// Plyr no avisa hacia fuera cuando sabe cuánto dura: se le pregunta aquí.
		duracion.value = player.duration || 0
		if (!empezado.value) return
		cargando.value = false
		if (corriendo.value && objetivo !== null) {
			if (Math.abs(player.currentTime - objetivo) > 3) moverA(objetivo)
			objetivo = null
		}
		if (!vaEnCamino()) tiempo.value = player.currentTime
	},
	ratechange: () => (velocidad.value = player.speed || 1),
	enterfullscreen: () => (completa.value = true),
	exitfullscreen: () => (completa.value = false),
}

onMounted(() => {
	activo ??= player
	Object.entries(EVENTOS).forEach(([nombre, fn]) => player.on(nombre, fn))
	document.addEventListener('keydown', alTeclear)
	giro.addEventListener('change', alGirar)
})
onBeforeUnmount(() => {
	if (activo === player) activo = null
	Object.entries(EVENTOS).forEach(([nombre, fn]) => player.off(nombre, fn))
	document.removeEventListener('keydown', alTeclear)
	giro.removeEventListener('change', alGirar)
	clearTimeout(esconder)
	clearTimeout(quitarBurbuja)
	clearTimeout(camino?.tope)
	clearTimeout(arranque)
	pantalla.apagar()
})
</script>

<script>
// Con varios videos en la lección, el teclado es del último que se puso.
let activo = null
</script>

<style scoped>
.mandos {
	position: absolute;
	inset: 0;
	z-index: 3;
	overflow: hidden;
	border-radius: inherit;
	color: #fff;
	pointer-events: none;
	-webkit-tap-highlight-color: transparent;
	user-select: none;
}
.mandos::before {
	content: '';
	position: absolute;
	inset: 0;
	background: rgb(7 24 31 / 0.55);
	opacity: 0;
	transition: opacity 0.15s ease;
}
.mandos--velo::before {
	opacity: 1;
}
/* Al terminar, Vimeo enseña videos de otros: que no se asomen. */
.mandos--fin::before {
	background: #07181f;
}
.mandos button {
	touch-action: manipulation;
}
.mandos button:focus-visible,
.rango:focus-visible {
	outline: 2px solid #fffa75;
	outline-offset: 3px;
}
.capa {
	position: absolute;
	inset: 0;
	pointer-events: auto;
	touch-action: manipulation;
}

.centro {
	position: absolute;
	inset: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 0.75rem;
}
.centro button,
.mandos-inicio {
	pointer-events: auto;
}
.mandos-inicio {
	gap: 0.25rem;
	cursor: pointer;
}
.mandos--atraviesa :is(.mandos-inicio, .mandos-inicio button:not(.liga)) {
	pointer-events: none;
}
/* La portada de Plyr va encima del video y se quedaría con el toque. */
:global(.plyr:has(.mandos--atraviesa) .plyr__poster) {
	pointer-events: none;
}
.girando {
	animation: girar 1s linear infinite;
}
@keyframes girar {
	to {
		rotate: 360deg;
	}
}

.pildora {
	display: flex;
	min-height: 3.5rem;
	max-width: 90%;
	align-items: center;
	justify-content: center;
	gap: 0.625rem;
	padding: 0.5rem 1.75rem;
	border-radius: 9999px;
	background: #fffa75;
	color: #07181f;
	font-size: 1.0625rem;
	font-weight: 700;
}
/* Vimeo solo arranca con un toque en el tercio de en medio; los lados los usa
   para saltar. El botón tiene que caber completo ahí. */
.mandos--atraviesa .mandos-inicio .pildora {
	width: min(32%, 10.5rem);
	gap: clamp(0.25rem, 1.5vw, 0.625rem);
	padding-inline: 0;
	font-size: clamp(0.9375rem, 4.3vw, 1.0625rem);
}
.pildora.otra {
	background: #fff;
}
.pildora.sonido {
	position: absolute;
	top: 0.75rem;
	left: 50%;
	z-index: 2;
	min-height: 2.75rem;
	padding: 0.25rem 1.25rem;
	translate: -50% 0;
	font-size: 1rem;
	white-space: nowrap;
	pointer-events: auto;
}
.liga {
	min-height: 3rem;
	padding: 0 1rem;
	font-size: 1rem;
	font-weight: 600;
	text-decoration: underline;
	text-underline-offset: 4px;
}

.controles {
	position: absolute;
	inset: 0;
	opacity: 0;
	transition: opacity 0.15s ease;
}
.mandos--visibles .controles {
	opacity: 1;
}
.mandos--visibles .controles :is(button, input) {
	pointer-events: auto;
}
.tres {
	position: absolute;
	inset: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: clamp(1.25rem, 9%, 4rem);
}
.redondo {
	position: relative;
	display: grid;
	width: 4rem;
	height: 4rem;
	flex: none;
	place-items: center;
	border-radius: 9999px;
	transition: scale 0.1s ease;
}
.redondo:active {
	scale: 0.95;
}
.redondo:disabled {
	opacity: 0.4;
}
.principal {
	width: 4.5rem;
	height: 4.5rem;
	background: #fffa75;
	color: #07181f;
}
.diez {
	position: absolute;
	inset: 0;
	display: grid;
	place-items: center;
	padding-top: 0.125rem;
	font-size: 0.75rem;
	font-weight: 800;
}

.pie {
	position: absolute;
	inset: auto 0 0;
	display: flex;
	align-items: center;
	gap: 0.375rem;
	padding: 0 0.625rem 0.125rem 1rem;
	font-size: 0.875rem;
	font-weight: 600;
	font-variant-numeric: tabular-nums;
}
.chico {
	display: grid;
	min-width: 2.75rem;
	height: 2.75rem;
	flex: none;
	place-items: center;
	font-weight: 700;
}
/* Tan específicos porque Plyr le pone su estilo a toda barra dentro de su caja. */
.mandos .pie input.rango {
	--vacio: rgb(255 255 255 / 0.4);
	flex: 1;
	min-width: 0;
	height: 2.75rem;
	margin: 0;
	padding: 0;
	appearance: none;
	background: none;
	cursor: pointer;
	touch-action: none;
}
.mandos .pie input.rango::-webkit-slider-runnable-track {
	height: 6px;
	border-radius: 9999px;
	background: linear-gradient(
		90deg,
		#fffa75 var(--lleno),
		var(--vacio) var(--lleno)
	);
}
.mandos .pie input.rango::-webkit-slider-thumb {
	width: 20px;
	height: 20px;
	margin-top: -7px;
	appearance: none;
	border: 0;
	border-radius: 9999px;
	background: #fffa75;
}
.mandos .pie input.rango::-moz-range-track {
	height: 6px;
	border-radius: 9999px;
	background: linear-gradient(
		90deg,
		#fffa75 var(--lleno),
		var(--vacio) var(--lleno)
	);
}
.mandos .pie input.rango::-moz-range-thumb {
	width: 20px;
	height: 20px;
	border: 0;
	border-radius: 9999px;
	background: #fffa75;
}

.burbuja {
	position: absolute;
	top: 0.75rem;
	z-index: 1;
	padding: 0.5rem 1rem;
	border-radius: 9999px;
	background: rgb(7 24 31 / 0.8);
	font-weight: 700;
}
.burbuja--atras {
	left: 6%;
}
.burbuja--adelante {
	right: 6%;
}

.velocidades button {
	display: flex;
	width: 100%;
	min-height: 3.5rem;
	align-items: center;
	justify-content: space-between;
	border-bottom: 1px solid var(--taar-linea);
	font-size: 1.125rem;
	font-weight: 600;
}
.velocidades button:last-child {
	border-bottom: 0;
}
.velocidades [aria-pressed='true'] {
	color: var(--taar-acento);
	font-weight: 800;
}
@media (orientation: landscape) and (max-height: 500px) {
	.velocidades {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.625rem;
		padding-top: 0.375rem;
	}
	.velocidades button,
	.velocidades button:last-child {
		justify-content: center;
		gap: 0.5rem;
		border: 1px solid var(--taar-trazo);
		border-radius: 9999px;
	}
}
@media (prefers-reduced-motion: reduce) {
	.mandos::before,
	.controles,
	.redondo {
		transition: none;
	}
	.girando {
		animation-duration: 4s;
	}
}
</style>
