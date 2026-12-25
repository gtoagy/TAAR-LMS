/**
 * La biografía se guarda en HTML porque el perfil y la ficha del curso la pintan
 * tal cual, pero se escribe como un texto normal: línea en blanco para separar
 * párrafos y punto.
 */
export const bioAHtml = (texto) => {
	const limpio = (texto || '').trim()
	if (!limpio) return ''
	const escapar = (t) =>
		t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
	return limpio
		.split(/\n{2,}/)
		.map((parrafo) => `<p>${escapar(parrafo).replace(/\n/g, '<br>')}</p>`)
		.join('')
}

export const htmlABio = (html) => {
	if (!html) return ''
	const texto = String(html)
		.replace(/<\/(p|div|h[1-6]|li)>/gi, '\n\n')
		.replace(/<br\s*\/?>/gi, '\n')
	// Un documento aparte: leer el texto no carga imágenes ni corre nada.
	const doc = new DOMParser().parseFromString(texto, 'text/html')
	return (doc.body.textContent || '').replace(/\n{3,}/g, '\n\n').trim()
}

/** Se escribe de muchas formas: «@ana», «ana» o la dirección entera. */
export const enlaceDeInstagram = (valor) => {
	const usuario = (valor || '')
		.trim()
		.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
		.replace(/^@/, '')
		.replace(/[/?#].*$/, '')
	return /^[\w.]+$/.test(usuario)
		? `https://www.instagram.com/${usuario}`
		: ''
}
