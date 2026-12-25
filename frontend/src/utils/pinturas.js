/** Las pinturas de los pasos, en orden. `canto` es la sombra de la mancha. */
const PINTURAS = [
	{ color: '#d3bf9b', canto: '#97896f' },
	{ color: '#f6e7c1', canto: '#b1a68a' },
	{ color: '#86a6b7', canto: '#607783' },
	{ color: '#f4b79a', canto: '#b98468' },
]

export const colorDePintura = (orden) => PINTURAS[orden % PINTURAS.length]
