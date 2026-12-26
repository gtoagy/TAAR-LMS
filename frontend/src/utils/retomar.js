// Dónde retomar un video. El servidor guarda dos cosas distintas: `watch_time`,
// lo más lejos que se llegó (de ahí salen las estadísticas), y `last_position`,
// donde se quedó. Cero quiere decir que ya lo terminó.

const MINIMO = 10
// Ningún video dura un día: más que eso es un dato echado a perder.
const MAXIMO = 86400

/** El número o la clave del video: Vimeo escribe la misma dirección de varias formas. */
export const idDeVideo = (url) => {
	const texto = String(url || '')
	return (
		texto.match(/vimeo\.com\/(?:video\/)?(\d+)/)?.[1] ||
		texto.match(/(?:[?&]v=|youtu\.be\/|embed\/)([\w-]{6,})/)?.[1] ||
		texto
	)
}

/** Lo que se guarda como última posición: cerca del final ya no hay a dónde volver. */
export const posicionParaGuardar = (segundos, duracion) => {
	const falta = Number(duracion) - Number(segundos)
	if (Number(duracion) > 0 && falta <= Math.max(MINIMO, duracion * 0.03))
		return 0
	return Math.max(0, Math.floor(Number(segundos) || 0))
}

/**
 * En qué segundo abrir. Lo guardado antes de que existiera `last_position` solo
 * trae el máximo, que sirve mientras la lección no esté terminada.
 */
export const puntoParaRetomar = (guardado, hecha) => {
	if (!guardado) return 0
	const { last_position: ultima, watch_time: maximo } = guardado
	const sinUltima = ultima === undefined || ultima === null || ultima === ''
	const segundos = Math.floor(
		Number(sinUltima ? (hecha ? 0 : maximo) : ultima)
	)
	return segundos >= MINIMO && segundos <= MAXIMO ? segundos : 0
}
