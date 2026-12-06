// Los enlaces que salen de la escuela se abren en una pestaña nueva, para que
// la lección siga abierta detrás (pedido del 5-dic-2026: Mercado Libre,
// WhatsApp, la tienda de la resina...).
//
// Se resuelve al hacer clic y no al guardar: el saneado del servidor quita el
// atributo `target` de los enlaces, y así valen también las lecciones que ya
// estaban publicadas. Los de la propia escuela se quedan en la misma pestaña.

// Dónde aplica: el contenido de la lección, las notas de la maestra y los
// comentarios. Lo demás de la página (menús, botones) no se toca.
const ZONAS = '#editor, #instructor-content, .taar-enlaces-fuera'

export function abrirEnlacesDeFuera(e) {
	if (e.defaultPrevented || e.button !== 0) return
	// Ctrl/Cmd/Shift + clic ya los abre aparte el propio navegador.
	if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
	const enlace = e.target.closest?.('a[href]')
	if (!enlace || !enlace.closest(ZONAS)) return

	let url
	try {
		url = new URL(enlace.getAttribute('href'), window.location.href)
	} catch {
		return
	}
	// mailto:, tel: y compañía los maneja el sistema; los de la escuela, igual.
	if (!/^https?:$/.test(url.protocol) || url.host === window.location.host)
		return

	e.preventDefault()
	window.open(url.href, '_blank', 'noopener,noreferrer')
}
