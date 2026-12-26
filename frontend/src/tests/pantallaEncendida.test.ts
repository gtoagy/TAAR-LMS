import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
	crearPantallaEncendida,
	TOPE_EN_PAUSA_MS,
} from '@/utils/pantallaEncendida'

const candado = () => ({ release: vi.fn(), addEventListener: vi.fn() })

describe('crearPantallaEncendida', () => {
	let request: ReturnType<typeof vi.fn>
	beforeEach(() => {
		vi.useFakeTimers()
		request = vi.fn(async () => candado())
		Object.defineProperty(navigator, 'wakeLock', {
			value: { request },
			configurable: true,
		})
	})
	afterEach(() => {
		vi.useRealTimers()
		Reflect.deleteProperty(navigator, 'wakeLock')
	})

	it('la pide una sola vez mientras corre', async () => {
		const pantalla = crearPantallaEncendida()
		pantalla.encender()
		await vi.advanceTimersByTimeAsync(0)
		pantalla.encender()
		await vi.advanceTimersByTimeAsync(0)
		expect(request).toHaveBeenCalledTimes(1)
		pantalla.apagar()
	})

	it('en pausa aguanta hasta el tope y luego la suelta', async () => {
		const mio = candado()
		request.mockResolvedValue(mio)
		const pantalla = crearPantallaEncendida()
		pantalla.encender()
		await vi.advanceTimersByTimeAsync(0)
		pantalla.enPausa()
		await vi.advanceTimersByTimeAsync(TOPE_EN_PAUSA_MS - 1)
		expect(mio.release).not.toHaveBeenCalled()
		await vi.advanceTimersByTimeAsync(1)
		expect(mio.release).toHaveBeenCalled()
		pantalla.apagar()
	})

	it('si la lección se cierra antes de que contesten, no la deja prendida', async () => {
		const mio = candado()
		request.mockResolvedValue(mio)
		const pantalla = crearPantallaEncendida()
		pantalla.encender()
		pantalla.apagar()
		await vi.advanceTimersByTimeAsync(0)
		expect(mio.release).toHaveBeenCalled()
	})

	it('sin soporte en el navegador no truena', async () => {
		Reflect.deleteProperty(navigator, 'wakeLock')
		const pantalla = crearPantallaEncendida()
		pantalla.encender()
		await vi.advanceTimersByTimeAsync(0)
		pantalla.apagar()
	})
})
