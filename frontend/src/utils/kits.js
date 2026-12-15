import { createResource } from 'frappe-ui'

/**
 * Los kits de materiales (taar_lms.kits). Las cifras y lo que se puede pedir los
 * decide siempre el servidor; aquí solo se enseñan.
 *
 * El catálogo lo usa la Tienda (kits de cada curso y Gift Cards). El bloque de
 * la lección pide lo suyo con `kit_de_leccion`.
 */
export const catalogoKits = createResource({
	url: 'taar_lms.kits.catalogo',
	cache: 'Catalogo de materiales TAAR',
})

let pedido = false

export function pedirCatalogo() {
	if (pedido) return
	pedido = true
	catalogoKits.fetch()
}

/** Pesos como los enseña la escuela, desde centavos: «$1,690». */
export function pesos(centavos) {
	const cifra = (centavos || 0) / 100
	return (
		'$' +
		cifra.toLocaleString('es-MX', {
			minimumFractionDigits: centavos % 100 ? 2 : 0,
			maximumFractionDigits: 2,
		})
	)
}

function fecha(d) {
	return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })
}

function masHabiles(desde, n) {
	const d = new Date(desde)
	let k = 0
	while (k < n) {
		d.setDate(d.getDate() + 1)
		if (d.getDay() !== 0 && d.getDay() !== 6) k++
	}
	return d
}

function rango(a, b) {
	const primera = a.getMonth() === b.getMonth() ? String(a.getDate()) : fecha(a)
	return __('between {0} and {1}').format(primera, fecha(b))
}

/** «entre el 18 y el 23 de diciembre», contando días hábiles desde hoy. */
export function rangoDeLlegada(min = 5, max = 8, desde = new Date()) {
	return rango(masHabiles(desde, min), masHabiles(desde, max))
}

/** Lo mismo con las fechas que ya calculó el servidor para un pedido. */
export function rangoDelPedido(llega) {
	if (!llega?.desde) return ''
	const d = (s) => new Date(s + 'T12:00:00')
	return rango(d(llega.desde), d(llega.hasta))
}

export function fechaCorta(texto) {
	if (!texto) return ''
	const d = new Date(texto.replace(' ', 'T'))
	if (isNaN(d)) return ''
	return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
}
