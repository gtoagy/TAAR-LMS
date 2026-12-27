/**
 * La foto real de cada material, la que sale al tocarlo. Una por cosa y sirve para
 * todos los cursos. Manda la primera que coincida: lo más concreto va arriba.
 *
 *   [/ecopoxy/, '/files/material-ecopoxy.webp'],
 *
 * El nombre llega en minúsculas y sin acentos. Las pinturas se buscan como «pinturas».
 */
export const FOTOS = []

export const fotoDe = (nombre) =>
	FOTOS.find(([palabra]) => palabra.test(nombre))?.[1] || ''
