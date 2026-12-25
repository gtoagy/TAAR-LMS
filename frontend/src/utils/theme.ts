import { ref } from 'vue'

const theme = ref<'light' | 'dark'>(localStorage.getItem('theme') as 'light' | 'dark' || 'light')

const FONDO = { light: '#f7f5eb', dark: '#07181f' }

const toggleTheme = () => {
	const newTheme: 'light' | 'dark' = theme.value === 'dark' ? 'light' : 'dark'
	applyTheme(newTheme)
}

const applyTheme = (value: 'light' | 'dark') => {
	document.documentElement.setAttribute('data-theme', value)
	localStorage.setItem('theme', value)
	theme.value = value
	// La barra del teléfono, del color de la página y no del tema del sistema.
	document
		.querySelectorAll('meta[name="theme-color"]')
		.forEach((m) => m.setAttribute('content', FONDO[value]))
}

export { applyTheme, toggleTheme, theme }