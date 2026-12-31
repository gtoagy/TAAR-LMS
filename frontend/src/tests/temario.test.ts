import { describe, expect, it } from 'vitest'
import {
	capitulosDe,
	esLargo,
	loQueToca,
	materialesPara,
	referenciasPara,
	soloMateriales,
	temarioDe,
} from '@/utils/temario'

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
	],
)

describe('el temario de un proyecto', () => {
	it('van todas las lecciones en su orden, menos los materiales', () => {
		const t = temarioDe(ESFERAS)
		expect(t.map((r) => r.numero)).toEqual(
			ESFERAS.lecciones.filter((n) => n !== '1-2'),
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
			'materiales',
		)
		expect(temarioDe(ESFERAS, '1-2').map((r) => r.numero)).toEqual(
			ESFERAS.lecciones,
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
			camino(Array.from({ length: n }, (_, i) => `2-${i + 1}`)),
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
			}).map((r) => r.tipo),
		).toEqual(['paso'])
	})
})

const leccion = (numero: string, tipo = 'leccion', hecha = false) => ({
	numero,
	tipo,
	hecha,
})
const curso = (capitulos: any[]) => ({
	lecciones: capitulos.flatMap((c) => c.lecciones.map((l: any) => l.numero)),
	capitulos,
})
/** Como Mascotas: la general, un capítulo con la suya y otro con la lista bajo el video. */
const MASCOTAS = curso([
	{
		titulo: 'Bienvenida',
		materiales: '1-2',
		lecciones: [leccion('1-1', 'intro', true), leccion('1-2', 'materiales')],
	},
	{
		titulo: 'Colores',
		materiales: '1-2',
		lecciones: [leccion('2-1', 'leccion', true), leccion('2-2')],
	},
	{
		titulo: 'Proyecto final',
		materiales: '3-2',
		lecciones: [
			leccion('3-1', 'intro'),
			leccion('3-2', 'materiales'),
			leccion('3-3'),
			leccion('3-4', 'entrega'),
		],
	},
	{
		titulo: 'Proyecto 2',
		materiales: '4-1',
		lecciones: [leccion('4-1', 'intro'), leccion('4-2')],
	},
])

describe('el temario de un curso', () => {
	it('va por capítulos, con las manchas seguidas y sin las lecciones de materiales', () => {
		const t = capitulosDe(MASCOTAS)
		expect(t.map((c) => c.lecciones.map((l) => l.numero))).toEqual([
			['1-1'],
			['2-1', '2-2'],
			['3-1', '3-3', '3-4'],
			['4-1', '4-2'],
		])
		expect(t.map((c) => c.hechas)).toEqual([1, 1, 0, 0])
		expect(
			t.flatMap((c) => c.lecciones.map((l) => l.orden)).filter((o) => o >= 0),
		).toEqual([0, 1, 2, 3])
	})

	it('la lección de materiales sale cuando es la abierta', () => {
		const t = capitulosDe(MASCOTAS, '3-2')
		expect(t[2].lecciones.map((l) => l.numero)).toContain('3-2')
		expect(t[0].lecciones.map((l) => l.numero)).not.toContain('1-2')
	})

	it('un capítulo que solo tiene materiales no queda vacío, y conserva su número', () => {
		const c = curso([
			{ titulo: 'A', lecciones: [leccion('1-1', 'materiales')] },
			{ titulo: 'B', lecciones: [leccion('2-1')] },
		])
		expect(capitulosDe(c).map((x) => x.numero)).toEqual([2])
	})

	it('el botón abre la lista del capítulo donde vas', () => {
		const de = (n: string) => materialesPara(MASCOTAS, n)
		expect(de('1-1')).toBe('1-2')
		expect(de('2-2')).toBe('1-2')
		expect(de('3-3')).toBe('3-2')
		expect(de('4-2')).toBe('4-1')
		// Con la lista debajo de su video, el botón sigue sirviendo.
		expect(de('4-1')).toBe('4-1')
		// La que es solo la lista ya la tiene delante.
		expect(de('1-2')).toBe('')
		expect(de('3-2')).toBe('')
		expect(de('9-9')).toBe('')
	})

	it('sin lista no hay botón', () => {
		const c = curso([
			{ titulo: 'A', materiales: null, lecciones: [leccion('1-1')] },
		])
		expect(materialesPara(c, '1-1')).toBe('')
	})

	it('en un proyecto, el botón es el de siempre', () => {
		expect(materialesPara(ESFERAS, '2-1')).toBe('1-2')
		expect(materialesPara(ESFERAS, '1-2')).toBe('')
		const junta = { ...ESFERAS, materiales: '1-1' }
		expect(materialesPara(junta, '1-1')).toBe('1-1')
		expect(temarioDe(junta, '1-1')[0].tipo).toBe('intro')
	})

	it('hasta quince lecciones caben abiertas', () => {
		const de = (n: number) => esLargo({ lecciones: Array(n).fill('1-1') })
		expect([de(13), de(15), de(16), de(55)]).toEqual([false, false, true, true])
	})
})

