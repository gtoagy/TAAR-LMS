import { nextTick, onBeforeUnmount, watch } from 'vue'

let abiertas = 0

/**
 * Lo que hace toda hoja al abrirse: detiene la página de atrás y lleva el foco a su
 * botón de cerrar; al cerrarse lo regresa a donde estaba.
 */
export function usarHoja(abierta, botonCerrar) {
	// Con una hoja sobre otra, cerrar la de arriba no suelta la página.
	let contada = false
	const contar = (si) => {
		if (si === contada) return
		contada = si
		abiertas += si ? 1 : -1
		document.body.style.overflow = abiertas ? 'hidden' : ''
	}
	let desde = null
	watch(abierta, async (si) => {
		contar(si)
		if (si) {
			desde = document.activeElement
			await nextTick()
			botonCerrar.value?.focus()
		} else desde?.focus?.()
	})
	onBeforeUnmount(() => contar(false))
}
