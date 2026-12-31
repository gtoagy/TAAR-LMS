import { beforeAll, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
	;(globalThis as any).__ = (t: string) => t
})
vi.mock('frappe-ui', () => ({ createResource: () => ({}) }))
import { cuando, renglonesDeCursos } from '@/utils/novedades'

beforeAll(() => {
	;(String.prototype as any).format ??= function (this: string, ...v: any[]) {
		return this.replace(/\{(\d+)\}/g, (_, i) => v[i])
	}
	;(window as any).lang = 'es'
})

describe('novedades', () => {
	it('dice cuándo por día de calendario, no por horas', () => {
		const ahora = new Date('2026-12-31T18:00:00Z')
		expect(cuando('2026-12-31 11:00:00', ahora)).toBe('Today')
		expect(cuando('2026-12-30 13:00:00', ahora)).toBe('Yesterday')
		expect(cuando('2026-12-28 12:00:00', ahora)).toBe('3 days ago')
		expect(cuando('2026-12-01 12:00:00', ahora)).toBe('1 de diciembre')
	})

	const cursos = [
		{ curso: 'mar', titulo: 'Mar', fecha: '2027-02-01', proximamente: true },
		{ curso: 'nube', titulo: 'Nube', fecha: '2026-12-01', del_mes: true },
		{ curso: 'color', titulo: 'Color', fecha: '2026-12-10' },
	]
	it('el proyecto del mes no se anuncia a quien ya lo pinta', () => {
		expect(renglonesDeCursos(cursos, true).map((c) => c.curso)).toEqual([
			'mar',
			'color',
		])
	})
	it('cada uno lleva a su pantalla', () => {
		const [mar, nube] = renglonesDeCursos(cursos, false)
		expect(mar.antetitulo).toBe('Coming soon')
		expect(nube.antetitulo).toBe('Project of diciembre')
		expect(nube.ruta).toEqual({ name: 'Proyecto' })
		expect(mar.ruta.params).toEqual({ courseName: 'mar' })
	})
	it('aguanta un servidor anterior', () => {
		expect(renglonesDeCursos(undefined, false)).toEqual([])
	})
})
