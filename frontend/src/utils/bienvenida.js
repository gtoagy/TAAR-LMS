import fundamentos from '@/assets/bienvenida/tema-fundamentos.webp'
import mascotas from '@/assets/bienvenida/tema-mascotas.webp'
import retratos from '@/assets/bienvenida/tema-retratos.webp'
import todo from '@/assets/bienvenida/tema-todo.webp'

/**
 * Cómo se enseña cada tema. Las opciones las manda el servidor, así que se
 * reconocen por una palabra; si llega una nueva, sale con su texto y sin foto.
 */
const TEMAS = [
	{
		palabra: /mascota/i,
		foto: mascotas,
		donde: '50% 50%',
		texto: () => __('Realistic pets'),
		corto: () => __('pets'),
	},
	{
		palabra: /retrato/i,
		foto: retratos,
		donde: '50% 30%',
		texto: () => __('Portraits of people'),
		corto: () => __('portraits'),
	},
	{
		palabra: /fundamento/i,
		foto: fundamentos,
		donde: '50% 50%',
		texto: () => __('Fundamentals: color, light and shadow'),
		corto: () => __('fundamentals'),
	},
	{
		palabra: /un poco de todo/i,
		foto: todo,
		donde: '50% 62%',
		texto: () => __('A bit of everything'),
		corto: () => '',
	},
]

export function temaDe(opcion) {
	const t = TEMAS.find((x) => x.palabra.test(opcion))
	return (
		t && {
			foto: t.foto,
			donde: t.donde,
			texto: t.texto(),
			corto: t.corto(),
		}
	)
}

/** Enero… diciembre, en el idioma de la página. */
export const MESES = Array.from({ length: 12 }, (_, i) =>
	new Date(2024, i, 1).toLocaleDateString(window.lang || 'es', {
		month: 'long',
	}),
)

/** Los días que se pueden elegir. Febrero llega al 29: no se pide el año. */
export const diasDelMes = (mes) => (mes ? new Date(2024, mes, 0).getDate() : 31)

/** «03-14» -> { mes: 3, dia: 14 } */
export function leerCumple(texto) {
	const [mes, dia] = String(texto || '')
		.split('-')
		.map(Number)
	return mes && dia ? { mes, dia } : null
}
