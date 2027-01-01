import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, reactive } from 'vue'

const { call, toast, guardar, camino, tarea, entrega, push, ruta } = vi.hoisted(() => ({
	push: vi.fn(),
	ruta: { name: 'AssignmentSubmission', query: {} },
	call: vi.fn(),
	toast: { error: vi.fn(), success: vi.fn() },
	guardar: vi.fn(),
	camino: {
		curso: 'nube',
		corto: 'Nube',
		medalla: { con: 'foto', numero: '3-1' },
	},
	tarea: {
		title: 'Comparte tu resultado',
		type: 'Image',
		taar_guardar_resultado: 0,
	},
	entrega: { doc: null as Record<string, unknown> | null },
}))
let recurso: { doc: unknown }
const campo = { value: 'C:\\fakepath\\obra.jpg' }

vi.mock('frappe-ui', () => ({
	Badge: {},
	FormControl: {},
	TextEditor: {},
	Button: { template: '<button><slot /></button>' },
	FileUploader: defineComponent({
		name: 'FileUploader',
		emits: ['success', 'failure'],
		setup(_, { slots, expose }) {
			expose({ inputRef: () => campo })
			return () => h('div', slots.default?.({ uploading: false }))
		},
	}),
	call,
	toast,
	createResource: ({ url }: { url: string }) =>
		url.includes('camino')
			? { data: camino, submit: async () => camino }
			: reactive({ data: tarea }),
	createDocumentResource: () =>
		(recurso = reactive({
			doc: null,
			reload: vi.fn(),
			setValue: { submit: guardar },
		})),
}))
vi.mock('vue-router', () => ({
	useRouter: () => ({
		push,
		currentRoute: { value: ruta },
	}),
}))
vi.mock('@/utils', () => ({ validateFile: vi.fn() }))
vi.mock('@/components/ShortcutTooltip.vue', () => ({ default: {} }))
vi.mock('@/composables/useKeyboardShortcuts', () => ({
	useKeyboardShortcuts: vi.fn(),
	saveShortcut: vi.fn(),
}))

const montar = async (
	user: { data: { name: string } | null } = {
		data: { name: 'a@example.com' },
	},
	submissionName = 'new',
) => {
	vi.stubGlobal('__', (t: string) => t)
	const { default: Assignment } = await import('@/components/Assignment.vue')
	const w = mount(Assignment, {
		props: { assignmentID: 'A-1', submissionName, showTitle: false },
		global: {
			provide: { $user: user },
			mocks: { __: (t: string) => ({ toString: () => t, format: () => t }) },
		},
	})
	recurso.doc = entrega.doc
	await flushPromises()
	return w
}

