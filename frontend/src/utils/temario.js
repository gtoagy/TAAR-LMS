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

	if (materiales && materiales === abierto)
		poner('materiales', { numero: materiales })

	return camino.lecciones
		.filter((numero) => renglones.has(numero))
		.map((numero) => renglones.get(numero))
}
