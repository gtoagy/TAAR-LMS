<template>
	<!-- El camino del proyecto: una mancha por paso, unidas por la pincelada. Lo
	     pintado va en color y lo que falta, punteado. -->
	<div
		class="relative"
		:style="{ height: `${camino.alto}px`, '--tapado': `${tapado}px` }"
	>
		<svg
			aria-hidden="true"
			:viewBox="`0 0 100 ${camino.alto}`"
			preserveAspectRatio="none"
			class="absolute inset-0 h-full w-full overflow-visible"
		>
			<path
				v-if="camino.entrada"
				:d="camino.entrada"
				fill="none"
				stroke="var(--taar-trazo)"
				stroke-width="2.5"
				stroke-dasharray="2 9"
				stroke-linecap="round"
				vector-effect="non-scaling-stroke"
			/>
			<path
				v-for="d in camino.desvios"
				:key="d"
				:d="d"
				fill="none"
				stroke="var(--taar-trazo)"
				stroke-width="2.5"
				stroke-dasharray="2 9"
				stroke-linecap="round"
				vector-effect="non-scaling-stroke"
			/>
			<template v-for="(tramo, i) in camino.tramos" :key="i">
				<g v-if="tramo.pintado" fill="none" stroke-linecap="round">
					<path
						:d="tramo.d"
						:stroke="colorDePintura(tramo.orden).color"
						stroke-width="30"
						vector-effect="non-scaling-stroke"
					/>
					<!-- El brillo de las cerdas, corrido a los lados del trazo. -->
					<path
						:d="tramo.d"
						transform="translate(-2.2)"
						stroke="#fff"
						stroke-opacity="0.5"
						stroke-width="2.5"
						stroke-dasharray="70 22"
						vector-effect="non-scaling-stroke"
					/>
					<path
						:d="tramo.d"
						transform="translate(1.7)"
						stroke="#fff"
						stroke-opacity="0.3"
						stroke-width="1.5"
						stroke-dasharray="50 36"
						vector-effect="non-scaling-stroke"
					/>
				</g>
				<path
					v-else
					:d="tramo.d"
					fill="none"
					stroke="var(--taar-trazo)"
					stroke-width="2.5"
					stroke-dasharray="2 9"
					stroke-linecap="round"
					vector-effect="non-scaling-stroke"
				/>
			</template>
		</svg>

		<ol>
			<!-- La introducción abre el camino y ahí se queda, para volver a verla. No se
			     pinta: no cuenta como paso. -->
			<li v-if="camino.intro">
				<router-link
					:to="rutaDeLeccion(proyecto.curso, proyecto.intro.numero)"
					class="taar-paso taar-foco"
					:style="{ top: `${camino.intro.y}px` }"
				>
					<span
						class="absolute grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[2.5px] border-[var(--taar-acento)] bg-[var(--taar-tarjeta)] text-[var(--taar-acento)]"
						:style="{ left: `${camino.intro.x}%` }"
					>
						<component
							:is="proyecto.intro.hecha ? Check : Play"
							class="size-6"
							:stroke-width="2.2"
							aria-hidden="true"
						/>
					</span>
					<span
						class="absolute -translate-y-1/2"
						:style="etiqueta(camino.intro.x)"
					>
						<strong
							class="block text-[1.0625rem] font-bold leading-tight text-ink-gray-9"
							>{{
								proyecto.intro.hecha || hechos
									? __('Introduction')
									: __('Watch the introduction first')
							}}</strong
						>
						<span
							v-if="proyecto.intro.hecha"
							class="text-[0.875rem] text-ink-gray-6"
						>
							{{ __('Watched') }}
						</span>
					</span>
				</router-link>
			</li>
			<!-- Lo que no se pinta también está en el camino; lo opcional, a un lado. -->
			<li v-for="(otra, i) in sueltas" :key="otra.leccion">
				<router-link
					:to="rutaDeLeccion(proyecto.curso, otra.numero)"
					class="taar-paso taar-foco"
					:class="{ 'taar-desvio': enDesvio(i) }"
					:style="{
						top: `${camino.sueltas[i].y}px`,
						'--x': `${camino.sueltas[i].x}%`,
					}"
				>
					<span
						class="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-surface-base"
						:class="{
							'text-[var(--taar-acento)] ring-[2.5px] ring-[var(--taar-acento)]':
								otra.numero === toca?.numero,
						}"
						:style="{ left: `${camino.sueltas[i].x}%` }"
					>
						<CirculoLeccion
							:icono="iconoDe(otra)"
							:hecho="otra.hecha"
							:lado="enDesvio(i) ? 46 : 56"
						/>
					</span>
					<span
						class="absolute"
						:class="
							enDesvio(i)
								? 'top-7 w-[8.5rem] -translate-x-1/2 text-center'
								: '-translate-y-1/2'
						"
						:style="
							enDesvio(i)
								? { left: `${camino.sueltas[i].x}%` }
								: etiqueta(camino.sueltas[i].x)
						"
					>
						<strong
							class="block font-bold leading-tight"
							:class="[
								enDesvio(i) ? 'text-[0.9375rem]' : 'text-[1.0625rem]',
								otra.hecha || otra.numero === toca?.numero
									? 'text-ink-gray-9'
									: 'text-ink-gray-6',
							]"
							>{{ otra.nombre }}</strong
						>
						<span
							v-if="otra.opcional || otra.hecha"
							class="text-[0.875rem] text-ink-gray-6"
						>
							{{ otra.opcional ? __('Optional') : __('Done') }}
						</span>
					</span>
				</router-link>
			</li>
			<li v-for="(paso, i) in proyecto.pasos" :key="paso.leccion">
				<template v-if="i === camino.actual">
					<span
						class="absolute grid size-[7.625rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-surface-base"
						:style="lugar(i)"
					>
						<svg
							aria-hidden="true"
							viewBox="0 0 122 122"
							class="absolute inset-0 -rotate-90"
						>
							<circle
								cx="61"
								cy="61"
								r="57.5"
								fill="none"
								stroke="var(--taar-aro)"
								stroke-width="7"
							/>
							<circle
								v-if="hechos"
								cx="61"
								cy="61"
								r="57.5"
								fill="none"
								stroke="var(--taar-acento)"
								stroke-width="7"
								stroke-linecap="round"
								pathLength="100"
								:stroke-dasharray="`${(hechos / proyecto.pasos.length) * 100} 100`"
							/>
						</svg>
						<span class="relative grid place-items-center text-white">
							<Mancha :orden="1" estado="actual" :lado="88" />
							<PincelIcon
								class="absolute mb-1 size-9"
								:stroke-width="2"
								aria-hidden="true"
							/>
						</span>
					</span>

					<div
						ref="tarjeta"
						aria-current="step"
						class="taar-tarjeta-del-camino"
						:style="{ top: `${camino.tarjeta}px` }"
					>
						<h2 class="taar-titulo text-[1.875rem]">{{ paso.nombre }}</h2>
						<p
							v-if="paso.frase"
							class="mt-2 text-[1rem] leading-snug text-ink-gray-6"
						>
							{{ paso.frase }}
						</p>
						<router-link
							:to="rutaDeLeccion(proyecto.curso, paso.numero)"
							class="taar-boton mt-4"
						>
							{{ __('Paint this step') }}
						</router-link>
					</div>
				</template>

				<router-link
					v-else
					:to="rutaDeLeccion(proyecto.curso, paso.numero)"
					class="taar-paso taar-foco"
					:style="{ top: `${camino.puntos[i].y}px` }"
				>
					<span
						class="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center"
						:style="{ left: `${camino.puntos[i].x}%` }"
					>
						<Mancha
							:orden="i"
							:estado="paso.hecho ? 'hecho' : 'pendiente'"
							:lado="paso.hecho ? 72 : 66"
						/>
						<component
							:is="paso.hecho ? Check : PincelIcon"
							aria-hidden="true"
							class="absolute mb-1 size-7"
							:class="
								paso.hecho
									? 'text-[#07181f]'
									: 'text-[var(--taar-pendiente-tinta)]'
							"
							:stroke-width="2.2"
						/>
					</span>
					<span
						class="absolute -translate-y-1/2"
						:style="etiqueta(camino.puntos[i].x)"
					>
						<strong
							class="block text-[1.0625rem] font-bold leading-tight"
							:class="paso.hecho ? 'text-ink-gray-9' : 'text-ink-gray-6'"
							>{{ paso.nombre }}</strong
						>
						<span v-if="paso.hecho" class="text-[0.875rem] text-ink-gray-6">
							{{ __('Done') }}
						</span>
					</span>
				</router-link>
			</li>

			<!-- Al final, la medalla por ganar; con la foto entregada, su obra. -->
			<li>
				<span
					v-if="!entregada"
					class="absolute left-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full bg-surface-base"
					:style="{ top: `${camino.obra.y}px` }"
				>
					<Medalla :medalla="medalla" gris class="w-32" />
				</span>
				<span
					v-else
					class="absolute left-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[var(--taar-acento)] bg-surface-base p-1.5"
					:style="{ top: `${camino.obra.y}px` }"
				>
					<img
						v-foto-entera
						:src="
							fallo
								? proyecto.portada
								: proyecto.final?.foto || proyecto.portada
						"
						alt=""
						class="taar-foto block size-28 rounded-full object-cover"
						@sinfoto="fallo = true"
					/>
				</span>
				<div
					v-if="terminado && proyecto.final"
					ref="tarjeta"
					class="taar-tarjeta-del-camino text-center"
					:style="{ top: `${camino.tarjeta}px` }"
				>
					<h2 class="taar-titulo text-[1.875rem]">
						{{ entregada ? __('It is on your wall') : __('You finished it!') }}
					</h2>
					<p class="mt-2 text-[1rem] leading-snug text-ink-gray-6">
						{{
							entregada
								? __('Your piece is already part of your collection.')
								: __('Upload your photo to hang it on your wall.')
						}}
					</p>
					<router-link
						:to="
							entregada
								? { name: 'Obras' }
								: rutaDeLeccion(proyecto.curso, proyecto.final.numero)
						"
						class="taar-boton mt-4"
					>
						{{ entregada ? __('See your pieces') : __('Upload your photo') }}
					</router-link>
				</div>
				<p
					v-else
					class="absolute inset-x-0 text-center text-[0.9375rem] leading-snug text-ink-gray-6"
					:style="{ top: `${camino.obra.y + 74}px` }"
				>
					<strong class="block text-[1.0625rem] font-bold text-ink-gray-9">{{
						__('{0} medal').format(medalla.nombre)
					}}</strong>
					{{
						proyecto.final
							? __('You earn it by uploading the photo of your piece.')
							: __('You earn it by finishing the lessons.')
					}}
				</p>
			</li>
		</ol>
	</div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useElementSize, useEventListener } from '@vueuse/core'
