<template>
	<!-- Lo nuevo de la escuela: lo que escribe el equipo, la sesión en vivo y los cursos
	     recientes. Los dos últimos salen solos. Sin nada que contar, no hay sección. -->
	<section v-if="hayAlgo || puedePublicar">
		<div class="mb-4 flex min-h-11 items-center justify-between gap-3">
			<h2 class="taar-titulo text-[1.75rem]">{{ __('News') }}</h2>
			<button
				v-if="puedePublicar"
				type="button"
				class="taar-foco flex min-h-11 items-center gap-1.5 rounded-full text-[0.9375rem] font-bold text-[var(--taar-acento)]"
				@click="abrirHoja(null)"
			>
				<Plus class="size-5" aria-hidden="true" />
				{{ __('Post') }}
			</button>
		</div>

		<div class="grid gap-3.5">
			<article
				v-for="p in publicaciones"
				:key="p.id"
				class="overflow-hidden rounded-[1.125rem] border border-[var(--taar-linea)] bg-[var(--taar-tarjeta)] text-ink-gray-9"
			>
				<header class="flex items-center gap-3 px-4 pt-3.5">
					<img
						v-foto-entera
						src="@/assets/tan-en-vivo.webp"
						alt=""
						loading="lazy"
						class="taar-foto size-10 shrink-0 rounded-full object-cover"
						style="object-position: 52% 30%"
					/>
					<span class="flex-1 leading-tight">
						<strong class="block text-[0.9375rem]">Tan</strong>
						<time :datetime="p.fecha" class="text-[0.875rem] text-ink-gray-6">{{
							cuando(p.fecha)
						}}</time>
					</span>
					<button
						v-if="puedePublicar"
						type="button"
						class="taar-foco grid size-11 place-items-center rounded-full text-ink-gray-6"
						:aria-label="__('Edit this post')"
						@click="abrirHoja(p)"
					>
						<Pencil class="size-[1.125rem]" aria-hidden="true" />
					</button>
					<button
						v-if="puedePublicar"
						type="button"
						class="taar-foco -me-2 -ms-3 grid size-11 place-items-center rounded-full text-ink-gray-6"
						:aria-label="__('Delete this post')"
						@click="porBorrar = p"
					>
						<Trash2 class="size-[1.125rem]" aria-hidden="true" />
					</button>
				</header>
				<p
					class="whitespace-pre-line break-words px-4 pb-4 pt-2.5 text-[1rem] leading-normal"
				>
					{{ p.texto }}
				</p>
				<img
					v-if="p.foto"
					v-foto-entera
					:src="p.foto"
					alt=""
					loading="lazy"
					class="taar-foto block aspect-[4/3] w-full object-cover"
				/>
				<router-link
					v-if="aDonde(p.enlace)"
					:to="aDonde(p.enlace)"
					class="taar-foco flex min-h-[3.125rem] items-center justify-between gap-3 px-4 text-[0.9375rem] font-bold text-[var(--taar-acento)]"
					:class="{ 'border-t border-[var(--taar-linea)]': !p.foto }"
				>
					{{ p.boton || __('See more') }}
					<ChevronRight class="size-[1.125rem] shrink-0" aria-hidden="true" />
				</router-link>
			</article>

			<TarjetaEnVivo v-if="sesion" :sesion="sesion" />
		</div>

		<ul v-if="cursos.length">
			<li
				v-for="c in cursos"
				:key="c.curso"
				class="border-b border-[var(--taar-linea)]"
			>
				<router-link
					:to="c.ruta"
					class="taar-foco flex min-h-[5.25rem] items-center gap-3.5 py-2.5 text-ink-gray-9"
				>
					<FotoCurso
						:src="c.portada"
						class="size-[3.75rem] shrink-0 rounded-xl"
					/>
					<span class="min-w-0 flex-1">
						<span class="block text-[0.875rem] text-ink-gray-6">{{
							c.antetitulo
						}}</span>
						<strong class="block text-[1rem] leading-tight">{{
							c.titulo
						}}</strong>
					</span>
					<ChevronRight
						class="size-[1.125rem] shrink-0 text-ink-gray-6"
						aria-hidden="true"
					/>
				</router-link>
			</li>
		</ul>

		<HojaPublicar
			v-if="puedePublicar"
			v-model="publicando"
			:publicacion="editando"
			@publicada="novedades.reload()"
		/>
		<Hoja
			v-if="puedePublicar"
			:model-value="!!porBorrar"
			:titulo="__('Delete this post?')"
			@update:model-value="porBorrar = null"
		>
			<p class="text-[1rem] leading-normal text-ink-gray-7">
				{{ __('Students will stop seeing it. You cannot undo it.') }}
			</p>
			<button
				type="button"
				class="taar-boton mt-5"
				:disabled="borrando"
				@click="borrar"
			>
				{{ __('Delete') }}
			</button>
		</Hoja>
	</section>
</template>

<script setup>
import { computed, defineAsyncComponent, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { call, toast } from 'frappe-ui'
import { ChevronRight, Pencil, Plus, Trash2 } from 'lucide-vue-next'
import FotoCurso from '@/components/Estudio/FotoCurso.vue'
import Hoja from '@/components/Estudio/Hoja.vue'
import TarjetaEnVivo from '@/components/Estudio/TarjetaEnVivo.vue'
import { vFotoEntera } from '@/utils/fotoEntera'
import { cuando, novedades, renglonesDeCursos } from '@/utils/novedades'

const HojaPublicar = defineAsyncComponent(
	() => import('@/components/Estudio/HojaPublicar.vue'),
)

const props = defineProps({
	/** La próxima sesión en vivo, si hay. */
	sesion: { type: Object, default: null },
	/** Ya tiene el proyecto del mes arriba. */
	conProyecto: { type: Boolean, default: false },
})

onMounted(() => novedades.fetch())
const publicaciones = computed(() => novedades.data?.publicaciones || [])
const cursos = computed(() =>
	renglonesDeCursos(novedades.data?.cursos, props.conProyecto),
)
const puedePublicar = computed(() => !!novedades.data?.puede_publicar)
const hayAlgo = computed(
	() => publicaciones.value.length || cursos.value.length || props.sesion,
)

// El servidor solo guarda rutas de la app; una que ya no exista no lleva botón.
const router = useRouter()
const aDonde = (enlace) => {
	if (!enlace?.startsWith('/lms')) return null
	const ruta = router.resolve(enlace.slice('/lms'.length) || '/')
	return ruta.matched.length ? ruta : null
}

const publicando = ref(false)
/** La que se edita; null = una nueva. */
const editando = ref(null)
const abrirHoja = (p) => {
	editando.value = p
	publicando.value = true
}
const porBorrar = ref(null)
const borrando = ref(false)
const borrar = async () => {
	borrando.value = true
	try {
		await call('taar_lms.novedades.borrar', { id: porBorrar.value.id })
		porBorrar.value = null
		novedades.reload()
	} catch (e) {
		toast.error(e?.messages?.[0] || __('The change was not saved.'))
	} finally {
		borrando.value = false
	}
}
</script>
