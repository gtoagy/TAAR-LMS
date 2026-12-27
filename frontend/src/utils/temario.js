/**
 * Todas las lecciones de un proyecto, en su orden, como las enseña la lista de
 * pasos. Los materiales tienen su propio botón: solo salen aquí cuando son la
 * lección abierta, para que quien está en ella sepa dónde va.
 *
 * @param {Object} camino lo que responde taar_lms.estudio.camino
 * @param {string} abierto el número de la lección abierta
 * @returns {Array} `[{ tipo, numero, hecho, ...lo suyo }]`, con tipo
 *   'intro' | 'materiales' | 'paso' | 'otra' | 'final'
 */
export function temarioDe(camino, abierto = '') {
	const { intro, pasos, final, materiales, otras = [] } = camino
	const renglones = new Map()
	const poner = (tipo, x, mas) =>
		x && renglones.set(x.numero, { ...x, tipo, ...mas })

	otras.forEach((x) => poner('otra', x, { hecho: x.hecha }))
	pasos.forEach((x, orden) => poner('paso', x, { orden }))
	poner('intro', intro, { hecho: intro?.hecha })
	poner('final', final, { hecho: final?.entregada })

	// Si la lista va debajo del video de introducción, esa lección ya está arriba.
	if (materiales && materiales === abierto && !renglones.has(materiales))
		poner('materiales', { numero: materiales })

	return camino.lecciones
		.filter((numero) => renglones.has(numero))
		.map((numero) => renglones.get(numero))
}

/** Hasta aquí, los capítulos de un curso caben abiertos sin tener que buscar. */
const POCAS = 15

export const esLargo = ({ lecciones }) => lecciones.length > POCAS

/**
 * El temario de un curso, por capítulos. Como en los proyectos, la lección que es
 * solo la lista de materiales vive en su botón y sale aquí cuando está abierta.
 *
 * @returns {Array} `[{ numero, titulo, hechas, lecciones }]`; las lecciones que se
 *   practican llevan `orden`, seguido en todo el curso, para su mancha
 */
export function capitulosDe({ capitulos }, abierto = '') {
	let orden = 0
	return capitulos
		.map(({ titulo, lecciones }, i) => {
			const suyas = lecciones
				.filter((l) => l.tipo !== 'materiales' || l.numero === abierto)
				.map((l) => ({
					...l,
					hecho: l.hecha,
					orden: l.tipo === 'leccion' ? orden++ : undefined,
				}))
			return {
				numero: i + 1,
				titulo,
				hechas: suyas.filter((l) => l.hecho).length,
				lecciones: suyas,
			}
		})
		.filter((c) => c.lecciones.length)
}

/**
 * De qué lección sale la lista de materiales que abre el botón, o '' si no lo hay.
 * En un curso es la del capítulo; en un proyecto, la única. Quien está en la lección
 * escrita solo para eso ya la tiene delante.
 */
export function materialesPara({ capitulos, materiales, intro }, abierto) {
	if (!capitulos)
		return materiales !== abierto || intro?.numero === abierto
			? materiales || ''
			: ''
	const capitulo = capitulos.find((c) =>
		c.lecciones.some((l) => l.numero === abierto)
	)
	const abierta = capitulo?.lecciones.find((l) => l.numero === abierto)
	return abierta?.tipo === 'materiales' ? '' : capitulo?.materiales || ''
}

const ES_VIDEO = ({ type, data }) =>
	type === 'embed' ||
	(type === 'upload' && /mp4|mov|webm|video/i.test(data?.file_type || ''))

/**
 * Lo que se enseña en el botón de materiales: la lección tal cual, o solo su lista
 * cuando va debajo de un video.
 */
export function soloMateriales(blocks) {
	if (!blocks.some(ES_VIDEO)) return blocks
	const desde = blocks.findIndex(
		(b) => b.type === 'header' && /material/i.test(b.data?.text || '')
	)
	return blocks.slice(Math.max(desde, 0)).filter((b) => !ES_VIDEO(b))
}
