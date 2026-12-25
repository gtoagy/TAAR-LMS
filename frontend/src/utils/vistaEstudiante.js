import { ref } from 'vue'
import { call, toast } from 'frappe-ui'
import { getLmsBasePath } from '@/utils/basePath'

/**
 * Ver la escuela como un estudiante, desde la cuenta de administración.
 *
 * La sesión no cambia. Mientras la vista está puesta, esta pestaña manda una
 * cabecera en cada llamada y el servidor contesta como un estudiante de prueba.
 * Vive en sessionStorage a propósito: las demás pestañas siguen igual, y al
 * cerrar esta se vuelve a ser quien se era.
 *
 * main.js lo importa antes que nada, para que ninguna llamada salga sin la
 * cabecera.
 */
const CLAVE = 'taar-vista'
const CABECERA = 'X-TAAR-Vista'

export const TIPOS = {
	mensual: {
		nombre: 'Monthly pass',
		detalle: 'The project of the month and the included courses',
	},
	anual: { nombre: 'Annual pass', detalle: 'All the courses' },
	suelto: {
		nombre: 'Just one course',
		detalle: 'Bought Mascotas and has no membership',
	},
	nuevo: { nombre: 'No purchases', detalle: 'Everything locked, with prices' },
}

const leer = () => {
	try {
		const tipo = sessionStorage.getItem(CLAVE)
		return Object.hasOwn(TIPOS, tipo) ? tipo : null
	} catch {
		return null
	}
}

/** El tipo de estudiante de esta pestaña, o null. No cambia sin recargar. */
export const vista = leer()

/** Abre la hoja para elegir (HojaVista.vue). */
export const eligiendoVista = ref(false)

export const avisarQueNoSePuede = () =>
	toast.info(__('In the student view this is not available'))

/**
 * frappe-ui guarda respuestas en el navegador para pintarlas mientras llegan las
 * nuevas. Son de otra cuenta: sin borrarlas, por un momento se vería lo ajeno.
 */
function olvidarRespuestas() {
	return new Promise((listo) => {
		setTimeout(listo, 1000)
		try {
			const pedido = indexedDB.open('keyval-store')
			pedido.onerror = listo
			pedido.onsuccess = () => {
				const base = pedido.result
				if (!base.objectStoreNames.contains('keyval')) return listo()
				const cambio = base.transaction('keyval', 'readwrite')
				cambio.objectStore('keyval').clear()
				cambio.oncomplete = cambio.onerror = listo
			}
		} catch {
			listo()
		}
	})
}

const irA = async (ruta) => {
	await olvidarRespuestas()
	window.location.replace(`/${getLmsBasePath()}/${ruta}`)
}

export async function verComoEstudiante(tipo, deCero = false) {
	await call('taar_lms.vista.entrar', { tipo, de_cero: deCero })
	sessionStorage.setItem(CLAVE, tipo)
	return irA('')
}

export function salirDeLaVista() {
	sessionStorage.removeItem(CLAVE)
	return irA('yo')
}

const esDeLaApi = (url) => {
	const { origin, pathname } = new URL(url, window.location.href)
	return origin === window.location.origin && pathname.startsWith('/api/')
}

/** Todo lo que sale de esta pestaña hacia el servidor lleva la cabecera. */
function marcarLlamadas() {
	const pedir = window.fetch
	window.fetch = async (entrada, opciones) => {
		const url = entrada instanceof Request ? entrada.url : String(entrada)
		if (!esDeLaApi(url)) return pedir.call(window, entrada, opciones)
		const pedido = new Request(entrada, opciones)
		pedido.headers.set(CABECERA, vista)
		const respuesta = await pedir.call(window, pedido)
		// Se acabó la sesión: al volver a entrar no se sigue en la vista.
		if (respuesta.status === 401) sessionStorage.removeItem(CLAVE)
		return respuesta
	}

	const { open } = XMLHttpRequest.prototype
	XMLHttpRequest.prototype.open = function (metodo, url, ...resto) {
		const abierto = open.call(this, metodo, url, ...resto)
		if (esDeLaApi(url)) this.setRequestHeader(CABECERA, vista)
		return abierto
	}

	// No admite cabeceras: lo mandaría la cuenta de administración.
	const mandar = navigator.sendBeacon?.bind(navigator)
	if (mandar) navigator.sendBeacon = (url, datos) => esDeLaApi(url) || mandar(url, datos)

	// Lo mismo con los enlaces que salen de la app: el cobro sería de verdad.
	document.addEventListener(
		'click',
		(e) => {
			const enlace = e.target.closest?.('a[href]')
			if (!enlace) return
			const { origin, pathname } = new URL(enlace.href)
			if (origin !== window.location.origin) return
			if (!/^\/(api|comprar|kit-pedido|pago-|regalo|canjear)/.test(pathname)) return
			e.preventDefault()
			e.stopPropagation()
			avisarQueNoSePuede()
		},
		true,
	)
}

if (vista) marcarLlamadas()