import { Check, Play } from 'lucide-vue-next'
import PincelIcon from '@/components/Icons/PincelIcon.vue'
import CirculoLeccion from '@/components/Estudio/CirculoLeccion.vue'
import Medalla from '@/components/Estudio/Medalla.vue'
import Mancha from '@/components/Estudio/Mancha.vue'
import { rutaDeLeccion } from '@/utils/estudio'
import { sueltasDe, trazarCamino } from '@/utils/caminoDelProyecto'
import { iconoDe } from '@/utils/iconosDeLeccion'
import { loQueToca } from '@/utils/temario'
import { vFotoEntera } from '@/utils/fotoEntera'
import { colorDePintura } from '@/utils/pinturas'

const props = defineProps({
	proyecto: { type: Object, required: true },
	/** Los píxeles de arriba que tapa el encabezado fijo. */
	tapado: { type: Number, default: 0 },
})

const fallo = ref(false)
const hechos = computed(
	() => props.proyecto.pasos.filter((p) => p.hecho).length,
)
const terminado = computed(() => hechos.value === props.proyecto.pasos.length)
const sueltas = computed(() => sueltasDe(props.proyecto))
const toca = computed(() => loQueToca(props.proyecto))
const entregada = computed(() => !!props.proyecto.final?.entregada)
/** La del proyecto: siempre con el borde de los proyectos mensuales. */
const medalla = computed(() => ({
	curso: props.proyecto.curso,
	seccion: 'Proyectos mensuales',
	portada: props.proyecto.portada,
	nombre: props.proyecto.titulo.replace(/^proyecto\s+/i, ''),
}))

