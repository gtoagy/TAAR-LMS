import { Pencil } from 'lucide-vue-next'
import { createApp, h } from 'vue'
import AssignmentBlock from '@/components/AssignmentBlock.vue'
import AssessmentPlugin from '@/components/AssessmentPlugin.vue'
import translationPlugin from '../translation'
import { usersStore } from '@/stores/user'
import { call } from 'frappe-ui'
import router from '@/router'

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
			}).then((data) => this.montar(assignment, data.name))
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

	// En la lección misma y no en un iframe: aquel traía su propio scroll y toda la
	// app adentro, con la invitación a instalarla. Como el cuestionario (quiz.js),
	// es una app aparte porque los bloques del editor viven fuera del árbol de Vue.
	montar(assignment, entrega = 'new') {
		if (this.quitada) return
		const { userResource } = usersStore()
		this.app = createApp(AssignmentBlock, { assignment, entrega })
		this.app.use(translationPlugin)
		this.app.use(router)
		this.app.provide('$user', userResource)
		// Un error aquí no deja la lección en blanco.
		this.app.config.errorHandler = (err) => {
			console.error('[lms] in-lesson assignment failed', err)
		}
		this.app.mount(this.wrapper)
	}

	destroy() {
		this.quitada = true
		this.app?.unmount()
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
