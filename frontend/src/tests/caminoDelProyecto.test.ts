import { describe, expect, it } from 'vitest'
import { pasoActual, trazarCamino } from '@/utils/caminoDelProyecto'

const pasos = (hechos: number, total: number) =>
	Array.from({ length: total }, (_, i) => ({ hecho: i < hechos }))

describe('el camino del proyecto', () => {
	it('el paso actual es el primero sin terminar, aunque se salte uno', () => {
		expect(
			pasoActual([{ hecho: true }, { hecho: false }, { hecho: true }]),
		).toBe(1)
		expect(pasoActual(pasos(3, 3))).toBe(-1)
	})

	it('nada se encima, vaya en el paso que vaya', () => {
		for (let hechos = 0; hechos <= 7; hechos++) {
			const alto = 260
			const c = trazarCamino(pasos(hechos, 7), alto, hechos === 7)
			const ys = [...c.puntos, c.obra].map((p) => p.y)
			ys.slice(1).forEach((y, i) =>
				expect(y - ys[i]).toBeGreaterThanOrEqual(100),
			)
			if (c.actual !== -1) {
				const sigue = ys[c.actual + 1]
				expect(sigue).toBeGreaterThan(c.tarjeta + alto + 60)
			}
			expect(c.alto).toBeGreaterThan(c.obra.y)
		}
	})

	it('solo se pinta el tramo que sale de un paso terminado', () => {
		const c = trazarCamino(pasos(2, 4), 180)
		expect(c.tramos.map((t) => t.pintado)).toEqual([true, true, false, false])
	})

	it('un proyecto sin pasos no truena', () => {
		expect(trazarCamino([]).tramos).toEqual([])
	})
})
