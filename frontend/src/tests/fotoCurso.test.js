import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import FotoCurso from '@/components/Estudio/FotoCurso.vue'

const montar = (src) => mount(FotoCurso, { props: { src } })
const espera = (w) => w.find('img').attributes('data-foto')

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('la portada de un curso', () => {
	it('no se enseña hasta que está entera', async () => {
		const w = montar('/files/pelaje.jpg')
		expect(w.find('img').attributes('src')).toBe('/files/pelaje.jpg')
		expect(espera(w)).toBe('esperando')
		await w.find('img').trigger('load')
		expect(espera(w)).toBeUndefined()
	})

	it('si se corta, la vuelve a pedir con otra dirección', async () => {
		const w = montar('/files/pelaje.jpg')
		await w.find('img').trigger('error')
		vi.advanceTimersByTime(1000)
		expect(w.find('img').attributes('src')).toMatch(
			/^\/files\/pelaje\.jpg\?reintento=\d+$/,
		)
		expect(espera(w)).toBe('esperando')
	})

	it('con otra foto empieza de cero', async () => {
		const w = montar('/files/pelaje.jpg')
		await w.find('img').trigger('load')
		await w.setProps({ src: '/files/mar.jpg' })
		expect(w.find('img').attributes('src')).toBe('/files/mar.jpg')
		expect(espera(w)).toBe('esperando')
	})

	it('un curso sin foto no pide nada', () => {
		expect(montar(null).find('img').exists()).toBe(false)
	})
})