describe('lo que se abre en el botón de materiales', () => {
	const video = { type: 'embed', data: {} }
	const titulo = (text: string) => ({ type: 'header', data: { text } })
	const texto = { type: 'paragraph', data: { text: 'Hola' } }
	const lista = { type: 'list', data: { items: [] } }

	it('empieza en el título de la primera lista, sin el saludo', () => {
		const suya = [titulo('Pinceles'), lista, texto, titulo('Lo demás'), lista]
		expect(soloMateriales([titulo('¡Hola!'), texto, ...suya])).toEqual(suya)
	})

	it('debajo de un video, y sin repetir el nombre de la hoja', () => {
		const suya = [titulo('Pinturas acrílicas'), lista]
		expect(
			soloMateriales([
				video,
				titulo('📸 Tu progreso'),
				texto,
				titulo('🧰 Materiales que vas a necesitar:'),
				...suya,
			]),
		).toEqual(suya)
	})

	it('con secciones, el nombre de la primera se queda', () => {
		const suya = [titulo('Proyecto 1'), titulo('Pinceles'), lista]
		expect(soloMateriales([texto, ...suya])).toEqual(suya)
	})

	it('sin ninguna lista, todo menos el video', () => {
		expect(soloMateriales([video, titulo('Resinas'), texto])).toEqual([
			titulo('Resinas'),
			texto,
		])
	})
})

describe('lo que toca en un proyecto', () => {
	const con = (hechos: string[]) => ({
		...ESFERAS,
		intro: { numero: '1-1', hecha: hechos.includes('1-1') },
		pasos: ESFERAS.pasos.map((p) => ({
			...p,
			hecho: hechos.includes(p.numero),
		})),
		otras: ESFERAS.otras.map((o: any) => ({
			...o,
			hecha: hechos.includes(o.numero),
		})),
	})

	it.each([
		['recién llegado, la introducción', [], '1-1'],
		['las fotos de referencia no se brincan', ['1-1'], '1-3'],
		['con las fotos vistas, a pintar', ['1-1', '1-3'], '2-1'],
		['lo opcional no lo detiene', ['1-1', '1-3', '2-1'], '2-3'],
		['a quien ya va adelante no se le regresa', ['2-1', '2-3'], '2-4'],
	])('%s', (_, hechos, numero) => {
		expect(loQueToca(con(hechos))?.numero).toBe(numero)
	})

	it('con todo pintado ya no toca nada', () => {
		expect(loQueToca(con(ESFERAS.pasos.map((p) => p.numero)))).toBeUndefined()
	})

	it('la tira enseña las 11 lecciones', () => {
		const t = temarioDe({ ...ESFERAS, materiales_vistos: true }, '2-1', true)
		expect(t.map((r) => r.numero)).toEqual(ESFERAS.lecciones)
		expect(t[1]).toMatchObject({ tipo: 'materiales', hecho: true })
	})

	it('las fotos de referencia son las del proyecto o las de su capítulo', () => {
		expect(referenciasPara({ referencias: ['1-3'] }, '2-4')).toEqual(['1-3'])
		expect(referenciasPara({}, '2-4')).toEqual([])
		const conFotos = {
			capitulos: MASCOTAS.capitulos.map((c, i) => ({
				...c,
				referencias: i === 2 ? ['3-3'] : [],
			})),
		}
		expect(referenciasPara(conFotos, '3-1')).toEqual(['3-3'])
		expect(referenciasPara(conFotos, '2-1')).toEqual([])
	})
})
