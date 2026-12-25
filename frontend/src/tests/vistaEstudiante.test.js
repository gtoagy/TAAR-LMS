import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('frappe-ui', () => ({ call: vi.fn(), toast: { info: vi.fn() } }))

const cargar = async (tipo) => {
	vi.resetModules()
	sessionStorage.clear()
	if (tipo) sessionStorage.setItem('taar-vista', tipo)
	return import('@/utils/vistaEstudiante')
}

describe('la vista de estudiante', () => {
	const original = window.fetch
	let pedir
	beforeEach(() => {
		globalThis.__ = (t) => t
		pedir = vi.fn(async () => new Response('{}'))
		window.fetch = pedir
	})
	afterEach(() => {
		window.fetch = original
	})

	it('sin vista no toca ninguna llamada', async () => {
		const { vista } = await cargar(null)
		expect(vista).toBe(null)
		expect(window.fetch).toBe(pedir)
	})

	it('un tipo desconocido no cuenta', async () => {
		expect((await cargar('Administrator')).vista).toBe(null)
		expect((await cargar('toString')).vista).toBe(null)
	})

	it('marca lo que va a la API de la escuela y nada más', async () => {
		await cargar('anual')
		const base = window.location.origin
		await window.fetch(`${base}/api/method/x`, {
			method: 'POST',
			headers: { 'X-Frappe-CSRF-Token': 'abc' },
			body: '{}',
		})
		const pedido = pedir.mock.calls[0][0]
		expect(pedido.headers.get('X-TAAR-Vista')).toBe('anual')
		expect(pedido.headers.get('X-Frappe-CSRF-Token')).toBe('abc')
		await window.fetch('https://player.vimeo.com/api/x')
		expect(pedir.mock.calls[1][0]).toBe('https://player.vimeo.com/api/x')
	})

	it('si la sesión se acabó, sale de la vista', async () => {
		await cargar('anual')
		pedir.mockResolvedValueOnce(new Response('{}', { status: 401 }))
		await window.fetch(`${window.location.origin}/api/method/x`)
		expect(sessionStorage.getItem('taar-vista')).toBe(null)
	})
})
