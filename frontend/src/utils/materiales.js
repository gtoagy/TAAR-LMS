import { DIBUJOS, manchaDe } from '@/utils/dibujosMateriales'
import { fotoDe } from '@/utils/fotosMateriales'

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
	morado: '#6f42a8',
	verde: '#3f8f52',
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
	[/^masking liquido/, 'masking'],
	[/^acuarela/, 'tubo'],
	[/^(la )?foto/, 'foto'],
	[/lija/, 'lija'],
	[/^esponja/, 'esponja'],
	[/abanico/, 'abanico'],
	[/delineador/, 'delineador'],
	[/viej(o|ito)|despeinad/, 'despeinado'],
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
	[/^vasito/, 'vasito'],
	[/cotonete/, 'cotonetes'],
	[/resina|ecopoxy|cristart|cristafix/, 'resina'],
	[/gesso/, 'gesso'],
	[/resistol|pegamento/, 'pegamento'],
	[/marmol/, 'polvo'],
	[/godete/, 'godete'],
	[/agua (limpia )?y /, 'agua'],
	[/agua|recipiente/, 'recipiente'],
	[/trapo|trapito|toalla|servilleta/, 'trapo'],
	[/sacapuntas/, 'sacapuntas'],
	[/lapi/, 'lapiz'],
	[/goma/, 'goma'],
	[/plumon|sharpie/, 'plumon'],
	[/estilografo/, 'estilografo'],
	[/cinta azul/, 'cintaAzul'],
	[/cinta/, 'cinta'],
	[/tupper/, 'tupper'],
	[/espatula/, 'espatula'],
	[/liston/, 'liston'],
	[/hil(o|ito)/, 'hilo'],
	[/guantes/, 'guantes'],
	[/secadora/, 'secadora'],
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

/** Con menos letras, el consejo se lee completo en la lista. */
const LARGO = 90

/**
 * Viste las listas ya dibujadas por el editor, que es quien limpió su HTML. Al tocar
 * una cosa con foto, o con un consejo que no cupo, llama a `abrir` con ella.
 */
export function vestirMateriales(raiz, { curso = '', abrir } = {}) {
	const cortos = []
	/** El renglón entero se toca; el botón es para el teclado y los lectores. */
	const alTocar = (lugar, zona, texto, cosa) => {
		const boton = pieza('button', 'taar-ver taar-foco', texto)
		boton.type = 'button'
		lugar.append(boton)
		zona.classList.add('taar-se-abre')
		zona.addEventListener('click', (e) => {
			if (e.target.closest('a') || boton.hidden) return
			// Para que al cerrar, el foco vuelva aquí aunque se tocara el dibujo.
			boton.focus({ preventScroll: true })
			abrir(cosa)
		})
		return boton
	}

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
			const foto = abrir && fotoDe('pinturas')
			if (foto) {
				const pie = pieza('div', 'taar-foto-pinturas', '')
				lista.after(pie)
				alTocar(pie, pie, __('See photo'), {
					nombre: __('Acrylic paints'),
					consejo: '',
					foto,
				})
			}
			continue
		}
		renglones.forEach((renglon, i) => {
			const texto = textos[i]
			// Un renglón con otra lista adentro es un título, no una cosa.
			if (!texto || renglon.querySelector('.cdx-nested-list')) return
			const { nombre, consejo, opcional } = partir(texto.innerHTML)
			const cosa = pieza('strong', 'taar-cosa', nombre)
			const dibujo = DIBUJOS[dibujoDe(cosa.textContent)]
			const foto = abrir && fotoDe(sinAcentos(cosa.textContent))
			const parrafo = consejo
				? pieza('span', 'taar-consejo', consejo)
				: null
			texto.replaceChildren(cosa)
			if (parrafo) texto.append(parrafo)
			if (opcional)
				texto.append(pieza('span', 'taar-opcional', __('Optional')))
			if (dibujo) renglon.prepend(pieza('span', 'taar-dibujo', dibujo))

			const largo = !!abrir && (parrafo?.textContent.length || 0) > LARGO
			if (largo) {
				parrafo.classList.add('taar-corto')
				renglon.classList.add('taar-alto')
			}
			if (!largo && !foto) return
			const boton = alTocar(
				texto,
				renglon,
				largo ? __('See more') : __('See photo'),
				{ nombre: cosa.textContent, consejo, foto, dibujo },
			)
			if (largo) cortos.push({ parrafo, boton, foto })
		})
	}
	agrupar(raiz, curso)

	// En una columna ancha puede caber completo: entonces no hay más que ver.
	const medir = () =>
		cortos.forEach(({ parrafo, boton, foto }) => {
			if (!parrafo.clientHeight) return
			const cabe = parrafo.scrollHeight <= parrafo.clientHeight + 1
			boton.hidden = cabe && !foto
			boton.textContent = cabe ? __('See photo') : __('See more')
		})
	if (cortos.length && window.ResizeObserver)
		cortos.reduce(
			(ojo, { parrafo }) => (ojo.observe(parrafo), ojo),
			new ResizeObserver(medir),
		)
}

