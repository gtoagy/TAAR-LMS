import { describe, expect, it } from 'vitest'
import { estadoDelPase } from '@/utils/pase'

const mensual = {
	is_member: true,
	status: 'Activa',
	plan: 'Mensual',
	proveedor: 'stripe',
	portal: true,
	comparativa: { cursos_solo_anual: ['Curso de Mascotas'] },
}

describe('estadoDelPase', () => {
	it('el mensual con tarjeta puede cambiar, ver recibos y cancelar', () => {
		const e = estadoDelPase(mensual)
		expect(e).toMatchObject({
			nombre: 'mensual',
			fecha: 'renueva',
			principal: null,
		})
		expect(e.acciones).toEqual(['mejorar', 'tarjeta', 'recibos', 'cancelar'])
	})
	it('con PayPal nunca se abre el portal de Stripe', () => {
		for (const extra of [
			{},
			{ status: 'En mora' },
			{ cancel_at_period_end: true },
		]) {
			const e = estadoDelPase({ ...mensual, proveedor: 'paypal', ...extra })
			for (const deStripe of ['tarjeta', 'recibos', 'mejorar', 'reactivar'])
				expect([e.principal, ...e.acciones]).not.toContain(deStripe)
		}
	})
	it('sin cliente en Stripe tampoco', () => {
		expect(estadoDelPase({ ...mensual, portal: false }).acciones).toEqual([])
	})
	it('lo pagado de una vez no se cancela', () => {
		const anual = { ...mensual, plan: 'Anual', pase: true, pase_tipo: 'anual' }
		expect(
			estadoDelPase({ ...anual, renovar: '/comprar/renovar-pase' }),
		).toMatchObject({
			fecha: 'vence',
			principal: 'renovar',
			acciones: [],
		})
		expect(estadoDelPase(anual)).toMatchObject({
			principal: null,
			acciones: [],
		})
		const mes = {
			...mensual,
			pase: true,
			pase_tipo: 'mes',
			cancel_at_period_end: true,
		}
		expect(estadoDelPase(mes)).toMatchObject({
			nombre: 'mes',
			principal: 'suscribirse',
			acciones: [],
		})
		expect(estadoDelPase({ ...mes, regalo: true }).nombre).toBe('regalo')
	})
	it('el mes único que ya se suscribió vuelve a ser una suscripción', () => {
		expect(
			estadoDelPase({ ...mensual, pase: true, pase_tipo: 'mes' }).acciones,
		).toContain('cancelar')
	})
	it('pago pendiente, cancelado y de por vida', () => {
		expect(estadoDelPase({ ...mensual, status: 'En mora' })).toMatchObject({
			etiqueta: 'pendiente',
			principal: 'tarjeta',
		})
		expect(
			estadoDelPase({ ...mensual, cancel_at_period_end: true }),
		).toMatchObject({
			etiqueta: 'cancelado',
			principal: 'reactivar',
			acciones: ['recibos'],
		})
		expect(estadoDelPase({ ...mensual, vitalicio: true })).toMatchObject({
			nombre: 'vitalicio',
			principal: null,
			acciones: [],
		})
	})
})
