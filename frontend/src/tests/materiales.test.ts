import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FOTOS } from '@/utils/fotosMateriales'
import { DIBUJOS } from '@/utils/dibujosMateriales'
import { colorDe, dibujoDe, partir, vestirMateriales } from '@/utils/materiales'

describe('un renglón de la lista', () => {
	it('separa el nombre, el consejo y lo opcional', () => {
		expect(partir('Redondo no. 5: para los detallitos')).toEqual({
			nombre: 'Redondo no. 5',
			consejo: 'Para los detallitos',
			opcional: false,
		})
		expect(partir('Barniz (opcional): para el final')).toEqual({
			nombre: 'Barniz',
			consejo: 'Para el final',
			opcional: true,
		})
		expect(partir('Godete')).toEqual({
			nombre: 'Godete',
			consejo: '',
			opcional: false,
		})
	})

	it('no parte un enlace por la mitad', () => {
		const html = 'Resina (<a href="https://x.mx/a: b">aquí</a>)'
		expect(partir(html).nombre).toBe(html)
	})

	it('conserva los enlaces tal cual', () => {
		const enlace = '<a href="https://x.mx/barniz(opcional)">Barniz</a>'
		expect(partir(enlace)).toEqual({
			nombre: enlace,
			consejo: '',
			opcional: false,
		})
		expect(partir(`${enlace} (opcional)`)).toEqual({
			nombre: enlace,
			consejo: '',
			opcional: true,
		})
		const raro = 'java(opcional)script:x'
		expect(partir(`<a href="${raro}">Godete</a>`).nombre).toContain(raro)
	})

	it('reconoce los colores con o sin acento', () => {
		expect(colorDe('Sombra café')).toBe(colorDe('sombra cafe'))
		expect(colorDe('Azul cobalto')).toBeTruthy()
		expect(colorDe('Pinceles')).toBe('')
		// Un solo color sin mancha deja a todo el grupo sin dibujos.
		for (const c of ['Rojo', 'Azul', 'Morado', 'Verde'])
			expect(colorDe(c)).toBeTruthy()
	})

	it.each([
		['Redondo no. 4 o 6', 'redondo'],
		['Uno viejo y despeinado', 'despeinado'],
		['Agua y papel', 'agua'],
		['Papel Fabriano de 300 g', 'papel'],
		['Papel carbón', 'carbon'],
		['Funda de celular o papel de algodón', 'funda'],
		['Vasitos y palito para la resina', 'vasitos'],
		['Masking líquido para acuarela', 'masking'],
		['2 hojas de papel para acuarela', 'papel'],
		['Acuarela blanca', 'tubo'],
		['Pincel delgado y viejito', 'despeinado'],
		['Vasito', 'vasito'],
		['Cotonetes', 'cotonetes'],
		['Agua limpia y papel', 'agua'],
		['Cinta azul de pintor', 'cintaAzul'],
		['Cinta adhesiva', 'cinta'],
		['Pistola de calor o secadora', 'secadora'],
		['Encendedor o pistola de calor', 'encendedor'],
		['Estilógrafo', 'estilografo'],
		['Algo que no conocemos', ''],
	])('%s -> %s', (texto, dibujo) => {
		expect(dibujoDe(texto)).toBe(dibujo)
		if (dibujo) expect(DIBUJOS[dibujo]).toContain('<svg')
	})
})

describe('la lista ya dibujada', () => {
	const lista = (...textos: string[]) =>
		`<ul class="cdx-nested-list">${textos
			.map(
				(t) =>
					`<li class="cdx-nested-list__item"><div class="cdx-nested-list__item-body"><div class="cdx-nested-list__item-content">${t}</div></div></li>`,
			)
			.join('')}</ul>`

	it('viste cosas y colores, y deja igual lo que no conoce', () => {
		;(window as any).__ = (t: string) => t
		const raiz = document.createElement('div')
		raiz.innerHTML =
			lista('Rojo', 'Azul') + lista('Godete: con huecos', 'Un amuleto')
		vestirMateriales(raiz)
		const [colores, cosas] = raiz.querySelectorAll('ul')
		expect(colores.classList.contains('taar-tonos')).toBe(true)
		expect(colores.querySelectorAll('.taar-tono svg')).toHaveLength(2)
		expect(cosas.querySelectorAll('.taar-dibujo svg')).toHaveLength(1)
		expect(cosas.querySelector('.taar-consejo')?.textContent).toBe('Con huecos')
		expect(cosas.children[1].textContent).toBe('Un amuleto')
	})
})

