import { Pencil } from 'lucide-vue-next'
import { createApp, h } from 'vue'
import AssessmentPlugin from '@/components/AssessmentPlugin.vue'
import translationPlugin from '../translation'
import { usersStore } from '@/stores/user'
import { call } from 'frappe-ui'
import router from '@/router'
import { getLmsRoute } from '@/utils/basePath'

export class Assignment {
	constructor({ data, api, readOnly }) {
		this.data = data
		this.readOnly = readOnly
	}

	static get toolbox() {
		const app = createApp({
			render: () =>
				h(Pencil, { size: 18, strokeWidth: 1.5, color: 'black' }),
		})

		const div = document.createElement('div')
		app.mount(div)

		return {
			title: __('Assignment'),
			icon: div.innerHTML,
		}
	}

	static get isReadOnlySupported() {
		return true
	}

	render() {
		this.wrapper = document.createElement('div')
		if (Object.keys(this.data).length) {
			this.renderAssignment(this.data.assignment)
		} else {
			this.renderAssignmentModal()
		}
		return this.wrapper
	}

	renderAssignment(assignment) {
		if (this.readOnly) {
			const { userResource } = usersStore()
			call('frappe.client.get_value', {
				doctype: 'LMS Assignment Submission',
				filters: {
					assignment: assignment,
					member: userResource.data?.name,
				},
				fieldname: ['name'],
			}).then((data) => {
				let submission = data.name || 'new'
				const submissionPath = getLmsRoute(
					`assignment-submission/${assignment}/${submission}?fromLesson=1`
				)
				this.wrapper.innerHTML = `<iframe src="${submissionPath}" class="w-full" style="height: 500px"></iframe>`
				// La tarjeta de foto avisa cuánto mide (Assignment.vue) y el recuadro se
				// ajusta; las tareas de texto o enlace no avisan y se quedan en 500 px.
				const iframe = this.wrapper.querySelector('iframe')
				const ajustar = (e) => {
					if (!iframe.isConnected) {
						window.removeEventListener('message', ajustar)
						return
					}
					if (e.source !== iframe.contentWindow) return
					if (e.origin !== window.location.origin) return
					const alto = e.data?.taarAltoTarea
					if (!(alto > 0)) return
					iframe.style.height = `${Math.ceil(alto)}px`
					// La sombra del papel cabe en el margen, y el papel queda a ras del texto.
					iframe.style.maxWidth = 'none'
					iframe.style.width = 'calc(100% + 2rem)'
					iframe.style.marginInline = '-1rem'
				}
				window.addEventListener('message', ajustar)
			})
			return
		}
		call('frappe.client.get_value', {
			doctype: 'LMS Assignment',
			filters: {
				name: assignment,
			},
			fieldname: ['title'],
		}).then((data) => {
			this.wrapper.innerHTML = `<div class='border rounded-md p-4 text-center bg-surface-sidebar mb-4'>
				<span class="font-medium">
					Assignment: ${data.title}
				</span>
			</div>`
			return
		})
	}

	renderAssignmentModal() {
		if (this.readOnly) {
			return
		}
		const app = createApp(AssessmentPlugin, {
			type: 'assignment',
			onAddition: (assignment) => {
				this.data.assignment = assignment
				this.renderAssignment(assignment)
			},
		})
		app.use(translationPlugin)
		app.use(router)
		app.mount(this.wrapper)
	}

	save() {
		if (Object.keys(this.data).length === 0) return {}
		return {
			assignment: this.data.assignment,
		}
	}
}
