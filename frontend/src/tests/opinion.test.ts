import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { call } = vi.hoisted(() => ({ call: vi.fn() }))
vi.mock('frappe-ui', () => ({ call, createResource: () => ({}) }))

const montar = async () => {
	vi.stubGlobal('__', (t: string) => t)
	const { default: Formulario } =
		await import('@/components/Estudio/FormularioOpinion.vue')
	return mount(Formulario, {
		props: { origen: 'Tarjeta' },
		global: { mocks: { __: (t: string) => t } },
	})
}

describe('¿Cómo te va?', () => {
	beforeEach(() => {
		call.mockReset()
	})

	it('tocar la carita ya cuenta, y el texto se agrega a la misma', async () => {
		call.mockResolvedValue('OP-1')
		const w = await montar()
		await w.findAll('button')[0].trigger('click')
		expect(call).toHaveBeenCalledWith('taar_lms.opiniones.opinar', {
			animo: 'Me cuesta',
			origen: 'Tarjeta',
		})
		expect(w.text()).toContain('What is hard for you?')
		await w.find('textarea').setValue('Subir la foto')
		await w.find('form').trigger('submit')
		await flushPromises()
		expect(call).toHaveBeenLastCalledWith('taar_lms.opiniones.agregar_texto', {
			opinion: 'OP-1',
			texto: 'Subir la foto',
		})
		expect(w.text()).toContain('Thank you, artist!')
	})

	it('si la carita no se guardó, va junto con el texto', async () => {
		call.mockRejectedValueOnce(new TypeError('Failed to fetch'))
		call.mockResolvedValueOnce('OP-2')
		const w = await montar()
		await w.findAll('button')[2].trigger('click')
		await w.find('textarea').setValue('Todo')
		await w.find('form').trigger('submit')
		await flushPromises()
		expect(call).toHaveBeenLastCalledWith('taar_lms.opiniones.opinar', {
			animo: 'Muy bien',
			origen: 'Tarjeta',
			texto: 'Todo',
		})
	})

	it('si falla, no se pierde lo escrito', async () => {
		call.mockRejectedValue(new TypeError('Failed to fetch'))
		const w = await montar()
		await w.findAll('button')[1].trigger('click')
		await w.find('textarea').setValue('Más videos')
		await w.find('form').trigger('submit')
		await flushPromises()
		expect(w.find('[role="alert"]').text()).toContain('could not send')
		expect(w.find('textarea').element.value).toBe('Más videos')
	})
})
