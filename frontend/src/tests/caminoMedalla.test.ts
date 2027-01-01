import { describe, expect, it, vi } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'

vi.hoisted(() => {
	;(globalThis as any).__ = (t: string) => t
	;(String.prototype as any).format ??= function (this: string, ...v: any[]) {
		return this.replace(/\{(\d+)\}/g, (_, i) => v[i])
	}
})
vi.mock('@/utils/estudio', () => ({ rutaDeLeccion: () => ({}) }))
import Camino from '@/components/Estudio/Camino.vue'

const montar = (hecho: boolean, final: any) =>
	mount(Camino, {
		props: {
			proyecto: {
				curso: 'proyecto-acuarela',
				titulo: 'Proyecto Acuarela',
				portada: '/files/portada.jpg',
				intro: null,
				otras: [],
				pasos: [
					{ leccion: 'a', numero: '2-1', nombre: 'El cielo', frase: '', hecho },
				],
				final,
			},
		},
		global: {
			mocks: { __: (t: string) => t },
			stubs: { RouterLink: RouterLinkStub },
		},
	})

describe('el final del camino', () => {
	it('enseña la medalla por ganar, nunca la portada', () => {
		for (const hecho of [false, true]) {
			const w = montar(hecho, { numero: '3-1', entregada: false })
			expect(w.find('.taar-medalla-gris').exists()).toBe(true)
			expect(w.html()).not.toContain('/files/portada.jpg')
		}
		expect(montar(false, { numero: '3-1' }).text()).toContain('Acuarela medal')
	})

	it('con la foto entregada enseña la obra', () => {
		const w = montar(true, {
			numero: '3-1',
			entregada: true,
			foto: '/mi-obra.webp',
		})
		expect(w.find('.taar-medalla-gris').exists()).toBe(false)
		expect(w.html()).toContain('/mi-obra.webp')
	})
})
