// Doble toque a los lados del vídeo para saltar 10 s, como en YouTube. Lo usa
// components/Estudio/MandosVideo.vue.

export const SALTO_SEGUNDOS = 10

// Tiempo máximo entre dos toques para que cuenten como doble toque, y para
// seguir sumando 10 s más con cada toque suelto una vez arrancada la racha.
const ENTRE_TOQUES_MS = 350
const RACHA_MS = 800

/**
 * Lleva la cuenta de los toques. Devuelve, por cada toque, cuántos segundos
 * acumulados hay que mostrar (0 si ese toque todavía no salta).
 */
export const crearContadorDeToques = () => {
	let zona = null
	let ultimo = -Infinity
	let acumulado = 0

	return (zonaTocada, ahora) => {
		const ventana = acumulado > 0 ? RACHA_MS : ENTRE_TOQUES_MS
		const sigue = zonaTocada === zona && ahora - ultimo < ventana
		zona = zonaTocada
		ultimo = ahora
		if (!sigue) {
			acumulado = 0
			return 0
		}
		acumulado += SALTO_SEGUNDOS
		return acumulado
	}
}
