import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, type App } from 'vue'

const ajustes = vi.hoisted(() => ({ dejaAdelantar: true }))
vi.mock('@/utils/plyr', () => ({
	dejaAdelantar: () => ajustes.dejaAdelantar,
	VELOCIDADES: [0.5, 1, 2],
}))

import MandosVideo from '@/components/Estudio/MandosVideo.vue'

/** Un Plyr de mentira: guarda lo que se le pide y deja lanzar sus eventos. */
const crearPlayer = (desde = 0) => {
	const oyentes: Record<string, Set<() => void>> = {}
	const container = document.createElement('div')
	document.body.appendChild(container)
	return {
		id: Math.random(),
		ready: true,
		speed: 1,
		duration: 564,
		currentTime: desde,
		muted: false,
		media: { paused: true },
		taar: { mandos: true, desde },
		elements: { container },
		fullscreen: { toggle: vi.fn() },
		play: vi.fn(async () => {}),
		pause: vi.fn(),
		on: (e: string, fn: () => void) => (oyentes[e] ??= new Set()).add(fn),
		off: (e: string, fn: () => void) => oyentes[e]?.delete(fn),
		lanzar: async (e: string) => {
			oyentes[e]?.forEach((fn) => fn())
			await nextTick()
		},
		cuantos: () => Object.values(oyentes).reduce((n, s) => n + s.size, 0),
	}
}

