/**
 * Todas las lecciones de un proyecto, en su orden, como las enseña la lista de
 * pasos. Los materiales tienen su propio botón: en la lista solo salen cuando son la
 * lección abierta, para que quien está en ella sepa dónde va. La tira de la lección sí
 * los enseña siempre (`conMateriales`).
 *
 * @param {Object} camino lo que responde taar_lms.estudio.camino
 * @param {string} abierto el número de la lección abierta
 * @returns {Array} `[{ tipo, numero, hecho, ...lo suyo }]`, con tipo
 *   'intro' | 'materiales' | 'paso' | 'otra' | 'final'
 */
export function temarioDe(camino, abierto = '', conMateriales = false) {
	const { intro, pasos, final, materiales, otras = [] } = camino
	const renglones = new Map()
	const poner = (tipo, x, mas) =>
		x && renglones.set(x.numero, { ...x, tipo, ...mas })

	otras.forEach((x) => poner('otra', x, { hecho: x.hecha }))
	pasos.forEach((x, orden) => poner('paso', x, { orden }))
	poner('intro', intro, { hecho: intro?.hecha })
	poner('final', final, { hecho: final?.entregada })

	// Si la lista va debajo del video de introducción, esa lección ya está arriba.
	if (
		materiales &&
		(conMateriales || materiales === abierto) &&
		!renglones.has(materiales)
	)
		poner('materiales', {
			numero: materiales,
			hecho: !!camino.materiales_vistos,
		})

	return camino.lecciones
		.filter((numero) => renglones.has(numero))
		.map((numero) => renglones.get(numero))
}

/**
 * Lo que toca hacer ahora en un proyecto: el paso que sigue o, si antes de él quedó una
 * lección sin ver (la introducción, las fotos de referencia), esa. Solo mira entre lo
 * último que pintó y ese paso: a quien ya va adelante no se le regresa. Lo opcional no
 * detiene a nadie.
 *
 * @returns {Object|undefined} un renglón de `temarioDe`
 */
export function loQueToca(camino) {
	const renglones = temarioDe(camino)
	const paso = renglones.findIndex((r) => r.tipo === 'paso' && !r.hecho)
	if (paso === -1) return
	const pintado = renglones
		.slice(0, paso)
		.map((r) => r.tipo)
		.lastIndexOf('paso')
	return renglones
		.slice(pintado + 1, paso + 1)
		.find((r) => !r.hecho && !r.opcional)
}

/** Las lecciones con las fotos de referencia que tocan aquí: las del proyecto o las del capítulo. */
export function referenciasPara({ capitulos, referencias }, abierto) {
	if (!capitulos) return referencias || []
	return (
		capitulos.find((c) => c.lecciones.some((l) => l.numero === abierto))
			?.referencias || []
	)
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
		c.lecciones.some((l) => l.numero === abierto),
	)
	const abierta = capitulo?.lecciones.find((l) => l.numero === abierto)
	return abierta?.tipo === 'materiales' ? '' : capitulo?.materiales || ''
}

const ES_VIDEO = ({ type, data }) =>
	type === 'embed' ||
	(type === 'upload' && /mp4|mov|webm|video/i.test(data?.file_type || ''))

/**
 * Lo que se enseña en el botón de materiales: desde el título de la primera lista,
 * sin el saludo ni el video, que se quedan en la lección. El título que solo dice
 * «Materiales» sobra, porque la hoja ya se llama así. Sin lista va todo.
 */
export function soloMateriales(blocks) {
	const escrito = blocks.filter((b) => !ES_VIDEO(b))
	let desde = escrito.findIndex((b) => b.type === 'list')
	if (desde < 0) return escrito
	while (escrito[desde - 1]?.type === 'header') desde--
	if (/material/i.test(escrito[desde].data?.text || '')) desde++
	return escrito.slice(desde)
}
