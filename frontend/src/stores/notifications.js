import {
	createListResource,
	createResource,
	getCachedResource,
} from 'frappe-ui'

// One list of ALL notifications (read + unread), like CRM. Unread state is
// shown per-row with a dot. La pide pages/Estudio/Avisos.vue al abrirse.
export const notifications = createListResource({
	doctype: 'Notification Log',
	url: 'lms.lms.api.get_notifications',
	filters: {},
	auto: false,
	// Sin `cache`: se guarda en el navegador y no se borra al cerrar sesión.
})

const refreshSidebarCount = () => {
	getCachedResource('Unread Notifications Count')?.reload()
}

export const markAsRead = createResource({
	url: 'frappe.desk.doctype.notification_log.notification_log.mark_as_read',
	makeParams(values) {
		return { docname: values.name }
	},
	onSuccess() {
		notifications.reload()
		refreshSidebarCount()
	},
})

export const markAllAsRead = createResource({
	url: 'frappe.desk.doctype.notification_log.notification_log.mark_all_as_read',
	onSuccess() {
		notifications.reload()
		refreshSidebarCount()
	},
})
