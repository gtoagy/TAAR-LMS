import { describe, expect, it } from 'vitest'
import { bioAHtml, htmlABio } from '@/utils/perfil'

describe('la biografía', () => {
	it('va y vuelve sin perder los párrafos', () => {
		const texto = 'Pinto mascotas\ny esferas\n\nY acuarela'
		expect(htmlABio(bioAHtml(texto))).toBe(texto)
	})
	it('lo que parece código se guarda como texto', () => {
		expect(bioAHtml('<script>x</script>')).toBe(
			'<p>&lt;script&gt;x&lt;/script&gt;</p>',
		)
	})
})
