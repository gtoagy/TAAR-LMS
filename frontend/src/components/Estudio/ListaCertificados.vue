<template>
	<div>
		<slot v-if="certificados.data?.length" name="titulo" />
		<ul v-if="certificados.data?.length" class="grid gap-3.5 sm:grid-cols-2">
			<li v-for="c in certificados.data" :key="c.name">
				<a
					:href="pdfDe(c)"
					target="_blank"
					rel="noopener"
					class="taar-foco taar-tarjeta flex h-full items-center gap-3.5 p-4 text-ink-gray-9"
				>
					<span
						class="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--taar-suave)] text-[var(--taar-acento)]"
					>
						<Award class="size-6" :stroke-width="1.7" aria-hidden="true" />
					</span>
					<span class="min-w-0 flex-1">
						<strong class="block text-[1rem] font-bold leading-tight">{{
							c.course_title || c.batch_title
						}}</strong>
						<span class="mt-1 block text-[0.875rem] text-ink-gray-6">
							{{ dayjs(c.issue_date).format('D MMM YYYY') }}
						</span>
					</span>
					<Download
						class="size-5 shrink-0 text-ink-gray-6"
						:stroke-width="1.7"
						aria-hidden="true"
					/>
					<span class="sr-only">{{ __('Download') }}</span>
				</a>
			</li>
		</ul>
		<slot v-else-if="certificados.list.fetched" name="vacio" />
	</div>
</template>

<script setup>
import { inject } from 'vue'
import { createListResource } from 'frappe-ui'
import { Award, Download } from 'lucide-vue-next'

const dayjs = inject('$dayjs')
const props = defineProps({ persona: { type: String, required: true } })

const certificados = createListResource({
	doctype: 'LMS Certificate',
	filters: { member: props.persona },
	fields: ['name', 'course_title', 'batch_title', 'issue_date', 'template'],
	orderBy: 'issue_date desc',
	auto: true,
})

const pdfDe = (c) =>
	`/api/method/frappe.utils.print_format.download_pdf?doctype=LMS+Certificate&name=${encodeURIComponent(c.name)}&format=${encodeURIComponent(c.template)}`
</script>