// Dentro de un v-for la referencia llega como lista; en la de la obra, suelta.
const tarjeta = ref(null)
const elemento = computed(() =>
	Array.isArray(tarjeta.value) ? tarjeta.value[0] : tarjeta.value,
)
const { height } = useElementSize(
	elemento,
	{ height: 180 },
	{ box: 'border-box' },
)

const camino = computed(() =>
	trazarCamino(
		props.proyecto.pasos,
		height.value || 180,
		terminado.value && !!props.proyecto.final,
		!!props.proyecto.intro,
		sueltas.value,
	),
)
/** Una opcional que no tiene nada antes va en el camino, como las demás. */
const enDesvio = (i) => [24, 76].includes(camino.value.sueltas[i].x)

// Quien ya avanzó abre la pantalla en su paso, no en lo que ya pintó. En el
// primero no hace falta: está arriba, junto al encabezado.
const centrar = async () => {
	if (camino.value.actual === 0) return
	await document.fonts?.ready
	// Dos cuadros: en el primero se mide la tarjeta y el camino se acomoda.
	requestAnimationFrame(() =>
		requestAnimationFrame(() =>
			elemento.value?.scrollIntoView({ block: 'center' }),
		),
	)
}
onMounted(centrar)

// La sesión en vivo llega después y hace crecer el encabezado: se vuelve a
// centrar, salvo que ya haya movido la pantalla.
const movida = ref(false)
for (const gesto of ['wheel', 'touchmove', 'keydown'])
	useEventListener(window, gesto, () => (movida.value = true), {
		passive: true,
		once: true,
	})
