import { medallaSvg } from '@/utils/medallas'

const LADO = 1080

/** La portada, dentro de la imagen: un SVG suelto no puede ir a buscarla. */
async function adentro(url) {
	const blob = await (await fetch(url)).blob()
	return new Promise((listo, fallo) => {
		const lector = new FileReader()
		lector.onload = () => listo(lector.result)
		lector.onerror = fallo
		lector.readAsDataURL(blob)
	})
}

function abrir(src) {
	return new Promise((listo, fallo) => {
		const img = new Image()
		img.onload = () => listo(img)
		img.onerror = fallo
		img.src = src
	})
}

/** La medalla lista para mandarse: un PNG cuadrado con su nombre. */
export async function imagenDeMedalla(medalla) {
	const portada = medalla.portada
		? await adentro(medalla.portada).catch(() => null)
		: null
	const svg = medallaSvg({ ...medalla, portada })
		.replace('<svg ', '<svg width="640" height="659" ')
		// El brillo es un movimiento: quieto, sería una raya.
		.replace(/<rect class="bri"[^>]*>/, '')
	const [dibujo] = await Promise.all([
		abrir(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`),
		document.fonts?.load('700 84px "League Spartan"').catch(() => {}),
	])
	const lienzo = document.createElement('canvas')
	lienzo.width = lienzo.height = LADO
	const c = lienzo.getContext('2d')
	c.fillStyle = '#605fd8'
	c.fillRect(0, 0, LADO, LADO)
	c.drawImage(dibujo, (LADO - 640) / 2, 110, 640, 659)
	c.fillStyle = '#fff'
	c.textAlign = 'center'
	c.font = '700 84px "League Spartan", sans-serif'
	c.fillText(medalla.nombre, LADO / 2, 885, LADO - 120)
	c.font = '700 40px "League Spartan", sans-serif'
	c.fillStyle = '#fffa75'
	c.fillText('TanArtistic', LADO / 2, 975)
	const blob = await new Promise((listo) => lienzo.toBlob(listo, 'image/png'))
	return new File([blob], `medalla-${medalla.curso}.png`, {
		type: 'image/png',
	})
}

/**
 * Abre el menú de compartir del teléfono. Donde no lo hay, la descarga.
 *
 * La imagen llega ya hecha: el iPhone solo abre el menú justo al tocar, y armarla
 * en ese momento gasta el permiso.
 */
export async function compartir(archivo, texto) {
	if (navigator.canShare?.({ files: [archivo] })) {
		try {
			await navigator.share({ files: [archivo], text: texto })
		} catch (err) {
			// Cerró el menú sin elegir.
			if (err.name !== 'AbortError') throw err
		}
		return
	}
	const enlace = document.createElement('a')
	enlace.href = URL.createObjectURL(archivo)
	enlace.download = archivo.name
	enlace.click()
	setTimeout(() => URL.revokeObjectURL(enlace.href), 10000)
}