describe('subir la foto de la tarea', () => {
	beforeEach(() => {
		call.mockReset()
		toast.error.mockReset()
		campo.value = 'C:\\fakepath\\obra.jpg'
		tarea.taar_guardar_resultado = 0
		entrega.doc = null
		window.history.pushState({}, '', '/')
	})

	it('avisa si la subida falla y deja elegir la misma foto otra vez', async () => {
		const w = await montar()
		w.findComponent({ name: 'FileUploader' }).vm.$emit('failure', undefined)
		await flushPromises()
		expect(w.find('[role="alert"]').text()).toContain('could not upload')
		expect(campo.value).toBe('')
	})

	it('no dice que la recibimos si la entrega no se guardó', async () => {
		call.mockRejectedValue(new TypeError('Failed to fetch'))
		const w = await montar()
		w.findComponent({ name: 'FileUploader' }).vm.$emit('success', {
			file_url: '/private/files/obra.jpg',
		})
		await flushPromises()
		expect(w.text()).not.toContain('We received your exercise!')
		expect(w.find('[role="alert"]').text()).toContain('could not save')
	})

	it('confirma cuando la entrega sí quedó', async () => {
		call.mockResolvedValue({ name: 'S-1' })
		const w = await montar()
		w.findComponent({ name: 'FileUploader' }).vm.$emit('success', {
			file_url: '/private/files/obra.jpg',
		})
		await flushPromises()
		expect(w.text()).toContain('We received your exercise!')
		expect(w.find('[role="alert"]').exists()).toBe(false)
	})

	it('dentro de una lección avisa y no cambia de página', async () => {
		call.mockResolvedValue({ name: 'S-1' })
		ruta.name = 'Lesson'
		push.mockReset()
		const aviso = vi.fn()
		window.addEventListener('taar-tarea-entregada', aviso)
		const w = await montar()
		w.findComponent({ name: 'FileUploader' }).vm.$emit('success', {
			file_url: '/private/files/obra.jpg',
		})
		await flushPromises()
		window.removeEventListener('taar-tarea-entregada', aviso)
		ruta.name = 'AssignmentSubmission'
		expect(w.emitted('entregada')).toEqual([['S-1']])
		expect(aviso).toHaveBeenCalledTimes(1)
		expect(push).not.toHaveBeenCalled()
	})

	it('ofrece la medalla en la obra final, aunque la sesión llegue tarde', async () => {
		window.history.pushState({}, '', '/lms/courses/nube/learn/3-1')
		const user = reactive<{ data: { name: string } | null }>({ data: null })
		const w = await montar(user)
		await flushPromises()
		expect(w.text()).not.toContain('{0} medal')
		user.data = { name: 'a@example.com' }
		await flushPromises()
		expect(w.text()).toContain('Upload the photo of your piece')
		expect(w.text()).toContain('{0} medal')
	})

	it('en otra lección del mismo curso no habla de medalla', async () => {
		window.history.pushState({}, '', '/lms/courses/nube/learn/2-1')
		const w = await montar()
		await flushPromises()
		expect(w.text()).toContain('Upload the photo of your exercise')
		expect(w.text()).not.toContain('{0} medal')
	})
})

describe('el permiso para mostrar la obra', () => {
	const entregada = (mas = {}) => {
		tarea.taar_guardar_resultado = 1
		entrega.doc = {
			name: 'S-1',
			member: 'a@example.com',
			owner: 'a@example.com',
			assignment_attachment: '/private/files/obra.jpg',
			...mas,
		}
	}
	const boton = (w: ReturnType<typeof mount>, texto: string) =>
		w.findAll('button').find((b) => b.text() === texto)

	beforeEach(() => {
		call.mockReset()
		window.history.pushState({}, '', '/')
	})

	it('un «no» queda como contestado', async () => {
		entregada()
		call.mockResolvedValue({})
		const w = await montar(undefined, 'S-1')
		await boton(w, 'I would rather not')!.trigger('click')
		await flushPromises()
		expect(call).toHaveBeenCalledWith(
			'frappe.client.set_value',
			expect.objectContaining({
				name: 'S-1',
				fieldname: { taar_permiso_publicar: 0, taar_permiso_contestado: 1 },
			}),
		)
		expect(w.text()).toContain('Understood, we will not show it.')
	})

	it('si no se guardó, la pregunta sigue ahí', async () => {
		entregada()
		call.mockRejectedValue(new TypeError('Failed to fetch'))
		const w = await montar(undefined, 'S-1')
		await boton(w, 'Yes, of course')!.trigger('click')
		await flushPromises()
		expect(w.text()).toContain('We could not save your answer')
		expect(boton(w, 'Yes, of course')).toBeTruthy()
	})

	it('a quien dio el permiso de antes se le vuelve a preguntar', async () => {
		entregada({ taar_permiso_publicar: 1, taar_permiso_contestado: 0 })
		const w = await montar(undefined, 'S-1')
		expect(w.text()).toContain('May we show your piece?')
	})

	it('cambiar la foto no toca la respuesta', async () => {
		entregada({ taar_permiso_publicar: 1, taar_permiso_contestado: 1 })
		const w = await montar(undefined, 'S-1')
		w.findComponent({ name: 'FileUploader' }).vm.$emit('success', {
			file_url: '/private/files/otra.jpg',
		})
		await flushPromises()
		const [cambios] = guardar.mock.calls[0]
		expect(cambios.assignment_attachment).toBe('/private/files/otra.jpg')
		expect(Object.keys(cambios)).not.toContain('taar_permiso_publicar')
	})
})