watch(
	() => props.tapado,
	() => !movida.value && centrar(),
)

const lugar = (i) => ({
	left: `${camino.value.puntos[i].x}%`,
	top: `${camino.value.puntos[i].y}px`,
})

/** El nombre va del lado que tenga más sitio, pegado a su mancha. */
const etiqueta = (x) =>
	x < 50
		? { left: `calc(${x}% + 3.1rem)`, right: 0 }
		: { right: `calc(${100 - x}% + 3.1rem)`, left: 0, textAlign: 'right' }
</script>

<style>
/* El renglón entero de un paso se toca, no solo su mancha. */
.taar-paso {
	/* Con el teclado, el paso enfocado no queda debajo del encabezado. */
	scroll-margin: calc(3rem + var(--tapado, 0px)) 0 var(--nav-safe);
	position: absolute;
	inset-inline: 0;
	height: 0;
}
.taar-paso::before {
	content: '';
	position: absolute;
	inset: -2.4rem 0;
}
/* Un desvío comparte renglón con el camino: solo se toca lo suyo. */
.taar-desvio::before {
	inset: -1.75rem auto -4.5rem calc(var(--x) - 4.25rem);
	width: 8.5rem;
}
.taar-paso:focus-visible {
	outline: none;
}
.taar-paso:focus-visible strong {
	text-decoration: underline;
	text-decoration-thickness: 2px;
	text-underline-offset: 4px;
}

.taar-tarjeta-del-camino {
	position: absolute;
	inset-inline: 0;
	z-index: 1;
	padding: 1.25rem;
	border: 1px solid var(--taar-linea);
	border-radius: 1.375rem;
	background: var(--taar-tarjeta);
	/* Al centrarla cuentan también, arriba, su mancha y el encabezado fijo, y
	   abajo, la barra. */
	scroll-margin: calc(9.5rem + var(--tapado, 0px)) 0 var(--nav-safe);
}
.taar-tarjeta-del-camino::before {
	content: '';
	position: absolute;
	top: -0.5rem;
	left: calc(50% - 0.625rem);
	width: 1.25rem;
	height: 1.25rem;
	border: solid var(--taar-linea);
	border-width: 1px 0 0 1px;
	border-radius: 3px;
	background: var(--taar-tarjeta);
	transform: rotate(45deg);
}
</style>
