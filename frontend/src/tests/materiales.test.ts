import { describe, expect, it } from 'vitest'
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
	})

	it.each([
		['Redondo no. 4 o 6', 'redondo'],
		['Uno viejo y despeinado', 'despeinado'],
		['Agua y papel', 'agua'],
		['Papel Fabriano de 300 g', 'papel'],
		['Papel carbón', 'carbon'],
		['Funda de celular o papel de algodón', 'funda'],
		['Vasitos y palito para la resina', 'vasitos'],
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
