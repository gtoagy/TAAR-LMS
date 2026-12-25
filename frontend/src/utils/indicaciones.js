/**
 * Las listas de una lección como indicaciones que se van pintando.
 *
 * El editor las dibuja como una lista cualquiera. Aquí cada renglón se vuelve
 * una casilla y lo marcado se queda en este dispositivo: es una ayuda para no
 * perderse mientras se pinta, no un avance que haya que guardar en el servidor.
 */
const clave = (leccion) => `taar-indicaciones:${leccion}`

const leer = (leccion) => {
	try {
		const guardado = JSON.parse(localStorage.getItem(clave(leccion)))
		return Array.isArray(guardado) ? guardado : []
	} catch {
		return []
	}
}

const guardar = (leccion, hechas) => {
	try {
		if (hechas.length)
			localStorage.setItem(clave(leccion), JSON.stringify(hechas))
		else localStorage.removeItem(clave(leccion))
	} catch {
		/* sin almacenamiento, se pintan igual mientras la lección esté abierta */
	}
}

/** Solo los renglones de primer nivel: lo que va dentro de otro es su detalle. */
export function pintarIndicaciones(raiz, leccion) {
	const listas = [...raiz.querySelectorAll('.cdx-nested-list')].filter(
		(l) => !l.parentElement.closest('.cdx-nested-list'),
	)
	const renglones = listas.flatMap((l) => [...l.children])
	const hechas = new Set(leer(leccion))

	renglones.forEach((renglon, i) => {
		const marcar = () =>
			renglon.setAttribute('aria-checked', String(hechas.has(i)))
		const alternar = () => {
			hechas.has(i) ? hechas.delete(i) : hechas.add(i)
			marcar()
			guardar(leccion, [...hechas])
		}
		renglon.classList.add('taar-indicacion', 'taar-foco')
		renglon.setAttribute('role', 'checkbox')
		renglon.tabIndex = 0
		marcar()
		renglon.addEventListener('click', (e) => {
			if (!e.target.closest('a')) alternar()
		})
		renglon.addEventListener('keydown', (e) => {
			if (e.target !== renglon || (e.key !== ' ' && e.key !== 'Enter'))
				return
			e.preventDefault()
			alternar()
		})
	})
}
