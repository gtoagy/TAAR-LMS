import { describe, expect, it } from 'vitest'
import { temarioDe } from '@/utils/temario'

const paso = (numero: string, corto: string) => ({
	numero,
	corto,
	hecho: false,
})
/** Los cuatro proyectos publicados, como los responde el servidor. */
const camino = (cuantosPasos: string[], otras: object[] = []) => ({
	lecciones: [
		'1-1',
		'1-2',
		...cuantosPasos,
		...otras.map((o: any) => o.numero),
		'3-1',
	].sort(),
	intro: { numero: '1-1', hecha: true },
	materiales: '1-2',
	pasos: cuantosPasos.map((n) => paso(n, `Paso ${n}`)),
	final: { numero: '3-1', entregada: false },
	otras,
})
const ESFERAS = camino(
	['2-1', '2-3', '2-4', '2-5', '2-6', '2-7'],
	[
		{
			numero: '1-3',
			nombre: 'Fotos de referencia',
			opcional: false,
			hecha: true,
		},
		{
			numero: '2-2',
			nombre: 'Otra forma de trazar',
			opcional: true,
			hecha: false,
		},
	]
)

describe('el temario de un proyecto', () => {
	it('van todas las lecciones en su orden, menos los materiales', () => {
		const t = temarioDe(ESFERAS)
		expect(t.map((r) => r.numero)).toEqual(
			ESFERAS.lecciones.filter((n) => n !== '1-2')
		)
		expect(t.map((r) => r.tipo)).toEqual([
			'intro',
			'otra',
			'paso',
			'otra',
			'paso',
			'paso',
			'paso',
			'paso',
			'paso',
			'final',
		])
		// Lo que no se pinta no corre el orden de las manchas.
		expect(t.filter((r) => r.tipo === 'paso').map((r) => r.orden)).toEqual([
			0, 1, 2, 3, 4, 5,
		])
	})

	it('los materiales salen solo cuando son la lección abierta', () => {
		expect(temarioDe(ESFERAS, '2-1').map((r) => r.tipo)).not.toContain(
			'materiales'
		)
		expect(temarioDe(ESFERAS, '1-2').map((r) => r.numero)).toEqual(
			ESFERAS.lecciones
		)
	})

	it('cada una sabe si está hecha', () => {
		const t = temarioDe(ESFERAS)
		expect(t.filter((r) => r.hecho).map((r) => r.numero)).toEqual([
			'1-1',
			'1-3',
		])
	})

	it.each([
		['Nube', 4],
		['Luces y Sombras', 5],
		['Mar', 3],
	])('Proyecto %s, sin lecciones de más', (_, n) => {
		const t = temarioDe(
			camino(Array.from({ length: n }, (_, i) => `2-${i + 1}`))
		)
		expect(t).toHaveLength(n + 2)
		expect(t[0].tipo).toBe('intro')
		expect(t.at(-1).tipo).toBe('final')
	})

	it('aguanta un servidor anterior y un proyecto a medio armar', () => {
		const { otras, ...viejo } = ESFERAS
		expect(temarioDe(viejo)).toHaveLength(8)
		expect(
			temarioDe({
				lecciones: ['1-1'],
				pasos: [paso('1-1', 'Trazo')],
				intro: null,
				final: null,
				materiales: null,
			}).map((r) => r.tipo)
		).toEqual(['paso'])
	})
})
