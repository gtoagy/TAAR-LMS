import { computed, inject, onMounted, onUnmounted } from 'vue'
import { createResource } from 'frappe-ui'
import { sessionStore } from '@/stores/session'

/**
 * Cuántos avisos tiene sin leer.
 *
 * El mismo recurso y la misma clave de caché que el panel lateral del
 * ordenador: al marcar uno como leído, stores/notifications.js lo recarga y
 * todos los contadores se enteran sin pedir nada más.
 */
export function useAvisosSinLeer() {
	const { user } = sessionStore()
	const socket = inject('$socket')

	const sinLeer = createResource({
		cache: 'Unread Notifications Count',
		url: 'frappe.client.get_count',
		makeParams() {
			return {
				doctype: 'Notification Log',
				filters: { for_user: user, read: 0 },
			}
		},
		auto: !!user,
	})
	const noLeidas = computed(() => (user ? sinLeer.data || 0 : 0))
	const contador = computed(() =>
		noLeidas.value > 9 ? '9+' : noLeidas.value,
	)

	const alLlegarAviso = () => sinLeer.reload()
	onMounted(() => socket?.on('publish_lms_notifications', alLlegarAviso))
	// Con el handler: `off` sin él quitaría también el de los demás.
	onUnmounted(() => socket?.off('publish_lms_notifications', alLlegarAviso))

	return { noLeidas, contador }
}
