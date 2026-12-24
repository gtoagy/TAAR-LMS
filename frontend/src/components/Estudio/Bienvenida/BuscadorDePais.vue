<template>
	<!-- El país se escribe y se elige. `modelo` es el nombre del doctype Country;
	     lo escrito es solo lo que se ve mientras busca: si fueran lo mismo,
	     teclear media palabra guardaría media palabra. -->
	<Campo :etiqueta="__('Country')">
		<template #default="{ id }">
			<span class="relative block">
				<input
					:id="id"
					v-model="texto"
					type="text"
					role="combobox"
					autocomplete="off"
					class="taar-campo pe-11"
					:aria-expanded="abierto"
					:aria-controls="`${id}-lista`"
					:aria-activedescendant="abierto ? `${id}-${activo}` : undefined"
					:placeholder="__('Start typing…')"
					@focus="abrir($event)"
					@input="((abierto = true), (activo = 0))"
					@blur="cerrar"
					@keydown.down.prevent="mover(1)"
					@keydown.up.prevent="mover(-1)"
					@keydown.enter.prevent="elegir(vistos[activo])"
				/>
				<ChevronDown
					aria-hidden="true"
					class="pointer-events-none absolute end-4 top-1/2 size-[1.125rem] -translate-y-1/2"
				/>
				<ul
					v-if="abierto && vistos.length"
					:id="`${id}-lista`"
					role="listbox"
					class="absolute inset-x-0 top-[calc(100%+0.375rem)] z-20 max-h-56 overflow-y-auto overscroll-contain rounded-[0.875rem] border border-[var(--taar-linea)] bg-[var(--taar-tarjeta)] p-1 shadow-[0_12px_30px_rgb(0_0_0/0.16)]"
				>
					<!-- mousedown y no click: el blur llega antes que el click y cerraría
					     la lista sin haber elegido nada. -->
					<li
						v-for="(p, i) in vistos"
						:id="`${id}-${i}`"
						:key="p"
						role="option"
						:aria-selected="p === modelo"
						class="flex min-h-11 cursor-pointer items-center rounded-[0.625rem] px-3 hover:bg-[var(--taar-suave)]"
						:class="{
							'bg-[var(--taar-suave)]': i === activo,
							'font-semibold': p === modelo,
						}"
						@mousedown.prevent="elegir(p)"
					>
						{{ __(p) }}
					</li>
				</ul>
			</span>
		</template>
	</Campo>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ChevronDown } from 'lucide-vue-next'
import Campo from '@/components/Estudio/Campo.vue'

const props = defineProps({ paises: { type: Array, default: () => [] } })
const modelo = defineModel({ type: String, default: '' })

const texto = ref('')
const abierto = ref(false)
const activo = ref(0)
watch(modelo, (p) => (texto.value = p ? __(p) : ''), { immediate: true })

const plano = (t) =>
	t
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()

const vistos = computed(() => {
	const busca = plano(texto.value.trim())
	// Sin nada escrito salen los más comunes, que ya vienen primero.
	if (!busca || (modelo.value && busca === plano(__(modelo.value))))
		return props.paises.slice(0, 8)
	return props.paises
		.filter((p) => plano(__(p)).includes(busca) || plano(p).includes(busca))
		.slice(0, 8)
})

const abrir = (e) => {
	abierto.value = true
	activo.value = 0
	e.target.select()
}
const mover = (paso) => {
	abierto.value = true
	const n = vistos.value.length
	if (n) activo.value = (activo.value + paso + n) % n
}
const elegir = (p) => {
	if (!p || !abierto.value) return
	modelo.value = p
	texto.value = __(p)
	abierto.value = false
}
const cerrar = () => {
	abierto.value = false
	// Texto suelto que no es ningún país no se guarda: se vuelve a lo último bueno.
	texto.value = modelo.value ? __(modelo.value) : ''
}
</script>
