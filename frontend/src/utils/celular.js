/**
 * El celular se guarda entero (+573001234567) y se edita partido: junto en un
 * campo, un borrado de más se lleva la lada y el número ya no sirve para WhatsApp.
 */
const limpio = (t) => (t || '').replace(/[^\d+]/g, '')

/** `prefijos` es la lista del servidor: { '+52': 'Mexico', … }. */
export function partirCelular(valor, prefijos = {}) {
	const n = limpio(valor)
	if (!n.startsWith('+')) return { lada: '', local: n }
	// De más larga a más corta: +593 antes que +59.
	const lada =
		Object.keys(prefijos)
			.sort((a, b) => b.length - a.length)
			.find((p) => n.startsWith(p)) || n.slice(0, 3)
	return { lada, local: n.slice(lada.length) }
}

/** Vacío si no hay número: una lada sola no es un celular. */
export function unirCelular(lada, local) {
	const n = (local || '').replace(/\D/g, '')
	const l = (lada || '').replace(/\D/g, '')
	return n ? `${l && `+${l}`}${n}` : ''
}

export const ladaDe = (pais, prefijos = {}) =>
	Object.keys(prefijos).find((p) => prefijos[p] === pais) || ''
