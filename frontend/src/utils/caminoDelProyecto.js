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

/** El primer paso sin terminar, o -1 si ya no queda ninguno. */
export const pasoActual = (pasos) => pasos.findIndex((p) => !p.hecho)

/**
 * @param {Array} pasos `[{ hecho }]`, en orden
 * @param {number} altoTarjeta lo que mide la tarjeta del paso actual (o de la obra)
 * @param {boolean} obraConTarjeta la tarjeta va bajo la obra: ya pintó todo
 * @param {boolean} conIntro el camino empieza en la introducción, que no es un paso
 */
export function trazarCamino(
	pasos,
	altoTarjeta = 0,
	obraConTarjeta = false,
	conIntro = false,
) {
	const actual = pasoActual(pasos)
	const arriba = conIntro ? TRAS_LA_INTRO : 0
	let y = 0
	const puntos = pasos.map((_, i) => {
		if (i === 0) y = arriba + (actual === 0 ? 66 : PRIMERO)
		else if (i === actual) y += ANTES_DEL_ACTUAL
		else if (i - 1 === actual)
			y += DEL_ACTUAL_A_SU_TARJETA + altoTarjeta + TRAS_LA_TARJETA
		else y += ENTRE_PASOS
		return { x: i === actual ? 50 : ZIGZAG[i % ZIGZAG.length], y }
	})

	const ultimoEsActual = actual !== -1 && actual === pasos.length - 1
	const obra = {
		x: 50,
		y: !pasos.length
			? arriba + RADIO_DE_LA_OBRA
			: ultimoEsActual
				? y +
					DEL_ACTUAL_A_SU_TARJETA +
					altoTarjeta +
					TRAS_LA_TARJETA +
					30
				: y + ANTES_DE_LA_OBRA,
	}

	const paradas = [...puntos, obra]
	const unir = (desde, hasta) => {
		const medio = (desde.y + hasta.y) / 2
		return `M${desde.x} ${desde.y} C${desde.x} ${medio} ${hasta.x} ${medio} ${hasta.x} ${hasta.y}`
	}
	const tramos = paradas.slice(1).map((hasta, i) => ({
		d: unir(paradas[i], hasta),
		pintado: !!pasos[i]?.hecho,
	}))
	// Del otro lado que su primer paso, para que sus nombres no se encimen.
	const intro = conIntro ? { x: paradas[0].x < 50 ? 62 : 28, y: INTRO } : null

	const tarjeta =
		actual !== -1
			? puntos[actual].y + DEL_ACTUAL_A_SU_TARJETA
			: obra.y + RADIO_DE_LA_OBRA + 24
	const alto =
		obra.y + RADIO_DE_LA_OBRA + (obraConTarjeta ? 24 + altoTarjeta : 44)
	return {
		actual,
		puntos,
		obra,
		tramos,
		tarjeta,
		alto,
		intro,
		entrada: intro && unir(intro, paradas[0]),
	}
}
