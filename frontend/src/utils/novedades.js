import { createResource } from 'frappe-ui'
import { delServidor, mesDe } from '@/utils/estudio'

/** Lo nuevo de la escuela (taar_lms/novedades.py). Sin `auto` ni `cache`: ver utils/estudio.js. */
export const novedades = createResource({ url: 'taar_lms.novedades.lista' })

const DIA = 24 * 60 * 60 * 1000

/** «Hoy», «Ayer», «Hace 3 días» o «28 de diciembre», contado en días de calendario. */
export function cuando(fecha, ahora = new Date()) {
	const d = delServidor(fecha).toDate()
	const dia = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate())
	const dias = Math.round((dia(ahora) - dia(d)) / DIA)
	if (dias <= 0) return __('Today')
	if (dias === 1) return __('Yesterday')
	if (dias < 7) return __('{0} days ago').format(dias)
	return d.toLocaleDateString(window.lang || 'es', {
		day: 'numeric',
		month: 'long',
	})
}

/**
 * Los renglones que van debajo de la publicación principal: los proyectos y cursos
 * recientes. El proyecto del mes no se anuncia a quien ya lo está pintando arriba.
 */
export const renglonesDeCursos = (cursos, conProyecto) =>
	(cursos || [])
		.filter((c) => !(c.del_mes && conProyecto))
		.map((c) => ({
			...c,
			ruta: c.del_mes
				? { name: 'Proyecto' }
				: { name: 'CourseDetail', params: { courseName: c.curso } },
			antetitulo: c.proximamente
				? __('Coming soon')
				: c.del_mes
					? __('Project of {0}').format(mesDe(c.fecha).toLowerCase())
					: __('New course'),
		}))
