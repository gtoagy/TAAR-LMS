import { createResource } from 'frappe-ui'

/** Si le toca la tarjeta «¿Cómo te va?» (taar_lms/opiniones.py). Se pide al usarse. */
export const miTurno = createResource({ url: 'taar_lms.opiniones.mi_turno' })

/**
 * Las tres respuestas. `valor` es lo que se guarda: son datos de la escuela, por eso
 * van escritos en español.
 */
export const ANIMOS = [
	{
		valor: 'Me cuesta',
		boca: 'M12.5 28q7.500-6 15 0',
		pregunta: () => __('What is hard for you?'),
	},
	{
		valor: 'Más o menos',
		boca: 'M13 26h14',
		pregunta: () => __('What would you change?'),
	},
	{
		valor: 'Muy bien',
		boca: 'M12 23.500q8 9 16 0',
		pregunta: () => __('What do you like the most?'),
	},
]
