/**
 * Qué enseñar en Membresía según lo que tiene cada quien.
 *
 * Es una función y no una cadena de `v-if` para poder probar todos los casos
 * juntos: aquí un error es ofrecer cancelar algo que no se renueva, o el portal
 * de Stripe a quien paga con PayPal.
 *
 * @param {object} m lo que responde taar_lms.api.get_my_membership
 */
export function estadoDelPase(m) {
	const conPaypal = m.proveedor === 'paypal'
	const enMora = m.status === 'En mora'
	const base = {
		nombre:
			m.plan === 'Mensual'
				? 'mensual'
				: m.plan === 'Anual'
					? 'anual'
					: 'membresia',
		etiqueta: enMora ? 'pendiente' : 'activo',
		/** El dato de arriba: 'renueva' | 'vence' | 'termina' | null */
		fecha: null,
		conPrecio: false,
		/** El botón: 'tarjeta' | 'paypal' | 'renovar' | 'suscribirse' | 'reactivar' | null */
		principal: null,
		/** Los renglones, en su orden. */
		acciones: [],
		/** El texto que explica el botón. */
		nota: null,
	}

	if (m.vitalicio)
		return {
			...base,
			nombre: 'vitalicio',
			etiqueta: 'activo',
			nota: 'vitalicio',
		}

	// Pagado de una vez: no hay suscripción que cancelar ni tarjeta que cambiar.
	if (m.pase && m.pase_tipo === 'anual')
		return {
			...base,
			nombre: 'anual',
			etiqueta: m.en_gracia ? 'vencido' : 'activo',
			fecha: 'vence',
			principal: m.renovar ? 'renovar' : null,
			nota: m.renovar
				? m.en_gracia
					? 'gracia'
					: 'renovable'
				: 'noSeRenueva',
		}
	if (m.pase && m.pase_tipo === 'mes' && m.cancel_at_period_end)
		return {
			...base,
			nombre: m.regalo ? 'regalo' : 'mes',
			etiqueta: 'activo',
			fecha: 'termina',
			principal: 'suscribirse',
			nota: 'suscribirse',
		}

	const portal = !conPaypal && m.portal
	if (enMora)
		return {
			...base,
			conPrecio: true,
			principal: conPaypal ? 'paypal' : portal ? 'tarjeta' : null,
			nota: conPaypal ? 'moraPaypal' : 'mora',
			acciones: conPaypal
				? m.cancel_at_period_end
					? []
					: ['cancelar']
				: portal
					? ['recibos', 'cancelar']
					: [],
		}
	if (m.cancel_at_period_end)
		return {
			...base,
			etiqueta: 'cancelado',
			fecha: 'termina',
			principal: portal ? 'reactivar' : null,
			nota: conPaypal ? 'canceladoPaypal' : 'cancelado',
			acciones: portal ? ['recibos'] : [],
		}

	const puedeMejorar =
		portal &&
		m.plan === 'Mensual' &&
		!!m.comparativa?.cursos_solo_anual?.length
	return {
		...base,
		fecha: 'renueva',
		conPrecio: true,
		acciones: conPaypal
			? ['paypal', 'cancelar']
			: portal
				? [
						...(puedeMejorar ? ['mejorar'] : []),
						'tarjeta',
						'recibos',
						'cancelar',
					]
				: [],
	}
}
