import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'

const { call, subir } = vi.hoisted(() => {
	;(globalThis as any).__ = (t: string) => t
	return { call: vi.fn(), subir: vi.fn() }
})
vi.mock('frappe-ui', () => ({
	call,
	toast: { success: vi.fn() },
	FileUploadHandler: class {
		upload = subir
	},
}))
vi.mock('@/utils', () => ({ validateFile: async () => null }))
vi.mock('@/utils/estudio', () => ({ catalogo: { data: [] } }))
import HojaPublicar from '@/components/Estudio/HojaPublicar.vue'

const publicada = {
	id: 'n1',
	texto: 'Feliz año',
	foto: '/files/n1.webp',
	enlace: '/lms/proyecto',
	boton: 'Ver el proyecto',
}
const montar = (publicacion: any) =>
	mount(HojaPublicar, {
		props: { modelValue: true, publicacion },
		global: {
			mocks: { __: (t: string) => t },
			stubs: {
				Hoja: {
					props: ['titulo'],
					template:
						'<div><h2>{{ titulo }}</h2><slot /><slot name="pie" /></div>',
				},
				Campo: { template: '<label><slot id="x" /></label>' },
			},
		},
	})
const boton = (w: any, texto: string) =>
	w.findAll('button').find((b: any) => b.text() === texto)

beforeEach(() => {
	call.mockReset().mockResolvedValue(null)
	subir.mockReset().mockResolvedValue({ file_url: '/private/files/x.jpg' })
	URL.createObjectURL = vi.fn(() => 'blob:x')
	URL.revokeObjectURL = vi.fn()
})

describe('publicar y editar una novedad', () => {
	it('al editar abre lleno y guarda sobre la misma, con su foto', async () => {
		const w = montar(publicada)
		expect(w.get('h2').text()).toBe('Edit post')
		expect(w.get('textarea').element.value).toBe('Feliz año')
		expect(w.get('img').attributes('src')).toBe('/files/n1.webp')
		await w.get('textarea').setValue('Feliz 2027')
		await w.get('form').trigger('submit')
		await flushPromises()
		expect(call).toHaveBeenCalledWith('taar_lms.novedades.editar', {
			id: 'n1',
			texto: 'Feliz 2027',
			foto: undefined,
			enlace: '/lms/proyecto',
			boton: 'Ver el proyecto',
			quitar_foto: false,
		})
		expect(subir).not.toHaveBeenCalled()
		expect(w.emitted('publicada')).toHaveLength(1)
	})

	it('quitar o cambiar la foto se le dice al servidor', async () => {
		const quitar = montar(publicada)
		await boton(quitar, 'Remove').trigger('click')
		await quitar.get('form').trigger('submit')
		await flushPromises()
		expect(call.mock.calls[0][1]).toMatchObject({ quitar_foto: true })

		const cambiar = montar(publicada)
		const entrada = cambiar.get('input[type=file]')
		Object.defineProperty(entrada.element, 'files', {
			value: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })],
		})
		await entrada.trigger('change')
		await flushPromises()
		await cambiar.get('form').trigger('submit')
		await flushPromises()
		expect(call.mock.calls[1][1]).toMatchObject({
			foto: '/private/files/x.jpg',
			quitar_foto: false,
		})
	})

	it('conserva un enlace que no está en la lista', () => {
		const w = montar({ ...publicada, enlace: '/lms/courses/otro' })
		expect(w.get('select').element.value).toBe('/lms/courses/otro')
	})

	it('después de editar, la nueva empieza vacía y se publica aparte', async () => {
		const w = montar(publicada)
		await w.setProps({ modelValue: false })
		await w.setProps({ publicacion: null, modelValue: true })
		expect(w.get('h2').text()).toBe('New post')
		expect(w.get('textarea').element.value).toBe('')
		expect(w.find('img').exists()).toBe(false)
		await w.get('textarea').setValue('Otra')
		await w.get('form').trigger('submit')
		await flushPromises()
		expect(call.mock.calls[0][0]).toBe('taar_lms.novedades.publicar')
	})
})
