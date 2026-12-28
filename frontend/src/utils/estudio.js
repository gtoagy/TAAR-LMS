import { createResource } from 'frappe-ui'
import dayjs from '@/utils/dayjs'

/**
 * Los datos de «Proyecto» y «Yo» (taar_lms/estudio.py).
 *
 * Sin `auto`: este archivo se importa antes de que main.js registre el fetcher
 * de Frappe (ver utils/ayuda.js). Cada pantalla los pide al abrirse, y así el
 * avance está al día cuando se vuelve de una lección. Y sin `cache`: se guarda en
 * el navegador y no se borra al cerrar sesión, así que en un aparato compartido
 * la siguiente persona vería lo de la anterior.
 */
export const proyectoDelMes = createResource({
	url: 'taar_lms.estudio.proyecto',
})

export const catalogo = createResource({
	url: 'taar_lms.estudio.cursos',
})

export const misObras = createResource({
	url: 'taar_lms.estudio.mis_obras',
})

export const medallas = createResource({
	url: 'taar_lms.estudio.medallas',
})

export const membresia = createResource({
	url: 'taar_lms.api.get_my_membership',
})

/** La ruta de una lección a partir de su número: «2-3». */
export function rutaDeLeccion(curso, numero) {
	const [chapterNumber, lessonNumber] = numero.split('-')
	return {
		name: 'Lesson',
		params: { courseName: curso, chapterNumber, lessonNumber },
	}
}

/** A la lección que sigue; si no la hay, a la ficha del curso. */
export function rutaParaSeguir(curso) {
	return curso.inscrito && curso.sigue
		? rutaDeLeccion(curso.curso, curso.sigue.numero)
		: { name: 'CourseDetail', params: { courseName: curso.curso } }
}

/** Lo que tiene a medias, lo último que tocó primero. */
export const aMedias = (cursos) =>
	(cursos || [])
		.filter((c) => c.inscrito && c.avance > 0 && c.avance < 100)
		.sort((a, b) => String(b.ultima).localeCompare(String(a.ultima)))

/** «Curso de Mascotas» -> «Mascotas», para nombrar varios seguidos. */
export const sinCurso = (titulo) => titulo.replace(/^curso de\s+/i, '')

/** «Mascotas y Retratos», con la conjunción del idioma. */
export const enumerar = (cosas) =>
	new Intl.ListFormat(window.lang || 'es', { type: 'conjunction' }).format(
		cosas,
	)

export const esDelEquipo = (u) =>
	!!(
		u?.is_moderator ||
		u?.is_instructor ||
		u?.is_evaluator ||
		u?.is_system_manager
	)

/** «$1,490». La moneda se dice una vez, debajo del título de la sección. */
export const sinMoneda = (precio) => (precio || '').replace(/ MXN$/, '')

/**
 * El instante de una fecha del servidor. Frappe las guarda sin zona, en la del
 * sitio (Ajustes del sistema): leídas a secas, en España un aviso de hace un
 * momento diría «hace 7 horas».
 */
export const delServidor = (fecha) => dayjs.tz(fecha, 'America/Mexico_City')

/** Quien entra a los proyectos: con pase o con acceso de por vida. */
export const tieneMembresia = (m) => !!(m?.is_member || m?.vitalicio)

/** «Diciembre». La fecha llega como 2026-12-01, y a secas se leería en UTC. */
export function mesDe(fecha) {
	const [anio, mes] = String(fecha || '').split(/[- ]/)
	if (!mes) return ''
	const nombre = new Date(anio, mes - 1, 1).toLocaleDateString(
		window.lang || 'es',
		{ month: 'long' },
	)
	return nombre.charAt(0).toUpperCase() + nombre.slice(1)
}

/** El renglón de Membresía en «Yo»: qué tiene, en pocas palabras. */
export function resumenDeMembresia(m) {
	if (!m) return ''
	if (m.vitalicio) return __('Lifetime access')
	if (!m.is_member) return __('See the passes')
	if (m.status === 'En mora') return __('Payment pending')
	if (m.cancel_at_period_end && m.period_end)
		return __('Until {0}').format(m.period_end)
	if (m.plan === 'Anual') return __('Annual pass, active')
	if (m.plan === 'Mensual') return __('Monthly pass, active')
	return __('Active')
}