describe('de cerca, por partes y en columnas', () => {
	const bloque = (html: string) => `<div class="ce-block">${html}</div>`
	const h = (nivel: number, t: string) =>
		bloque(`<h${nivel} class="ce-header">${t}</h${nivel}>`)
	const p = (t: string) => bloque(`<p>${t}</p>`)
	const l = (...textos: string[]) =>
		bloque(
			`<ul class="cdx-nested-list">${textos
				.map(
					(t) =>
						`<li class="cdx-nested-list__item"><div class="cdx-nested-list__item-content">${t}</div></li>`,
				)
				.join('')}</ul>`,
		)
	const largo = 'Hace que la pintura tarde más en secarse. '.repeat(4).trim()
	const montar = (html: string) => {
		const raiz = document.createElement('div')
		raiz.innerHTML = html
		document.body.replaceChildren(raiz)
		const abrir = vi.fn()
		vestirMateriales(raiz, { curso: 'mascotas', abrir })
		return { raiz, abrir }
	}
	const orden = (raiz: Element) =>
		[...raiz.querySelectorAll('.ce-block')].map((b) => b.textContent)

	beforeEach(() => {
		;(window as any).__ = (t: string) => t
		localStorage.clear()
	})
	afterEach(() => void (FOTOS.length = 0))

	it('un consejo largo se corta y sale completo al tocar el renglón', () => {
		const { raiz, abrir } = montar(
			l(`Retardante: ${largo}`, 'Godete: con huecos'),
		)
		const [retardante, godete] = raiz.querySelectorAll('li')
		expect(retardante.querySelector('.taar-ver')?.textContent).toBe('See more')
		expect(godete.querySelector('.taar-ver')).toBeNull()
		godete.click()
		expect(abrir).not.toHaveBeenCalled()
		retardante.querySelector<HTMLElement>('.taar-dibujo')?.click()
		expect(abrir).toHaveBeenCalledTimes(1)
		expect(abrir.mock.calls[0][0]).toMatchObject({
			nombre: 'Retardante',
			consejo: largo,
			foto: '',
		})
		expect(document.activeElement?.className).toContain('taar-ver')
	})

	it('con foto se abre, y un enlace del consejo sigue siendo enlace', () => {
		FOTOS.push([/resina/, '/r.webp'], [/^pinturas/, '/p.webp'])
		const { raiz, abrir } = montar(
			l('Rojo', 'Azul') +
				l('Resina: mira el <a href="#x">curso</a>', 'Guantes'),
		)
		expect(
			[...raiz.querySelectorAll('.taar-ver')].map((b) => b.textContent),
		).toEqual(['See photo', 'See photo'])
		raiz.querySelector('a')?.click()
		expect(abrir).not.toHaveBeenCalled()
		raiz.querySelectorAll<HTMLElement>('.taar-ver')[1].click()
		expect(abrir.mock.calls[0][0].foto).toBe('/r.webp')
	})

	it('junta cada grupo para las columnas sin cambiar el orden', () => {
		const html =
			h(2, 'Todo lo que necesitas') +
			p('Hola') +
			h(3, 'Pinturas') +
			l('Rojo') +
			p('Sirve cualquier marca') +
			h(3, 'Lo demás') +
			l('Godete') +
			p('Y si te falta alguno') +
			h(2, 'Así queda')
		const antes = document.createElement('div')
		antes.innerHTML = html
		const { raiz } = montar(html)
		expect(orden(raiz)).toEqual(orden(antes))
		const grupos = [...raiz.querySelectorAll('.taar-grupos > .taar-grupo')]
		expect(grupos.map((g) => g.children.length)).toEqual([3, 2])
		expect(raiz.querySelector('.taar-pestanas')).toBeNull()
	})

	it('un curso con varias partes lleva pestañas y recuerda la última', () => {
		const html =
			h(2, 'Prepara tus materiales') +
			p('Hola') +
			h(2, 'Bocetaje') +
			l('Lápiz') +
			h(2, 'Proyecto 1') +
			h(3, 'Pinceles') +
			l('Redondo') +
			h(3, 'Lo demás') +
			l('Godete')
		const visibles = (raiz: Element) =>
			[...raiz.querySelectorAll<HTMLElement>('.taar-parte')].map(
				(x) => !x.hidden,
			)
		const uno = montar(html).raiz
		const botones = uno.querySelectorAll<HTMLElement>('.taar-pestanas button')
		expect([...botones].map((b) => b.textContent)).toEqual([
			'Bocetaje',
			'Proyecto 1',
		])
		expect(visibles(uno)).toEqual([true, false])
		botones[1].click()
		expect(visibles(uno)).toEqual([false, true])
		expect(botones[1].getAttribute('aria-pressed')).toBe('true')
		expect(visibles(montar(html).raiz)).toEqual([false, true])
	})

	it('una sola parte con título no lleva pestañas', () => {
		const { raiz } = montar(
			l('Lápiz') + h(2, 'Para protegerla') + h(3, 'Barniz') + l('Barniz'),
		)
		expect(raiz.querySelector('.taar-pestanas')).toBeNull()
	})
})
