/** La página de Cursos: en qué sección va cada uno, los filtros y la lupa.
 *
 * La sección es la categoría del curso y los filtros son sus etiquetas; las dos
 * se editan en la ficha del curso. Por eso aquí van escritas en español: son
 * datos de la escuela, no textos de la app. */

/** El orden de la página. Una categoría que no esté aquí va al final. */
const SECCIONES = [
	'Proyectos mensuales',
	'Cursos desde cero',
	'Fundas de celular',
	'Más proyectos',
	'Emprende con tu arte',
]
const MENSUALES = SECCIONES[0]
const SIN_SECCION = 'Más proyectos'

export const WORKSHOP = 'Workshops en vivo'

/** Los grupos del filtro. Una etiqueta que no esté aquí sale en Tema. */
const TEMA = 'tema'
const ETIQUETAS = {
	[TEMA]: [
		'Mascotas',
		'Retratos',
		'Naturaleza',
		'Obras famosas',
		'Técnicas',
		'Negocio',
	],
	nivel: ['Principiante', 'Intermedio', 'Avanzado'],
	superficie: ['Funda', 'Lienzo', 'Papel'],
	formato: [WORKSHOP],
}
const AVANCES = ['sin-empezar', 'a-medias', 'terminados']

/** Otras palabras con las que alguien buscaría lo mismo. */
const TAMBIEN = {
	mascotas: 'perro perrito gato animal',
	retratos: 'rostro cara persona',
	naturaleza: 'paisaje cielo mar flores',
	funda: 'celular',
	negocio: 'vender emprender precio redes',
}

/** Sin acentos ni mayúsculas: «nenufares» encuentra «Nenúfares». */
export const llano = (t) =>
	String(t || '')
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.trim()

const orden = (lista, x) => {
	const i = lista.findIndex((y) => llano(y) === llano(x))
	return i < 0 ? lista.length : i
}

/* ── Las secciones ────────────────────────────────────────────────────────── */

/** [{ titulo, cursos }], en el orden de la página y sin secciones vacías. */
export function porSecciones(cursos) {
	const mapa = new Map()
	for (const c of cursos) {
		const titulo = c.es_proyecto ? MENSUALES : c.seccion || SIN_SECCION
		mapa.set(titulo, [...(mapa.get(titulo) || []), c])
	}
	return [...mapa]
		.map(([titulo, lista]) => ({
			titulo,
			mensuales: titulo === MENSUALES,
			cursos:
				titulo === MENSUALES
					? lista.sort(
							(a, b) =>
								b.del_mes - a.del_mes ||
								String(b.fecha).localeCompare(String(a.fecha)),
						)
					: lista.sort((a, b) => a.proximamente - b.proximamente),
		}))
		.sort((a, b) => orden(SECCIONES, a.titulo) - orden(SECCIONES, b.titulo))
}

/** Reparte en dos columnas lo más parejas que se pueda, sin perder el orden. */
export function enDosColumnas(secciones, alto = (s) => s.cursos.length + 1) {
	const altos = secciones.map(alto)
	const total = altos.reduce((a, b) => a + b, 0)
	let mejor = null
	// La primera siempre va a la izquierda. Son pocas: se prueban todas.
	for (let m = 1; m < 1 << secciones.length; m += 2) {
		const izquierda = altos.reduce(
			(a, h, i) => a + ((m >> i) & 1 ? h : 0),
			0,
		)
		const falta = Math.abs(total - 2 * izquierda)
		if (!mejor || falta < mejor.falta) mejor = { m, falta }
	}
	const en = (lado) =>
		secciones.filter((_, i) => ((mejor?.m >> i) & 1) === lado)
	return [en(1), en(0)]
}

/* ── Los filtros ──────────────────────────────────────────────────────────── */

const avanceDe = (c) =>
	AVANCES[!c.inscrito || !c.avance ? 0 : c.avance < 100 ? 1 : 2]

