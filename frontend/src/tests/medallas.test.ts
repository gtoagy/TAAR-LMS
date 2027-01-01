import { describe, expect, it } from 'vitest'
import { DIBUJOS, medallaSvg } from '@/utils/medallas'

const ids = (svg: string) =>
	[...svg.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id)

describe('las medallas', () => {
	it('cada dibujo sale completo', () => {
		for (const curso of Object.keys(DIBUJOS)) {
			const svg = medallaSvg({ curso, seccion: 'Proyectos mensuales' })
			expect(svg, curso).not.toMatch(/undefined|NaN/)
			const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
			expect(doc.querySelector('parsererror'), curso).toBeNull()
		}
	})

	it('la acuarela lleva su dibujo, no su portada', () => {
		const svg = medallaSvg({
			curso: 'proyecto-acuarela',
			seccion: 'Proyectos mensuales',
			portada: '/files/portada.jpg',
		})
		expect(svg).not.toContain('<image ')
	})

	it('dos iguales en la página no comparten colores', () => {
		const [a, b] = [1, 2].map(() =>
			ids(medallaSvg({ curso: 'proyecto-nubes' })),
		)
		expect(a.length).toBeGreaterThan(3)
		expect(a.filter((id) => b.includes(id))).toEqual([])
	})

	it('un curso sin dibujo lleva su portada, y una dirección rara no rompe nada', () => {
		const svg = medallaSvg({
			curso: 'proyecto-nuevo',
			portada: '/files/a"><script>x</script>.webp',
		})
		expect(svg).toContain('<image ')
		expect(svg).not.toContain('<script>')
	})
})
