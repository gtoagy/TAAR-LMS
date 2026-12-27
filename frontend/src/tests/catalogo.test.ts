import { describe, expect, it } from 'vitest'
import {
	alternar,
	buscar,
	cuantosDaria,
	enDosColumnas,
	filtrar,
	gruposDe,
	porSecciones,
} from '@/utils/catalogo'

const curso = (
	titulo: string,
	seccion: string | null,
	etiquetas = '',
	mas = {},
) => ({
	curso: titulo,
	titulo,
	seccion,
	etiquetas: etiquetas.split(', ').filter(Boolean),
	sobre: '',
	es_proyecto: false,
	del_mes: false,
	proximamente: false,
	inscrito: false,
	fecha: '2026-08-05',
	...mas,
})
const cursos = [
	curso(
		'El valor de tu obra',
		'Emprende con tu arte',
		'Negocio, Workshops en vivo',
	),
	curso('Mascotas', 'Cursos desde cero', 'Mascotas, Lienzo, Principiante', {
		inscrito: true,
		avance: 35,
	}),
	curso('Mar', 'Proyectos mensuales', 'Naturaleza, Lienzo', {
		es_proyecto: true,
		fecha: '2026-08-22',
	}),
	curso('Esferas', 'Proyectos mensuales', 'Mascotas', {
		es_proyecto: true,
		del_mes: true,
		fecha: '2026-08-01',
	}),
	curso(
		'Nenúfares',
		'Más proyectos',
		'Obras famosas, Papel, Workshops en vivo',
		{
			sobre: 'Pinta tu versión de los Nenúfares de Monet.',
		},
	),
	curso('Perrito', 'Fundas de celular', 'Mascotas, Funda, Workshops en vivo', {
		inscrito: true,
		avance: 100,
	}),
	curso('Sin nada', null),
]
const nombres = (l: { titulo: string }[]) => l.map((c) => c.titulo)
const grupos = gruposDe(cursos, true)
const grupo = (id: string) => grupos.find((g) => g.id === id)

describe('las secciones', () => {
	it('salen en su orden, y el proyecto de este mes va primero', () => {
		const s = porSecciones(cursos)
		expect(nombres(s)).toEqual([
			'Proyectos mensuales',
			'Cursos desde cero',
			'Fundas de celular',
			'Más proyectos',
			'Emprende con tu arte',
		])
		expect(nombres(s[0].cursos)).toEqual(['Esferas', 'Mar'])
		expect(nombres(s[3].cursos)).toEqual(['Nenúfares', 'Sin nada'])
	})
	it('una categoría nueva sale al final y no se pierde', () => {
		const s = porSecciones([curso('Hojas', 'Acuarela'), ...cursos])
		expect(s.at(-1)?.titulo).toBe('Acuarela')
	})
	it('se reparten parejas en dos columnas, sin perder ninguna', () => {
		const de = (...n: number[]) =>
			n.map((x, i) => ({ titulo: String(i), cursos: Array(x) }))
		const [a, b] = enDosColumnas(de(4, 3, 5, 3, 2))
		expect([nombres(a), nombres(b)]).toEqual([
			['0', '2'],
			['1', '3', '4'],
		])
		expect(enDosColumnas([])).toEqual([[], []])
		expect(enDosColumnas(de(3))[0]).toHaveLength(1)
	})
})

describe('los filtros', () => {
	it('solo ofrecen lo que hay, y una etiqueta nueva sale en Tema', () => {
		expect(grupos.map((g) => g.id)).toEqual([
			'tema',
			'nivel',
			'superficie',
			'formato',
			'avance',
		])
		expect(gruposDe(cursos, false).some((g) => g.id === 'avance')).toBe(false)
		const [tema] = gruposDe([curso('x', null, 'Acuarela, MASCOTAS')], false)
		expect(tema.opciones.map((o) => o.id)).toEqual(['mascotas', 'acuarela'])
	})
	it('dentro de un grupo suman y entre grupos se cumplen todos', () => {
		expect(
			nombres(filtrar(cursos, grupos, ['mascotas', 'negocio'])),
		).toHaveLength(4)
		expect(
			nombres(filtrar(cursos, grupos, ['mascotas', 'workshops en vivo'])),
		).toEqual(['Perrito'])
		expect(filtrar(cursos, grupos, [])).toHaveLength(cursos.length)
	})
	it('el avance sale de lo que lleva cada uno', () => {
		expect(nombres(filtrar(cursos, grupos, ['a-medias']))).toEqual(['Mascotas'])
		expect(nombres(filtrar(cursos, grupos, ['terminados']))).toEqual([
			'Perrito',
		])
		expect(filtrar(cursos, grupos, ['sin-empezar'])).toHaveLength(5)
	})
	it('la cuenta de una opción mira solo los otros grupos', () => {
		const cuenta = (g: string, id: string) =>
			cuantosDaria(cursos, grupos, ['mascotas'], grupo(g), id)
		expect(cuenta('superficie', 'papel')).toBe(0)
		expect(cuenta('superficie', 'funda')).toBe(1)
		expect(cuenta('tema', 'negocio')).toBe(1)
	})
	it('quitar una nunca deja la lista vacía', () => {
		const antes = ['mascotas', 'obras famosas', 'papel']
		expect(filtrar(cursos, grupos, antes)).toHaveLength(1)
		const despues = alternar(
			cursos,
			grupos,
			antes,
			grupo('tema'),
			'obras famosas',
		)
		expect(despues).toEqual(['mascotas'])
	})
})

describe('la lupa', () => {
	const halla = (q: string) => nombres(buscar(cursos, q))
	it('busca por título, tema y de qué va, sin acentos', () => {
		expect(halla('nenufares')).toEqual(['Nenúfares'])
		expect(halla('Monet')).toEqual(['Nenúfares'])
		expect(halla('perro')).toEqual(['Mascotas', 'Esferas', 'Perrito'])
		expect(halla('fundas de celular')).toEqual(['Perrito'])
		expect(halla('workshop')).toHaveLength(3)
		expect(halla('xyz')).toEqual([])
		expect(halla('  ')).toHaveLength(cursos.length)
	})
})
