import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getSidebarLinks } from '@/utils'
import { useSettings } from '@/stores/settings'
import { usersStore } from '@/stores/user'
import { useScreenSize } from '@/utils/composables'
import { esDelEquipo } from '@/utils/estudio'

/**
 * La navegación del móvil, sacada de la lista única de `getSidebarLinks`.
 *
 * Todo es `computed` a propósito: cualquier dato que llegue tarde (la sesión,
 * los programas, las banderas de LMS Settings) redibuja la barra solo.
 *
 * Reglas (docs/navegacion-y-tipografia.md):
 * - Cuatro destinos. Sin sesión son tres: Inicio no existe para un invitado.
 * - Lo que no cabe en la barra vive en «Yo», no en una hoja de «Más».
 */

/** La clave con la que LMS Settings apaga un destino: «Live sessions» → live_sessions. */
const claveDe = (label) => label.toLowerCase().split(' ').join('_')

/** ¿La ruta actual es una de las de este destino? Mira también las rutas hijas (Perfil). */
export function esDeLaRuta(item, route) {
	if (!item?.activeFor?.length) return false
	return route.matched.some((r) => item.activeFor.includes(r.name))
}

export function useNavegacionMovil() {
	const route = useRoute()
	const { userResource } = usersStore()
	const { sidebarSettings, programs } = useSettings()

	if (!sidebarSettings.fetched && !sidebarSettings.loading) sidebarSettings.reload()
	watch(
		() => userResource.data,
		(usuaria) => {
			if (usuaria && !programs.fetched && !programs.loading) programs.reload()
		},
		{ immediate: true }
	)

	/** Los grupos de la lista, ya filtrados por condición y por LMS Settings. */
	const grupos = computed(() => {
		// Hasta saber qué destinos están apagados no se pinta nada: con la lista
		// sin filtrar salían durante un instante Grupos, Empleos, Estadísticas...
		const flags = sidebarSettings.data
		if (!flags) return []
		const apagados = Object.keys(flags).filter((k) => !parseInt(flags[k]))
		return getSidebarLinks(true)
			.map((grupo) => ({
				...grupo,
				items: grupo.items.filter((i) => !apagados.includes(claveDe(i.label))),
			}))
			.filter((grupo) => grupo.items.length)
	})

	const pestanas = computed(() =>
		grupos.value
			.flatMap((g) => g.items)
			.filter((i) => i.pestana)
			.sort((a, b) => a.pestana - b.pestana)
			.slice(0, 4)
	)

	/** Lo que no es pestaña: el apartado «Administrar» de «Yo». */
	const administrar = computed(() =>
		grupos.value
			.flatMap((g) => g.items)
			.filter((i) => !i.pestana && i.action !== 'commandPalette')
	)

	/** La pestaña marcada. `null` = una ruta que no sale en la barra. */
	const indiceActivo = computed(() => {
		const i = pestanas.value.findIndex((t) => esDeLaRuta(t, route))
		return i === -1 ? null : i
	})

	return { pestanas, administrar, indiceActivo }
}

/**
 * Las pantallas que llevan la barra superior del móvil, con el único <h1>.
 *
 * Es una lista cerrada a propósito: solo las que ya escondían su propia cabecera
 * en el móvil, o que son de TanArtistic. Proyecto y Yo no están: traen su propio
 * encabezado. Lección, Detalle del curso y las
 * pantallas de administración conservan su cabecera de upstream, que trae
 * controles que hacen falta (el índice del curso, guardar, crear).
 */
const PANTALLAS_CON_BARRA = [
	'Profile',
	'Soporte',
	'Seguimiento',
	'Opiniones',
]

/** Títulos de las pantallas que no salen en la navegación. */
const TITULOS_EXTRA = {
	Profile: 'Profile',
}

/** Las que se abren desde otra: arriba a la izquierda llevan la flecha a ella. */
const VOLVER_A = {
	Profile: 'Yo',
	Soporte: 'Yo',
	Seguimiento: 'Yo',
	Opiniones: 'Yo',
}

/**
 * El título de la barra superior, sacado de la ruta y de la misma lista de
 * destinos: no hay que alimentarlo desde cada pantalla y nunca queda en blanco
 * mientras carga. `null` = esta pantalla no lleva barra.
 *
 * `etiquetaTitulo` es para las pantallas: con la barra puesta, el <h1> ya está
 * arriba y lo suyo pasa a <h2>.
 */
export function useTituloMovil() {
	const route = useRoute()
	const { userResource } = usersStore()
	const { isMobile } = useScreenSize()

	const titulo = computed(() => {
		if (!isMobile.value) return null
		const pantalla = route.matched[0]?.name
		if (!PANTALLAS_CON_BARRA.includes(pantalla)) return null
		// El de un alumno trae su encabezado (pages/Estudio/Perfil.vue).
		if (pantalla === 'Profile' && !esDelEquipo(userResource.data)) return null
		// El perfil de otra persona no es «Mi perfil»: se queda sin barra.
		if (
			pantalla === 'Profile' &&
			route.params.username !== userResource.data?.username
		)
			return null
		const destino = getSidebarLinks(true)
			.flatMap((g) => g.items)
			.find((i) => i.to === pantalla)
		const label = destino?.label || TITULOS_EXTRA[pantalla]
		return label ? __(label) : null
	})

	const etiquetaTitulo = computed(() => (titulo.value ? 'h2' : 'h1'))
	const volverA = computed(() => VOLVER_A[route.matched[0]?.name] || null)

	return { titulo, etiquetaTitulo, volverA }
}