describe('MandosVideo', () => {
	let app: App | null
	const siguiente = vi.fn()

	const montar = async (player: any, props = {}) => {
		app = createApp({
			render: () =>
				h(MandosVideo, { player, onSiguiente: siguiente, ...props }),
		})
		app.config.globalProperties.__ = (t: string) => t
		app.mount(document.createElement('div'))
		await nextTick()
	}
	const boton = (texto: string) =>
		[...document.querySelectorAll('button')].find(
			(b) =>
				b.getAttribute('aria-label') === texto ||
				b.textContent?.trim() === texto
		)
	const tecla = (key: string, en: EventTarget = document.body) =>
		en.dispatchEvent(
			new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
		)
	const visibles = () => !!document.querySelector('.mandos--visibles')

	beforeEach(() => {
		vi.useFakeTimers()
		ajustes.dejaAdelantar = true
		vi.stubGlobal('__', (t: string) => t)
		window.matchMedia = vi.fn(() => ({
			matches: false,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		})) as any
	})
	afterEach(() => {
		app?.unmount()
		app = null
		document.body.innerHTML = ''
		siguiente.mockClear()
		vi.useRealTimers()
	})

	it('al volver ofrece continuar, sin decir el minuto', async () => {
		const player = crearPlayer(306)
		await montar(player)
		expect(boton('Continue')).toBeTruthy()
		expect(player.elements.container.textContent).not.toMatch(/5:06/)
		boton('Continue')!.click()
		expect(player.play).toHaveBeenCalled()
		expect(player.currentTime).toBe(306)
	})

	it('mientras carga, el reloj ya dice dónde iba', async () => {
		const player = crearPlayer(306)
		await montar(player)
		await player.lanzar('playing')
		expect(document.querySelector('.pie span')?.textContent).toBe('5:06')
	})

	it('desde el principio lo regresa a cero', async () => {
		const player = crearPlayer(306)
		await montar(player)
		boton('Start from the beginning')!.click()
		expect(player.play).toHaveBeenCalledTimes(1)
		expect(player.currentTime).toBe(0)
	})

	it('si el teléfono arrancó desde cero, lo lleva a donde iba, una sola vez', async () => {
		const player = crearPlayer(306)
		await montar(player)
		player.currentTime = 0
		await player.lanzar('playing')
		await player.lanzar('timeupdate')
		expect(player.currentTime).toBe(306)
		player.currentTime = 20
		await player.lanzar('timeupdate')
		expect(player.currentTime).toBe(20)
	})

	it('el doble clic solo pone pantalla completa con el ratón y sobre el video', async () => {
		const player = crearPlayer()
		await montar(player)
		await player.lanzar('playing')
		const aPlyr = vi.fn()
		player.elements.container.addEventListener('dblclick', aPlyr)
		const doble = (en: Element, pointerType: string) => {
			const abajo = new MouseEvent('pointerdown', { bubbles: true })
			Object.defineProperty(abajo, 'pointerType', { value: pointerType })
			en.dispatchEvent(abajo)
			en.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
		}
		const capa = document.querySelector('.capa')!
		doble(capa, 'touch')
		doble(boton('Skip ahead 10 seconds')!, 'mouse')
		expect(aPlyr).not.toHaveBeenCalled()
		doble(capa, 'mouse')
		expect(aPlyr).toHaveBeenCalledTimes(1)
	})

	it('los controles se esconden solos al correr y se quedan en pausa', async () => {
		const player = crearPlayer()
		await montar(player)
		await player.lanzar('playing')
		await player.lanzar('timeupdate')
		expect(visibles()).toBe(true)
		vi.advanceTimersByTime(3000)
		await nextTick()
		expect(visibles()).toBe(false)
		await player.lanzar('pause')
		vi.advanceTimersByTime(10000)
		await nextTick()
		expect(visibles()).toBe(true)
	})

	it('regresa 10 s con un toque y suma los seguidos', async () => {
		const player = crearPlayer()
		await montar(player)
		await player.lanzar('playing')
		player.currentTime = 100
		await player.lanzar('timeupdate')
		boton('Go back 10 seconds')!.click()
		// Vimeo avisa del segundo viejo antes de llegar al nuevo.
		player.currentTime = 100.2
		await player.lanzar('timeupdate')
		boton('Go back 10 seconds')!.click()
		await nextTick()
		expect(player.currentTime).toBe(80)
		expect(document.querySelector('.burbuja')?.textContent).toContain('20 s')
	})

	it('sin saber todavía cuánto dura, adelantar no lo regresa al inicio', async () => {
		const player = crearPlayer()
		player.duration = 0
		await montar(player)
		await player.lanzar('playing')
		player.currentTime = 5
		await player.lanzar('timeupdate')
		tecla('ArrowRight')
		expect(player.currentTime).toBe(15)
		player.duration = 564
		await player.lanzar('timeupdate')
		expect(document.querySelector<HTMLInputElement>('.rango')!.max).toBe('564')
	})

	it('si la escuela no deja adelantar, solo regresa', async () => {
		ajustes.dejaAdelantar = false
		const player = crearPlayer()
		await montar(player)
		await player.lanzar('playing')
		player.currentTime = 100
		await player.lanzar('timeupdate')
		tecla('ArrowRight')
		expect(player.currentTime).toBe(100)
		tecla('ArrowLeft')
		expect(player.currentTime).toBe(90)
	})

	it('el teclado sirve en toda la lección, menos al escribir o con una hoja abierta', async () => {
		const player = crearPlayer()
		await montar(player)
		const campo = document.body.appendChild(document.createElement('textarea'))
		tecla(' ', campo)
		expect(player.play).not.toHaveBeenCalled()
		tecla(' ')
		expect(player.play).toHaveBeenCalledTimes(1)
		await player.lanzar('playing')
		boton('Speed: 1×')!.click()
		await nextTick()
		tecla(' ')
		expect(player.pause).not.toHaveBeenCalled()
		boton('2×')!.click()
		expect(player.speed).toBe(2)
	})

	it('al terminar espera: ver otra vez, y seguir solo si el botón de la página no se ve', async () => {
		const player = crearPlayer()
		await montar(player, { textoSiguiente: 'Seguir con la resina' })
		await player.lanzar('playing')
		await player.lanzar('ended')
		expect(boton('Watch again')).toBeTruthy()
		expect(boton('Seguir con la resina')).toBeFalsy()
		await player.lanzar('enterfullscreen')
		boton('Seguir con la resina')!.click()
		expect(siguiente).toHaveBeenCalled()
		expect(player.play).not.toHaveBeenCalled()
	})

	it('si el navegador no deja arrancar, vuelve a ofrecer el botón', async () => {
		const player = crearPlayer()
		player.play.mockRejectedValue(new Error('NotAllowedError'))
		await montar(player)
		boton('Play')!.click()
		await vi.advanceTimersByTimeAsync(0)
		expect(player.media.paused).toBe(true)
		expect(boton('Play')).toBeTruthy()
		expect(document.querySelector('.mandos--atraviesa')).toBeTruthy()
		await player.lanzar('playing')
		expect(document.querySelector('.mandos--atraviesa')).toBeFalsy()
	})

	const conDedo = () => {
		window.matchMedia = vi.fn((q: string) => ({
			matches: q === '(pointer: coarse)',
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		})) as any
	}
	const deVimeo = (desde = 0, callado = false) =>
		Object.assign(crearPlayer(desde), {
			isVimeo: true,
			embed: {
				getMuted: vi.fn(async () => callado),
				setMuted: vi.fn(async () => {}),
				getPaused: vi.fn(async () => false),
			},
		})

	it('con el dedo, el primer toque le llega a Vimeo', async () => {
		conDedo()
		const player = deVimeo(306)
		await montar(player)
		expect(document.querySelector('.mandos--atraviesa')).toBeTruthy()
		boton('Start from the beginning')!.click()
		await nextTick()
		expect(player.play).not.toHaveBeenCalled()
		expect(boton('Continue')).toBeFalsy()
		expect(boton('Play')).toBeTruthy()
		await player.lanzar('playing')
		await player.lanzar('timeupdate')
		expect(player.currentTime).toBe(0)
	})

	it('un video que no es de Vimeo se sigue reproduciendo desde el botón', async () => {
		conDedo()
		await montar(crearPlayer())
		expect(document.querySelector('.mandos--atraviesa')).toBeFalsy()
	})

	it('si arrancó en silencio, ofrece activar el sonido', async () => {
		const player = deVimeo(0, true)
		await montar(player)
		await player.lanzar('playing')
		await vi.advanceTimersByTimeAsync(0)
		boton('Unmute')!.click()
		await vi.advanceTimersByTimeAsync(0)
		expect(player.embed.setMuted).toHaveBeenCalledWith(false)
		expect(boton('Unmute')).toBeFalsy()
		expect(boton('Pause')).toBeTruthy()
	})

	it('si al activar el sonido el teléfono lo pausa, continúa con un toque directo', async () => {
		const player = deVimeo(0, true)
		player.embed.getPaused.mockResolvedValue(true)
		await montar(player)
		await player.lanzar('playing')
		player.currentTime = 80
		await player.lanzar('timeupdate')
		boton('Unmute')!.click()
		await vi.advanceTimersByTimeAsync(0)
		expect(boton('Continue')).toBeTruthy()
		expect(document.querySelector('.mandos--atraviesa')).toBeTruthy()
	})

	it('si el alumno lo silenció con la tecla M, no le ofrece nada', async () => {
		const player = deVimeo(0, true)
		player.muted = true
		await montar(player)
		await player.lanzar('playing')
		await vi.advanceTimersByTimeAsync(0)
		expect(boton('Unmute')).toBeFalsy()
	})

	it('al irse no deja oyentes puestos', async () => {
		const player = crearPlayer()
		await montar(player)
		expect(player.cuantos()).toBeGreaterThan(0)
		app!.unmount()
		app = null
		expect(player.cuantos()).toBe(0)
	})
})
