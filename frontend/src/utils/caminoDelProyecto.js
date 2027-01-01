/**
 * El camino de un proyecto: dónde va cada paso y las pinceladas que los unen.
 *
 * Las `x` son porcentajes del ancho y las `y` son píxeles, para que el dibujo se
 * estire a lo ancho sin cambiar de alto. El paso actual va al centro con su
 * tarjeta debajo, y como la tarjeta crece con su texto, lo que sigue se acomoda
 * a lo que mida (`altoTarjeta`).
 */
const ZIGZAG = [28, 62, 34, 66, 32, 60]
const PRIMERO = 48
const ENTRE_PASOS = 104
const ANTES_DEL_ACTUAL = 136
const DEL_ACTUAL_A_SU_TARJETA = 78
const TRAS_LA_TARJETA = 72
const ANTES_DE_LA_OBRA = 150
const RADIO_DE_LA_OBRA = 62
const INTRO = 36
const TRAS_LA_INTRO = 100
/** Lo que baja una lección opcional, y el sitio que ocupa su nombre debajo. */
const DESVIO = 84
const BAJO_EL_DESVIO = 40

/** El primer paso sin terminar, o -1 si ya no queda ninguno. */
export const pasoActual = (pasos) => pasos.findIndex((p) => !p.hecho)

/** Las lecciones del proyecto que no se pintan, con el lugar del paso al que preceden. */
export const sueltasDe = ({ lecciones, pasos, otras = [] }) =>
	otras.map((o) => {
		const suyo = lecciones.indexOf(o.numero)
		const i = pasos.findIndex((p) => lecciones.indexOf(p.numero) > suyo)
		return { ...o, antes: i === -1 ? pasos.length : i }
	})

/**
 * @param {Array} pasos `[{ hecho }]`, en orden
 * @param {number} altoTarjeta lo que mide la tarjeta del paso actual (o de la obra)
 * @param {boolean} obraConTarjeta la tarjeta va bajo la obra: ya pintó todo
 * @param {boolean} conIntro el camino empieza en la introducción, que no es un paso
 * @param {Array} sueltas las lecciones que no se pintan: `[{ antes, opcional }]`, donde
 *   `antes` es el lugar del paso al que preceden. Las opcionales no están en el camino:
 *   salen de él hacia un lado.
 */
export function trazarCamino(
	pasos,
	altoTarjeta = 0,
	obraConTarjeta = false,
	conIntro = false,
	sueltas = [],
) {
	const actual = pasoActual(pasos)
	const arriba = conIntro ? TRAS_LA_INTRO : 0
	const puntos = []
	const lugares = []
	/** Las paradas del camino, con el paso que se pinta al salir de cada una. */
	const paradas = []
	const desvios = []
	let y = 0
	let lado = 0
	let trasTarjeta = false

	const bajar = (entre) => {
		if (!paradas.length)
			y = arriba + (entre === ANTES_DEL_ACTUAL ? 66 : PRIMERO)
		else if (trasTarjeta)
			y += DEL_ACTUAL_A_SU_TARJETA + altoTarjeta + TRAS_LA_TARJETA
		else y += entre
		trasTarjeta = false
	}
	const poner = (i) => {
		sueltas.forEach((s, j) => {
			if (s.antes !== i) return
			const anterior = paradas.at(-1)
			if (s.opcional && anterior) {
				// Enfrente de donde va el camino, que en ese tramo baja casi derecho.
				const x = ZIGZAG[lado % 2] < 50 ? 24 : 76
				bajar(DESVIO)
				lugares[j] = { x, y }
				desvios.push(unir(anterior, lugares[j]))
				y += BAJO_EL_DESVIO
				lado++
				return
			}
			bajar(ENTRE_PASOS)
			lugares[j] = { x: ZIGZAG[lado++ % ZIGZAG.length], y }
			paradas.push(lugares[j])
		})
	}

	pasos.forEach((paso, i) => {
		poner(i)
		const esActual = i === actual
		bajar(esActual ? ANTES_DEL_ACTUAL : ENTRE_PASOS)
		puntos.push({ x: esActual ? 50 : ZIGZAG[lado % ZIGZAG.length], y })
		lado++
		trasTarjeta = esActual
		paradas.push({ ...puntos[i], paso: i })
	})
	poner(pasos.length)

	const obra = {
		x: 50,
		y: !paradas.length
			? arriba + RADIO_DE_LA_OBRA
			: trasTarjeta
				? y +
					DEL_ACTUAL_A_SU_TARJETA +
					altoTarjeta +
					TRAS_LA_TARJETA +
					30
				: y + ANTES_DE_LA_OBRA,
	}

	paradas.push(obra)
	const tramos = paradas.slice(1).map((hasta, i) => ({
		d: unir(paradas[i], hasta),
		orden: paradas[i].paso,
		pintado: !!pasos[paradas[i].paso]?.hecho,
	}))
	// Del otro lado que su primer paso, para que sus nombres no se encimen.
	const intro = conIntro ? { x: paradas[0].x < 50 ? 62 : 28, y: INTRO } : null

	const tarjeta =
		actual !== -1
			? puntos[actual].y + DEL_ACTUAL_A_SU_TARJETA
			: obra.y + RADIO_DE_LA_OBRA + 24
	const alto =
		obra.y + RADIO_DE_LA_OBRA + (obraConTarjeta ? 24 + altoTarjeta : 84)
	return {
		actual,
		puntos,
		sueltas: lugares,
		desvios,
		obra,
		tramos,
		tarjeta,
		alto,
		intro,
		entrada: intro && unir(intro, paradas[0]),
	}
}

function unir(desde, hasta) {
	const medio = (desde.y + hasta.y) / 2
	return `M${desde.x} ${desde.y} C${desde.x} ${medio} ${hasta.x} ${medio} ${hasta.x} ${hasta.y}`
}
