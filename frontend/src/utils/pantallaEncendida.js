// Que la pantalla no se apague mientras se pinta con el video. En pausa aguanta
// un rato más, porque se pausa para alcanzar a la maestra; el tope es por si
// alguien deja la lección abierta y se va.

export const TOPE_EN_PAUSA_MS = 10 * 60 * 1000

export const crearPantallaEncendida = () => {
	let quiere = false
	let pidiendo = false
	let candado = null
	let tope = null

	const pedir = async () => {
		if (!quiere || candado || pidiendo || document.hidden) return
		pidiendo = true
		try {
			const nuevo = await navigator.wakeLock?.request('screen')
			if (!nuevo) return
			if (!quiere) return void nuevo.release()
			candado = nuevo
			nuevo.addEventListener('release', () => (candado = null))
		} catch {
			// Con poca batería el teléfono dice que no: se queda como estaba.
		} finally {
			pidiendo = false
		}
	}

	const soltar = () => {
		quiere = false
		clearTimeout(tope)
		candado?.release()
		candado = null
	}

	// Al cambiar de app el sistema lo suelta solo: se vuelve a pedir al regresar.
	document.addEventListener('visibilitychange', pedir)

	return {
		encender() {
			clearTimeout(tope)
			quiere = true
			pedir()
		},
		enPausa() {
			clearTimeout(tope)
			tope = setTimeout(soltar, TOPE_EN_PAUSA_MS)
		},
		apagar() {
			soltar()
			document.removeEventListener('visibilitychange', pedir)
		},
	}
}
