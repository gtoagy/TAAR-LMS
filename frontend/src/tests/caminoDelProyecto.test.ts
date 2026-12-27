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

	it('la introducción abre el camino sin encimarse, vaya en el paso que vaya', () => {
		for (let hechos = 0; hechos <= 4; hechos++) {
			const c = trazarCamino(pasos(hechos, 4), 180, hechos === 4, true)
			const sin = trazarCamino(pasos(hechos, 4), 180, hechos === 4)
			// El aro del paso actual mide 61 de radio, y el círculo de la intro, 28.
			const radio = c.actual === 0 ? 61 : 36
			expect(c.puntos[0].y - radio).toBeGreaterThan(c.intro.y + 28)
			expect(c.intro.y - 28).toBeGreaterThanOrEqual(0)
			// Todo lo demás baja parejo.
			expect(c.alto - sin.alto).toBe(c.puntos[0].y - sin.puntos[0].y)
			expect(c.tramos).toHaveLength(sin.tramos.length)
		}
	})

	it('sin introducción el camino queda como estaba', () => {
		const c = trazarCamino(pasos(1, 4), 180)
		expect(c.intro).toBeNull()
		expect(c.entrada).toBeNull()
		expect(c.puntos[0].y).toBe(48)
	})
})
