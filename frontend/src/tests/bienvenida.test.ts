import { beforeAll, describe, expect, it, vi } from 'vitest'

let b: typeof import('@/utils/bienvenida')
beforeAll(async () => {
	vi.stubGlobal('__', (t: string) => t)
	b = await import('@/utils/bienvenida')
})

describe('bienvenida', () => {
	it('reconoce los temas que manda el servidor', () => {
		const opciones = [
			'Creación de mascotas realistas',
			'Creación de retratos de personas',
			'Fundamentos para aprender a pintar (teoría del color, luces y sombras, etc)',
			'Un poco de todo :)',
		]
		expect(opciones.map((o) => b.temaDe(o)?.texto)).toEqual([
			'Realistic pets',
			'Portraits of people',
			'Fundamentals: color, light and shadow',
			'A bit of everything',
		])
		expect(b.temaDe('Paisajes')).toBeUndefined()
	})

	it('los días dependen del mes, y febrero llega al 29', () => {
		expect([b.diasDelMes(''), b.diasDelMes(2), b.diasDelMes(4)]).toEqual([
			31, 29, 30,
		])
		expect(b.leerCumple('03-14')).toEqual({ mes: 3, dia: 14 })
		expect(b.leerCumple('')).toBeNull()
	})
})
