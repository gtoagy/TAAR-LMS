import { describe, expect, it } from 'vitest'
import { bioAHtml, enlaceDeInstagram, htmlABio } from '@/utils/perfil'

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

describe('el enlace de Instagram', () => {
	it.each([
		'@ana.pinta',
		'ana.pinta',
		'https://www.instagram.com/ana.pinta/?hl=es',
	])('entiende %s', (valor) =>
		expect(enlaceDeInstagram(valor)).toBe(
			'https://www.instagram.com/ana.pinta',
		),
	)
	it.each(['', 'javascript:alert(1)', 'ana pinta'])(
		'sin enlace con «%s»',
		(valor) => expect(enlaceDeInstagram(valor)).toBe(''),
	)
})
