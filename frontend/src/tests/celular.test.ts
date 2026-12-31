import { describe, expect, it } from 'vitest'
import { ladaDe, partirCelular, unirCelular } from '@/utils/celular'

const PREFIJOS = {
	'+52': 'Mexico',
	'+57': 'Colombia',
	'+593': 'Ecuador',
	'+1': 'United States',
}

describe('el celular partido', () => {
	it.each(['+525512345678', '+593991234567', '+12025550123', '+4915112345678'])(
		'%s se parte y se vuelve a unir igual',
		(n) => {
			const { lada, local } = partirCelular(n, PREFIJOS)
			expect(unirCelular(lada, local)).toBe(n)
		},
	)
	it('la lada más larga gana', () => {
		expect(partirCelular('+593991234567', PREFIJOS).lada).toBe('+593')
	})
	it('una lada sola no es un celular', () => {
		expect(unirCelular('+52', '')).toBe('')
		expect(unirCelular('52', '55 1234 5678')).toBe('+525512345678')
		expect(partirCelular('', PREFIJOS)).toEqual({ lada: '', local: '' })
	})
	it('propone la lada del país, si la conoce', () => {
		expect(ladaDe('Colombia', PREFIJOS)).toBe('+57')
		expect(ladaDe('Japan', PREFIJOS)).toBe('')
	})
})
