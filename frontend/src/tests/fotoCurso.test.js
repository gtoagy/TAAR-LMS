import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import FotoCurso from '@/components/Estudio/FotoCurso.vue'

const montar = (src) => mount(FotoCurso, { props: { src } })

describe('la portada de un curso', () => {
	it('no se enseña hasta que está entera', async () => {
		const w = montar('/files/pelaje.jpg')
		expect(w.find('img').attributes('src')).toBe('/files/pelaje.jpg')
		expect(w.find('img').classes()).toContain('opacity-0')
		await w.find('img').trigger('load')
		expect(w.find('img').classes()).toContain('opacity-100')
	})

	it('si se corta, la vuelve a pedir una vez con otra dirección', async () => {
		const w = montar('/files/pelaje.jpg')
		await w.find('img').trigger('error')
		expect(w.find('img').attributes('src')).toMatch(
			/^\/files\/pelaje\.jpg\?reintento=\d+$/,
		)
		await w.find('img').trigger('error')
		expect(w.find('img').exists()).toBe(false)
	})

	it('con otra foto empieza de cero', async () => {
		const w = montar('/files/pelaje.jpg')
		await w.find('img').trigger('error')
		await w.find('img').trigger('error')
		await w.setProps({ src: '/files/mar.jpg' })
		expect(w.find('img').attributes('src')).toBe('/files/mar.jpg')
	})

	it('un curso sin foto no pide nada', () => {
		expect(montar(null).find('img').exists()).toBe(false)
	})
})
