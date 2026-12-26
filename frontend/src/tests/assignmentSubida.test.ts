import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, reactive } from 'vue'

const { call, toast } = vi.hoisted(() => ({
	call: vi.fn(),
	toast: { error: vi.fn(), success: vi.fn() },
}))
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
	createResource: () =>
		reactive({ data: { title: 'Comparte tu resultado', type: 'Image' } }),
	createDocumentResource: () => reactive({ doc: null, reload: vi.fn() }),
}))
vi.mock('vue-router', () => ({
	useRouter: () => ({
		push: vi.fn(),
		currentRoute: { value: { name: 'AssignmentSubmission', query: {} } },
	}),
}))
vi.mock('@/utils', () => ({ validateFile: vi.fn() }))
vi.mock('@/components/ShortcutTooltip.vue', () => ({ default: {} }))
vi.mock('@/composables/useKeyboardShortcuts', () => ({
	useKeyboardShortcuts: vi.fn(),
	saveShortcut: vi.fn(),
}))

const montar = async () => {
	vi.stubGlobal('__', (t: string) => t)
	const { default: Assignment } = await import('@/components/Assignment.vue')
	return mount(Assignment, {
		props: { assignmentID: 'A-1', submissionName: 'new', showTitle: false },
		global: {
			provide: { $user: reactive({ data: { name: 'a@example.com' } }) },
			mocks: { __: (t: string) => ({ toString: () => t, format: () => t }) },
		},
	})
}

describe('subir la foto de la tarea', () => {
	beforeEach(() => {
		call.mockReset()
		toast.error.mockReset()
		campo.value = 'C:\\fakepath\\obra.jpg'
	})

	it('avisa si la subida falla y deja elegir la misma foto otra vez', async () => {
		const w = await montar()
		w.findComponent({ name: 'FileUploader' }).vm.$emit('failure', undefined)
		await flushPromises()
		expect(w.find('[role="alert"]').text()).toContain('could not upload')
		expect(campo.value).toBe('')
	})

	it('no dice «recibimos tu proyecto» si la entrega no se guardó', async () => {
		call.mockRejectedValue(new TypeError('Failed to fetch'))
		const w = await montar()
		w.findComponent({ name: 'FileUploader' }).vm.$emit('success', {
			file_url: '/private/files/obra.jpg',
		})
		await flushPromises()
		expect(w.text()).not.toContain('We received your project!')
		expect(w.find('[role="alert"]').text()).toContain('could not save')
	})

	it('confirma cuando la entrega sí quedó', async () => {
		call.mockResolvedValue({ name: 'S-1' })
		const w = await montar()
		w.findComponent({ name: 'FileUploader' }).vm.$emit('success', {
			file_url: '/private/files/obra.jpg',
		})
		await flushPromises()
		expect(w.text()).toContain('We received your project!')
		expect(w.find('[role="alert"]').exists()).toBe(false)
	})
})