const tiene = (curso, id) =>
	id === avanceDe(curso) || curso.etiquetas.some((e) => llano(e) === id)

/** Los grupos con lo que de verdad hay en el catálogo. El avance solo le sirve
 *  a quien tiene cursos. */
export function gruposDe(cursos, conAvance) {
	const vistas = new Map()
	for (const e of cursos.flatMap((c) => c.etiquetas))
		if (!vistas.has(llano(e))) vistas.set(llano(e), e)
	const conocidas = Object.values(ETIQUETAS).flat().map(llano)
	const grupos = Object.entries(ETIQUETAS).map(([id, lista]) => ({
		id,
		opciones: [
			...lista.filter((e) => vistas.has(llano(e))),
			...(id === TEMA
				? [...vistas]
						.filter(([k]) => !conocidas.includes(k))
						.map(([, e]) => e)
				: []),
		].map((e) => ({ id: llano(e), nombre: e })),
	}))
	if (conAvance)
		grupos.push({ id: 'avance', opciones: AVANCES.map((id) => ({ id })) })
	return grupos.filter((g) => g.opciones.length)
}

/** Dentro de un grupo suma; entre grupos se tienen que cumplir todos. */
export function filtrar(cursos, grupos, elegidas) {
	const exige = grupos
		.map((g) =>
			g.opciones.map((o) => o.id).filter((id) => elegidas.includes(id)),
		)
		.filter((ids) => ids.length)
	return cursos.filter((c) =>
		exige.every((ids) => ids.some((id) => tiene(c, id))),
	)
}

/** Cuántos cursos daría esa opción con lo elegido en los otros grupos. */
export function cuantosDaria(cursos, grupos, elegidas, grupo, id) {
	const suyas = grupo.opciones.map((o) => o.id)
	return filtrar(cursos, grupos, [
		...elegidas.filter((e) => !suyas.includes(e)),
		id,
	]).length
}

/** Pone o quita una opción. Si con eso no queda ningún curso, suelta lo de los
 *  otros grupos: el filtro nunca enseña una lista vacía. */
export function alternar(cursos, grupos, elegidas, grupo, id) {
	const nuevas = elegidas.includes(id)
		? elegidas.filter((e) => e !== id)
		: [...elegidas, id]
	if (filtrar(cursos, grupos, nuevas).length) return nuevas
	const suyas = grupo.opciones.map((o) => o.id)
	return nuevas.filter((e) => suyas.includes(e))
}

/* Cómo se llaman en pantalla. */
const NOMBRES = {
	tema: () => __('Topic'),
	nivel: () => __('Level'),
	superficie: () => __('Where you paint'),
	formato: () => __('Format'),
	avance: () => __('Your progress'),
}
const NOMBRES_DE_AVANCE = {
	'sin-empezar': () => __('Not started'),
	'a-medias': () => __('Halfway'),
	terminados: () => __('Completed ones'),
}

export const tituloDe = (id) => NOMBRES[id]()
/** Una etiqueta es un dato de la escuela y se enseña tal cual. */
export const nombreDe = (opcion) =>
	opcion.nombre || NOMBRES_DE_AVANCE[opcion.id]()

/* ── La lupa ──────────────────────────────────────────────────────────────── */

const palabras = (t) =>
	llano(t)
		.split(/[^\p{L}\p{N}]+/u)
		.filter(Boolean)

/** Busca en el título, las etiquetas, la sección y la frase del curso. */
export function buscar(cursos, texto) {
	const pedidas = palabras(texto).map((p) =>
		p.length > 4 ? p.replace(/s$/, '') : p,
	)
	return cursos.filter((c) => {
		const suyas = palabras(
			[
				c.titulo,
				c.seccion,
				c.sobre,
				...c.etiquetas.flatMap((e) => [e, TAMBIEN[llano(e)]]),
			].join(' '),
		)
		return pedidas.every((p) => suyas.some((s) => s.startsWith(p)))
	})
}
