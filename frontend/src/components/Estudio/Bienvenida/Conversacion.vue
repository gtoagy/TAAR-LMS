<template>
	<!-- Un ejemplo de lo que pasa en el grupo: alguien pregunta y le contestan. -->
	<div
		role="img"
		:aria-label="
			__(
				'An example chat from the group: someone asks which brush to use for fur, two classmates suggest one and they share the result',
			)
		"
		class="flex h-[clamp(15rem,calc(100dvh-26rem),26.875rem)] w-full max-w-[26.875rem] flex-col overflow-hidden rounded-[1.5rem] border border-[var(--taar-linea)] bg-[var(--taar-suave)] text-ink-gray-9 lg:h-[32.5rem] lg:bg-surface-base"
	>
		<div
			class="flex shrink-0 items-center gap-2.5 border-b border-[var(--taar-linea)] bg-[var(--taar-tarjeta)] px-3.5 py-2"
		>
			<span class="relative">
				<Mancha :orden="0" estado="hecho" :lado="36" mini />
				<UsersRound
					class="absolute inset-0 m-auto size-[1.125rem] text-[#07181f]"
				/>
			</span>
			<span class="flex flex-col leading-tight">
				<strong class="text-[0.9375rem]">Comunidad TanArtistic</strong>
				<span class="text-[0.75rem] text-ink-gray-6">Caro, Luis, Sofi, tú</span>
			</span>
		</div>
		<div
			class="flex min-h-0 flex-1 flex-col justify-end overflow-hidden p-3 pt-0 text-[0.9375rem] leading-snug"
		>
			<div v-for="m in visibles" :key="m.clave" class="taar-llega shrink-0">
				<div v-if="!m.de" class="flex justify-end pb-0.5 ps-11 pt-1">
					<div
						class="relative rounded-[1.125rem] rounded-ee-[0.3125rem] bg-[#605fd8] text-white"
						:class="m.foto ? 'mb-5 w-[13.75rem] p-[0.3125rem]' : 'px-3 py-2'"
					>
						<img
							v-if="m.foto"
							v-foto-entera
							:src="m.foto"
							alt=""
							class="taar-foto mb-1.5 block h-[6.375rem] w-full rounded-[0.875rem] object-cover object-[50%_30%]"
						/>
						<span :class="{ 'block px-1.5 pb-1': m.foto }">
							{{ m.texto
							}}<span class="taar-hora text-white/85">{{ m.hora }}</span>
						</span>
						<span
							v-if="m.foto && momento >= REACCION"
							class="taar-brinca absolute -bottom-5 start-2.5 rounded-full border border-[var(--taar-linea)] bg-[var(--taar-tarjeta)] px-2 py-0.5 text-[0.875rem]"
							>💜👏🏼</span
						>
					</div>
				</div>
				<div v-else class="flex items-end gap-2 pb-0.5 pe-8 pt-1">
					<span class="relative">
						<Mancha :orden="m.mancha" estado="hecho" :lado="32" mini />
						<b
							class="absolute inset-0 grid place-items-center text-[0.875rem] text-[#07181f]"
							>{{ m.de[0] }}</b
						>
					</span>
					<span
						v-if="m.escribe"
						class="taar-puntos flex gap-1.5 rounded-[1.125rem] rounded-es-[0.3125rem] bg-[var(--taar-tarjeta)] p-3.5"
						><i /><i /><i
					/></span>
					<div
						v-else
						class="min-w-0 rounded-[1.125rem] rounded-es-[0.3125rem] bg-[var(--taar-tarjeta)] px-3 py-2"
					>
						<strong
							class="block text-[0.8125rem] text-[color:var(--taar-acento)]"
							>{{ m.de }}</strong
						>
						{{ m.texto
						}}<span class="taar-hora text-ink-gray-6">{{ m.hora }}</span>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { UsersRound } from 'lucide-vue-next'
import Mancha from '@/components/Estudio/Mancha.vue'
import pelaje from '@/assets/bienvenida/chat-pelaje.webp'
import { vFotoEntera } from '@/utils/fotoEntera'

/** `en` y `hasta`: segundos desde que empieza la conversación. */
const MENSAJES = [
	{ en: 0.3, texto: 'oigan, con qué pincel hacen los pelitos?', hora: '8:20' },
	{ en: 2.7, texto: 'el mío está muy grueso', hora: '8:20' },
	{ en: 5.1, hasta: 6.3, de: 'Caro', mancha: 0, escribe: true },
	{
		en: 6.3,
		de: 'Caro',
		mancha: 0,
		texto: 'yo uso uno #4 de punta redonda',
		hora: '8:22',
	},
	{
		en: 8.5,
		de: 'Luis',
		mancha: 2,
		texto: 'Yo uso un delineador para los detalles 👌🏼',
		hora: '8:23',
	},
	{
		en: 10.8,
		foto: pelaje,
		texto: 'Mil gracias, así quedó!! 🫶🏼',
		hora: '9:47',
	},
].map((m, clave) => ({ ...m, clave }))
const REACCION = 12.2
const VUELTA = 17

const quieta = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const momento = ref(quieta ? VUELTA : 0)
const visibles = computed(() =>
	MENSAJES.filter(
		(m) => momento.value >= m.en && momento.value < (m.hasta || 99),
	),
)

let reloj
onMounted(() => {
	if (quieta) return
	const inicio = Date.now()
	reloj = setInterval(() => {
		momento.value = ((Date.now() - inicio) / 1000) % VUELTA
	}, 100)
})
onBeforeUnmount(() => clearInterval(reloj))
</script>

<style scoped>
.taar-hora {
	float: right;
	margin: 0.3125rem 0 -0.125rem 0.625rem;
	font-size: 0.6875rem;
	line-height: 1.3;
}
.taar-llega {
	overflow: hidden;
	animation: taar-llega 0.5s cubic-bezier(0.2, 0.8, 0.3, 1) both;
}
@keyframes taar-llega {
	from {
		max-height: 0;
		opacity: 0;
		transform: translateY(10px);
	}
	to {
		max-height: 13rem;
	}
}
.taar-brinca {
	animation: taar-brinca 0.45s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}
@keyframes taar-brinca {
	from {
		transform: scale(0);
	}
}
.taar-puntos i {
	width: 7px;
	height: 7px;
	border-radius: 50%;
	background: var(--ink-gray-6);
	animation: taar-punto 1.1s ease infinite;
}
.taar-puntos i:nth-child(2) {
	animation-delay: 0.15s;
}
.taar-puntos i:nth-child(3) {
	animation-delay: 0.3s;
}
@keyframes taar-punto {
	0%,
	60%,
	100% {
		opacity: 0.45;
		transform: none;
	}
	30% {
		opacity: 1;
		transform: translateY(-4px);
	}
}
@media (prefers-reduced-motion: reduce) {
	.taar-llega,
	.taar-brinca {
		animation: none;
	}
}
</style>