const esTitulo = (bloque, nivel) =>
	!!bloque.querySelector(`h${nivel}.ce-header`)
const conLista = (bloques) =>
	bloques.some((b) => b.querySelector('.cdx-nested-list'))

/** Mete los bloques en una caja, sin moverlos de su lugar. */
const encajar = (bloques, clase) => {
	const caja = pieza('div', clase, '')
	bloques[0].before(caja)
	caja.append(...bloques)
	return caja
}

/** Corta los bloques cada vez que aparece un título de ese nivel. */
const cortar = (bloques, nivel) =>
	bloques.reduce((partes, bloque) => {
		if (!partes.length || esTitulo(bloque, nivel)) partes.push([])
		partes.at(-1).push(bloque)
		return partes
	}, [])

/**
 * Cada grupo (su título chico y su lista) se junta para que las columnas no lo
 * partan. Y si el curso tiene varias partes con lista, cada una es una pestaña.
 */
function agrupar(raiz, curso) {
	const bloques = [...raiz.querySelectorAll('.ce-block')]
	const partes = cortar(bloques, 2).filter(conLista)
	for (const parte of partes) {
		const grupos = cortar(parte, 3).filter(conLista)
		if (grupos.length < 2) continue
		// Lo que sigue a la última lista habla de todas: va a lo ancho.
		const ultimo = grupos.at(-1)
		while (!conLista([ultimo.at(-1)])) ultimo.pop()
		const cajas = grupos.map((g) => encajar(g, 'taar-grupo'))
		encajar(cajas, 'taar-grupos')
	}
	if (partes.length > 1 && partes.every(([b]) => esTitulo(b, 2)))
		ponerPestanas(partes, `taar-materiales:${curso}`)
}

function ponerPestanas(partes, clave) {
	const titulos = partes.map(([b]) => b.textContent.trim())
	const cajas = partes.map((parte) => {
		// Los bloques ya pueden estar dentro de sus columnas: se mueve lo de afuera.
		const sueltos = new Set(
			parte.map((b) => b.closest('.taar-grupos') || b),
		)
		return encajar([...sueltos], 'taar-parte')
	})
	const barra = pieza('div', 'taar-pestanas', '')
	barra.setAttribute('role', 'group')
	barra.setAttribute('aria-label', __('Course sections'))
	const botones = titulos.map((titulo, i) => {
		const boton = pieza('button', 'taar-foco', '')
		boton.type = 'button'
		boton.textContent = titulo
		boton.addEventListener('click', () => {
			elegir(i)
			try {
				localStorage.setItem(clave, titulo)
			} catch {
				/* sin almacenamiento, la próxima vez abre en la primera */
			}
		})
		return boton
	})
	const elegir = (cual) =>
		cajas.forEach((caja, i) => {
			caja.hidden = i !== cual
			botones[i].setAttribute('aria-pressed', String(i === cual))
		})
	partes.forEach(([titulo]) => (titulo.hidden = true))
	barra.append(...botones)
	cajas[0].before(barra)
	let guardada = null
	try {
		guardada = localStorage.getItem(clave)
	} catch {
		/* igual que arriba */
	}
	elegir(Math.max(0, titulos.indexOf(guardada)))
}
