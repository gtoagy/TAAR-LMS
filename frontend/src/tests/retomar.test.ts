import { describe, it, expect, vi, afterEach } from 'vitest'
import {
	direccionDeVimeo,
	idDeVideo,
	posicionParaGuardar,
	posicionReciente,
	puntoParaRetomar,
	recordarPosicion,
} from '@/utils/retomar'

describe('idDeVideo', () => {
	it('reconoce el mismo video de Vimeo en todas sus direcciones', () => {
		for (const url of [
			'https://vimeo.com/76979871',
			'https://vimeo.com/76979871/abc123',
			'https://player.vimeo.com/video/76979871?h=abc123',
		])
			expect(idDeVideo(url)).toBe('76979871')
	})

	it('reconoce los de YouTube', () => {
		for (const url of [
			'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
			'https://youtu.be/dQw4w9WgXcQ',
			'https://www.youtube.com/embed/dQw4w9WgXcQ',
		])
			expect(idDeVideo(url)).toBe('dQw4w9WgXcQ')
	})
})

describe('direccionDeVimeo', () => {
	it('la saca de la lección, siempre escrita igual', () => {
		for (const url of [
			'https://player.vimeo.com/video/76979871',
			'https://player.vimeo.com/video/76979871?h=abc123',
			'https://vimeo.com/76979871',
		])
			expect(direccionDeVimeo(url)).toBe('https://vimeo.com/76979871')
	})

	it('de lo que no es Vimeo no dice nada', () => {
		for (const url of ['dQw4w9WgXcQ', '/files/clase.mp4', '', null])
			expect(direccionDeVimeo(url)).toBe(null)
	})
})

describe('posicionReciente', () => {
	afterEach(() => vi.useRealTimers())

	it('vale para volver enseguida y luego deja mandar al servidor', () => {
		vi.useFakeTimers()
		recordarPosicion('https://vimeo.com/11', 73)
		const abierto = 'https://player.vimeo.com/video/11'
		expect(posicionReciente(abierto)).toEqual({ last_position: 73 })
		vi.advanceTimersByTime(121000)
		expect(posicionReciente(abierto)).toBe(null)
	})

	it('de un video que no se ha visto no sabe nada', () => {
		expect(posicionReciente('https://vimeo.com/12')).toBe(null)
	})
})

describe('posicionParaGuardar', () => {
	it('guarda el segundo donde se quedó', () => {
		expect(posicionParaGuardar(306.79, 564)).toBe(306)
	})

	it('cerca del final guarda cero: ya lo terminó', () => {
		expect(posicionParaGuardar(560, 564)).toBe(0)
		expect(posicionParaGuardar(3550, 3600)).toBe(0)
	})

	it('sin saber cuánto dura, guarda lo que hay', () => {
		expect(posicionParaGuardar(40, undefined)).toBe(40)
	})
})

describe('puntoParaRetomar', () => {
	it('abre donde se quedó, no en lo más lejos que llegó', () => {
		expect(
			puntoParaRetomar({ last_position: '120.0', watch_time: '300' }, false)
		).toBe(120)
	})

	it('si lo terminó o apenas empezaba, abre desde el principio', () => {
		expect(
			puntoParaRetomar({ last_position: '0.0', watch_time: '564' }, false)
		).toBe(0)
		expect(puntoParaRetomar({ last_position: 6, watch_time: 6 }, false)).toBe(0)
		expect(puntoParaRetomar(undefined, false)).toBe(0)
	})

	it('un dato echado a perder abre desde el principio', () => {
		for (const last_position of ['Infinity', '1e30', 'nan', -5, 'x'])
			expect(puntoParaRetomar({ last_position }, false)).toBe(0)
	})

	it('con lo guardado de antes usa el máximo, salvo en una lección terminada', () => {
		expect(puntoParaRetomar({ watch_time: '306.79' }, false)).toBe(306)
		expect(
			puntoParaRetomar({ last_position: null, watch_time: '564' }, true)
		).toBe(0)
	})
})
