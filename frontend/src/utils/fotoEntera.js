/**
 * Las fotos se enseñan cuando están enteras.
 *
 * En el celular la descarga a veces se corta (mala señal, cambiar de app) y el
 * navegador deja en pantalla lo que alcanzó a llegar: la foto a la mitad, para
 * siempre. Aquí la foto espera escondida, se vuelve a pedir si falla y se
 * vuelve a pedir al regresar a la app o a tener señal.
 *
 * - En un componente: `<img v-foto-entera :src="…">`. Si no llega, avisa con el
 *   evento `sinfoto`.
 * - En HTML pintado con `v-html`: `v-fotos-enteras` en quien lo contiene.
 * - Fuera de Vue: `cuidarFoto(img, { alTardar, alFallar, alLlegar })`.
 */

/** Lo que se espera antes de cada reintento. */
const PAUSAS = [1000, 3000]
/** Con esto sin terminar se avisa, pero la descarga sigue: puede ser lenta. */
export const DEMASIADO = 20000
/** Al volver a la app, lo que se le da a la descarga para retomarse sola. */
const GRACIA = 4000

/** Las fotos que faltan por llegar. */
const pendientes = new Map()

/** Otra dirección para la misma foto: con la misma, el navegador puede devolver
 *  la copia rota que guardó. */
export function otraDireccion(src) {
	const limpia = src.replace(/([?&])reintento=\d+&?/, '$1').replace(/[?&]$/, '')
	return `${limpia}${limpia.includes('?') ? '&' : '?'}reintento=${Date.now()}`
}

const estaEntera = (img) => img.complete && img.naturalWidth > 0

export function cuidarFoto(img, { alTardar, alFallar, alLlegar } = {}) {
	soltarFoto(img)
	const src = img.getAttribute('src')
	if (!src || /^(data|blob):/.test(src) || estaEntera(img)) return

	const foto = { intentos: 0, relojes: [] }
	const parar = () => foto.relojes.splice(0).forEach(clearTimeout)

	const vigilar = () => {
		foto.relojes.push(
			setTimeout(() => {
				if (estaEntera(img)) llego()
				else alTardar?.()
			}, DEMASIADO),
		)
	}
	const pedir = () => {
		parar()
		img.setAttribute('src', otraDireccion(img.getAttribute('src')))
		vigilar()
	}
	const llego = () => {
		soltarFoto(img)
		alLlegar?.()
	}
	const fallo = () => {
		parar()
		const pausa = PAUSAS[foto.intentos++]
		if (pausa) foto.relojes.push(setTimeout(pedir, pausa))
		else alFallar?.()
	}

	foto.volverAPedir = () => {
		foto.intentos = 0
		pedir()
	}
	foto.soltar = () => {
		parar()
		img.removeEventListener('load', llego)
		img.removeEventListener('error', fallo)
		img.removeAttribute('data-foto')
	}

	img.dataset.foto = 'esperando'
	img.addEventListener('load', llego)
	img.addEventListener('error', fallo)
	pendientes.set(img, foto)
	vigilar()
}

/** Deja de cuidarla. */
export function soltarFoto(img) {
	pendientes.get(img)?.soltar()
	pendientes.delete(img)
}

/** La pide de nuevo, cuando lo pide la persona. */
export function volverAPedir(img) {
	pendientes.get(img)?.volverAPedir()
}

let alVolver = null
function retomar() {
	if (document.visibilityState === 'hidden') return
	clearTimeout(alVolver)
	alVolver = setTimeout(() => {
		for (const [img, foto] of [...pendientes]) {
			if (!img.isConnected) soltarFoto(img)
			else if (!estaEntera(img)) foto.volverAPedir()
		}
	}, GRACIA)
}
document.addEventListener('visibilitychange', retomar)
window.addEventListener('online', retomar)

const cuidar = (img) =>
	cuidarFoto(img, {
		alFallar: () => img.dispatchEvent(new CustomEvent('sinfoto')),
	})

export const vFotoEntera = {
	mounted: cuidar,
	updated(img, _, ahora, antes) {
		if (ahora.props?.src !== antes.props?.src) cuidar(img)
	},
	unmounted: soltarFoto,
}

/** Para el HTML que se pinta con `v-html`: cuida las fotos de adentro. */
const cuidarLasDeAdentro = (raiz) =>
	raiz.querySelectorAll('img:not([data-foto])').forEach((img) => cuidar(img))
export const vFotosEnteras = {
	mounted: cuidarLasDeAdentro,
	updated: cuidarLasDeAdentro,
	unmounted: (raiz) => raiz.querySelectorAll('img').forEach(soltarFoto),
}
