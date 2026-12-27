import { DIBUJOS, manchaDe } from '@/utils/dibujosMateriales'

/**
 * La lista de materiales con sus dibujos. Todo sale de la lección, que se escribe en
 * el editor de siempre: un título por grupo y abajo su lista, un renglón por cosa.
 *
 *   Lienzo de 20 x 25 cm: una medida parecida también funciona
 *   Barniz mate (opcional)
 *
 * Lo que va antes de los dos puntos es el nombre y lo demás el consejo. Una lista de
 * puros colores sale como manchas de pintura. Lo que no se reconoce sale sin dibujo.
 */
const sinAcentos = (t) =>
	t
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim()

const COLORES = {
	blanco: '#fbfaf5',
	negro: '#1d2226',
	rojo: '#d9342b',
	amarillo: '#f9cf2f',
	'amarillo medio': '#f7b81e',
	naranja: '#ee7a22',
	magenta: '#c3217b',
	azul: '#2563c9',
	'azul cobalto': '#1f4fb5',
	'azul ultramar': '#2b2f8f',
	'sombra cafe': '#5a3a26',
	'verde olivo': '#6b7033',
}

export const colorDe = (texto) => COLORES[sinAcentos(texto)] || ''

// Manda el primero que coincida: lo más concreto va arriba.
const PALABRAS = [
	[/maquillaje/, 'maquillaje'],
	[/tableta|ipad/, 'tableta'],
	[/carbon/, 'carbon'],
	[/^(la )?foto/, 'foto'],
	[/lija/, 'lija'],
	[/^esponja/, 'esponja'],
	[/abanico/, 'abanico'],
	[/delineador/, 'delineador'],
	[/viejo|despeinad/, 'despeinado'],
	[/angular/, 'angular'],
	[/^(uno |pincel )?plano/, 'plano'],
	[/cerda|brocha/, 'brocha'],
	[/redondo|^pincel/, 'redondo'],
	[/funda/, 'funda'],
	[/esfera/, 'esfera'],
	[/lienzo/, 'lienzo'],
	[/retardante/, 'retardante'],
	[/barniz/, 'barniz'],
	[/vasitos|palito/, 'vasitos'],
	[/resina|ecopoxy|cristart|cristafix/, 'resina'],
	[/gesso/, 'gesso'],
	[/resistol|pegamento/, 'pegamento'],
	[/marmol/, 'polvo'],
	[/godete/, 'godete'],
	[/agua y /, 'agua'],
	[/agua|recipiente/, 'recipiente'],
	[/trapo|trapito|toalla|servilleta/, 'trapo'],
	[/sacapuntas/, 'sacapuntas'],
	[/lapi/, 'lapiz'],
	[/goma/, 'goma'],
	[/plumon|sharpie/, 'plumon'],
	[/cinta/, 'cinta'],
	[/tupper/, 'tupper'],
	[/espatula/, 'espatula'],
	[/liston/, 'liston'],
	[/hil(o|ito)/, 'hilo'],
	[/guantes/, 'guantes'],
	[/encendedor|pistola/, 'encendedor'],
	[/tapa/, 'tapa'],
	[/pintura/, 'frasco'],
	[/papel|hoja/, 'papel'],
]

export const dibujoDe = (nombre) => {
	const n = sinAcentos(nombre)
	return PALABRAS.find(([palabra]) => palabra.test(n))?.[1] || ''
}

/** «Barniz mate (opcional): para el final» -> nombre, consejo y si es opcional. */
export function partir(html) {
	// Se busca en el texto, nunca en las etiquetas: los enlaces se conservan tal cual.
	const caja = document.createElement('template')
	caja.innerHTML = html
	const textos = document.createTreeWalker(caja.content, NodeFilter.SHOW_TEXT)
	let opcional = false
	while (!opcional && textos.nextNode()) {
		const antes = textos.currentNode.data
		const despues = antes.replace(/\s*\(opcional\)/i, '')
		opcional = despues !== antes
		if (opcional) textos.currentNode.data = despues
	}
	const limpio = caja.innerHTML.trim()
	// Los dos puntos de adentro de una etiqueta no separan: «<a href="https:…».
	const [, nombre, consejo] = limpio.match(/^([^<:]+):\s+(\S[\s\S]*)$/) || []
	return {
		nombre: nombre || limpio,
		consejo: consejo
			? consejo[0].toLocaleUpperCase('es') + consejo.slice(1)
			: '',
		opcional,
	}
}

const pieza = (etiqueta, clase, html) => {
	const e = document.createElement(etiqueta)
	e.className = clase
	e.innerHTML = html
	return e
}

/** Viste las listas ya dibujadas por el editor, que es quien limpió su HTML. */
export function vestirMateriales(raiz) {
	for (const lista of raiz.querySelectorAll('.cdx-nested-list')) {
		const renglones = [...lista.children]
		const textos = renglones.map((r) =>
			r.querySelector('.cdx-nested-list__item-content'),
		)
		const colores = textos.map((t) => colorDe(t?.textContent || ''))
		if (colores.length && colores.every(Boolean)) {
			lista.classList.add('taar-tonos')
			renglones.forEach((r, i) =>
				r.prepend(pieza('span', 'taar-tono', manchaDe(colores[i]))),
			)
			continue
		}
		renglones.forEach((renglon, i) => {
			const texto = textos[i]
			// Un renglón con otra lista adentro es un título, no una cosa.
			if (!texto || renglon.querySelector('.cdx-nested-list')) return
			const { nombre, consejo, opcional } = partir(texto.innerHTML)
			const dibujo = DIBUJOS[dibujoDe(pieza('i', '', nombre).textContent)]
			texto.replaceChildren(pieza('strong', 'taar-cosa', nombre))
			if (consejo) texto.append(pieza('span', 'taar-consejo', consejo))
			if (opcional)
				texto.append(pieza('span', 'taar-opcional', __('Optional')))
			if (dibujo) renglon.prepend(pieza('span', 'taar-dibujo', dibujo))
		})
	}
}
