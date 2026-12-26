import { describe, it, expect } from 'vitest'
import { crearContadorDeToques, SALTO_SEGUNDOS } from '@/utils/dobleToque'

describe('crearContadorDeToques', () => {
	it('un toque suelto no salta', () => {
		const tocar = crearContadorDeToques()
		expect(tocar('atras', 1000)).toBe(0)
	})

	it('dos toques seguidos en el mismo lado saltan 10 s', () => {
		const tocar = crearContadorDeToques()
		tocar('atras', 1000)
		expect(tocar('atras', 1200)).toBe(SALTO_SEGUNDOS)
	})

	it('dos toques muy separados no cuentan como doble', () => {
		const tocar = crearContadorDeToques()
		tocar('adelante', 1000)
		expect(tocar('adelante', 1500)).toBe(0)
	})

	it('un toque en cada lado no salta', () => {
		const tocar = crearContadorDeToques()
		tocar('atras', 1000)
		expect(tocar('adelante', 1100)).toBe(0)
	})

	it('ya en racha, cada toque suma otros 10 s', () => {
		const tocar = crearContadorDeToques()
		tocar('atras', 1000)
		expect(tocar('atras', 1200)).toBe(10)
		// Más lento que un doble toque, pero dentro de la racha.
		expect(tocar('atras', 1800)).toBe(20)
		expect(tocar('atras', 2400)).toBe(30)
		// Se acabó la racha: vuelve a empezar.
		expect(tocar('atras', 4000)).toBe(0)
	})
})
