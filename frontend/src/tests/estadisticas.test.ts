import { flushPromises, shallowMount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { reactive } from 'vue'

const { reload, replace, sesion } = vi.hoisted(() => ({
	reload: vi.fn(),
	replace: vi.fn(),
	sesion: { isLoggedIn: true },
}))

vi.mock('frappe-ui', () => ({
	AxisChart: {},
	Breadcrumbs: {},
	DonutChart: {},
	LoadingIndicator: {},
	NumberChart: {},
	Tooltip: {},
	usePageMeta: vi.fn(),
	// Con datos puestos: así se ve también lo que quedó guardado en el navegador.
	createResource: ({ url }: { url: string }) => ({
		data: url.endsWith('get_chart_details') ? { users: 443 } : [],
		loading: false,
		reload,
	}),
}))
vi.mock('vue-router', () => ({ useRouter: () => ({ replace }) }))
vi.mock('@/stores/session', () => ({
	sessionStore: () => ({ brand: {}, ...sesion }),
}))

const montar = async (data: object | null) => {
	vi.stubGlobal('__', (t: string) => t)
	const { default: Statistics } = await import('@/pages/Statistics.vue')
	const w = shallowMount(Statistics, {
		global: {
			provide: { $user: reactive({ data }) },
			mocks: { __: (t: string) => t },
		},
	})
	await flushPromises()
	return w
}

describe('estadísticas', () => {
	beforeEach(() => {
		reload.mockReset()
		replace.mockReset()
		sesion.isLoggedIn = true
	})

	it('un estudiante no pide ni ve las cifras, y va a Inicio', async () => {
		const w = await montar({ name: 'a@example.com' })
		expect(reload).not.toHaveBeenCalled()
		expect(w.find('header').exists()).toBe(false)
		expect(replace).toHaveBeenCalledWith({ name: 'Home' })
	})

	it('sin sesión también va a Inicio', async () => {
		sesion.isLoggedIn = false
		await montar(null)
		expect(reload).not.toHaveBeenCalled()
		expect(replace).toHaveBeenCalledWith({ name: 'Home' })
	})

	it('mientras no se sabe quién es, espera', async () => {
		await montar(null)
		expect(reload).not.toHaveBeenCalled()
		expect(replace).not.toHaveBeenCalled()
	})

	it('el equipo las ve', async () => {
		const w = await montar({ name: 'm@example.com', is_moderator: true })
		expect(reload).toHaveBeenCalledTimes(5)
		expect(w.find('header').exists()).toBe(true)
		expect(replace).not.toHaveBeenCalled()
	})
})
