import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEMASIADO, cuidarFoto, vFotosEnteras } from '@/utils/fotoEntera'
import Polaroid from '@/components/Estudio/Polaroid.vue'

const foto = (src = '/files/esfera.jpg') => {
	const img = document.createElement('img')
	img.setAttribute('src', src)
	document.body.append(img)
	return img
}
const avisa = (img, que) => img.dispatchEvent(new Event(que))
const OTRA = /^\/files\/esfera\.jpg\?reintento=\d+$/

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
	vi.useRealTimers()
	document.body.innerHTML = ''
})

describe('las fotos se enseñan enteras', () => {
	it('espera escondida y aparece al llegar', () => {
		const img = foto()
		cuidarFoto(img)
		expect(img.dataset.foto).toBe('esperando')
		avisa(img, 'load')
		expect(img.dataset.foto).toBeUndefined()
	})

	it('si se corta, la vuelve a pedir dos veces y luego avisa', () => {
		const img = foto()
		const alFallar = vi.fn()
		cuidarFoto(img, { alFallar })
		avisa(img, 'error')
		vi.advanceTimersByTime(1000)
		expect(img.getAttribute('src')).toMatch(OTRA)
		avisa(img, 'error')
		vi.advanceTimersByTime(3000)
		expect(img.getAttribute('src')).toMatch(OTRA)
		expect(alFallar).not.toHaveBeenCalled()
		avisa(img, 'error')
		expect(alFallar).toHaveBeenCalledOnce()
		expect(img.dataset.foto).toBe('esperando')
	})

	it('si tarda, avisa sin cortar la descarga', () => {
		const img = foto()
		const alTardar = vi.fn()
		const alLlegar = vi.fn()
		cuidarFoto(img, { alTardar, alLlegar })
		vi.advanceTimersByTime(DEMASIADO)
		expect(alTardar).toHaveBeenCalledOnce()
		expect(img.getAttribute('src')).toBe('/files/esfera.jpg')
		avisa(img, 'load')
		expect(alLlegar).toHaveBeenCalledOnce()
	})

	it('al volver a la app pide solo las que faltan', () => {
		const falta = foto()
		const llego = foto('/files/mar.jpg')
		cuidarFoto(falta)
		cuidarFoto(llego)
		avisa(llego, 'load')
		document.dispatchEvent(new Event('visibilitychange'))
		vi.advanceTimersByTime(4000)
		expect(falta.getAttribute('src')).toMatch(OTRA)
		expect(llego.getAttribute('src')).toBe('/files/mar.jpg')
	})

	it('respeta la dirección que ya trae parámetros', () => {
		const img = foto('/api/x?file_url=%2Fprivate%2Fa.jpg')
		cuidarFoto(img)
		window.dispatchEvent(new Event('online'))
		vi.advanceTimersByTime(4000)
		window.dispatchEvent(new Event('online'))
		vi.advanceTimersByTime(4000)
		expect(img.getAttribute('src')).toMatch(
			/^\/api\/x\?file_url=%2Fprivate%2Fa\.jpg&reintento=\d+$/,
		)
	})

	it('la polaroid que no abre enseña la portada', async () => {
		const w = mount(Polaroid, {
			props: { foto: '/files/obra.heic', portada: '/files/esfera.jpg' },
		})
		for (const pausa of [1000, 3000, 0]) {
			await w.find('img').trigger('error')
			vi.advanceTimersByTime(pausa)
		}
		await w.vm.$nextTick()
		expect(w.find('img').attributes('src')).toBe('/files/esfera.jpg')
		expect(w.find('img').attributes('data-foto')).toBe('esperando')
		await w.find('img').trigger('load')
		expect(w.find('img').attributes('data-foto')).toBeUndefined()
	})

	it('cuida las del cuestionario, que vienen en HTML', () => {
		const w = mount({
			directives: { fotosEnteras: vFotosEnteras },
			template: `<div v-fotos-enteras v-html="'<p>¿Cuál?</p><img src=/files/esfera.jpg>'" />`,
		})
		expect(w.find('img').attributes('data-foto')).toBe('esperando')
	})
})
