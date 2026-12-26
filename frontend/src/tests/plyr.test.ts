import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the heavy Plyr dependency — the guard only cares that the constructor
// runs once per element, not what the player does. The settings store is mocked
// too (the seek listener reads it); neither is exercised in this test.
const plyrCtor = vi.hoisted(() =>
	vi.fn(function FakePlyr(this: { on: () => void }) {
		this.on = () => {}
	})
)
vi.mock('plyr', () => ({ default: plyrCtor }))
vi.mock('plyr/dist/plyr.css', () => ({}))
const ajustes = vi.hoisted(() => ({ data: {} as Record<string, unknown> }))
vi.mock('@/stores/settings', () => ({
	useSettings: () => ({ settings: ajustes }),
}))
// En la app, `__` lo pone frappe-ui como global; aquí devuelve el texto tal cual.
vi.stubGlobal('__', (texto: string) => texto)

import { enablePlyr } from '@/utils/plyr'

describe('enablePlyr double-init guard', () => {
	beforeEach(() => {
		plyrCtor.mockClear()
		document.body.innerHTML = ''
	})

	it('initialises Plyr once per .video-player even when enablePlyr runs repeatedly', async () => {
		const el = document.createElement('div')
		el.className = 'video-player'
		el.setAttribute('src', 'dQw4w9WgXcQ')
		document.body.appendChild(el)

		const first = await enablePlyr()
		const second = await enablePlyr()

		// The second pass must reuse the instance, not stack a second player
		// (which is what produced the duplicate controls).
		expect(plyrCtor).toHaveBeenCalledTimes(1)
		expect(first).toHaveLength(1)
		expect(second).toHaveLength(1)
		expect(second[0]).toBe(first[0])
	})

	it('initialises each distinct .video-player exactly once', async () => {
		for (const id of ['aaa', 'bbb']) {
			const el = document.createElement('div')
			el.className = 'video-player'
			el.setAttribute('src', id)
			document.body.appendChild(el)
		}

		await enablePlyr()
		await enablePlyr()

		expect(plyrCtor).toHaveBeenCalledTimes(2)
	})
})

describe('con los controles propios (MandosVideo)', () => {
	const ponerVideo = () => {
		const el = document.createElement('div')
		el.className = 'video-player'
		el.setAttribute('src', 'https://player.vimeo.com/video/76979871')
		document.body.appendChild(el)
	}
	beforeEach(() => {
		plyrCtor.mockClear()
		document.body.innerHTML = ''
		ponerVideo()
	})

	it('va sin barra ni teclado de Plyr y abre en el segundo pedido', async () => {
		const [player] = await enablePlyr({ mandos: true, desde: () => 306 })
		const opciones = plyrCtor.mock.calls[0][1]
		expect(opciones.controls).toEqual([])
		expect(opciones.keyboard).toEqual({ focused: false, global: false })
		expect(opciones.urls.vimeo.iframe).toMatch(/#t=306s$/)
		expect(player.taar).toMatchObject({ mandos: true, desde: 306 })
	})

	it('sin nada que retomar no toca la dirección', async () => {
		await enablePlyr({ mandos: true, desde: () => 0 })
		expect(plyrCtor.mock.calls[0][1].urls).toBeUndefined()
	})

	it('la clave no cambia aunque Plyr ponga su id después, y no se repite', async () => {
		document.body.innerHTML =
			'<div class="video-player" src="https://vimeo.com/1"></div>' +
			'<div class="video-player" src="https://vimeo.com/2"></div>'
		const [uno, dos] = (await enablePlyr({ mandos: true })) as any[]
		const antes = uno.taar.clave
		uno.id = 'plyr-7'
		expect(uno.taar.clave).toBe(antes)
		expect(uno.taar.clave).not.toBe(dos.taar.clave)
	})

	it('sabe la dirección del video aunque Vimeo no la quiera dar', async () => {
		const [player] = (await enablePlyr({ mandos: true })) as any[]
		expect(player.source).toBeUndefined()
		expect(player.taar.fuente).toBe('https://vimeo.com/76979871')
	})

	it('en el editor y las estadísticas sigue la barra de siempre', async () => {
		const [player] = await enablePlyr()
		expect(plyrCtor.mock.calls[0][1].controls).toContain('progress')
		expect(player.taar.mandos).toBe(false)
	})
})
