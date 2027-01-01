/**
 * Los dibujos de la lista de materiales. Son nuestros y no traen nada de fuera, así
 * que se ponen como HTML. Van sobre una ficha blanca, también en modo oscuro.
 */
// El color del trazo va en `style`: el editor pinta los `path` de sus iconos del color
// del texto, y esa regla le gana al atributo.
const svg = (dentro, caja = '0 0 64 64') =>
	`<svg viewBox="${caja}" aria-hidden="true">${dentro.replace(/ stroke="([^"]+)"/g, ' style="stroke:$1"')}</svg>`

const pincel = (punta, mango = '#605fd8') =>
	svg(
		`<g transform="rotate(42 32 32)">${punta}<rect x="28" y="22" width="8" height="10" rx="1" fill="#c3c8cc"/><path d="M28 25h8M28 28h8" stroke="#99a0a5"/><path d="M28 32h8c1.5 5 .5 9-1 15l-1.5 14c-.3 2-2.7 2-3 0L29 47c-1.5-6-2.5-10-1-15z" fill="${mango}"/></g>`,
	)

const bote = (tapa, cuerpo, etiqueta, raya = '#07181f') =>
	svg(
		`<rect x="26" y="5" width="12" height="9" rx="2" fill="${tapa}"/><path d="M24 14h16c5 3 6 6 6 11v28a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V25c0-5 1-8 6-11z" fill="${cuerpo}" stroke="#c4bfad"/><path d="M18 29h28v17H18z" fill="${etiqueta}"/><path d="M24 35h16M24 40h10" stroke="${raya}" stroke-width="2"/>`,
	)

const vaso = (x, y, ancho, alto, dentro) =>
	`<path d="M${x} ${y}h${ancho}l-2 ${alto}H${x + 2}z" fill="#eef4f7" stroke="#a9c6d4" stroke-width="1.5"/><path d="M${x + 1} ${y + alto * 0.45}h${ancho - 2}l-1 ${alto * 0.55 - 1}H${x + 2}z" fill="${dentro}"/>`

const rollo = (cara, canto, tira) =>
	svg(
		`<path d="M30 52h26v6H30z" fill="${tira}"/><circle cx="30" cy="32" r="24" fill="${cara}" stroke="${canto}" stroke-width="1.5"/><circle cx="30" cy="32" r="13" fill="#fff" stroke="${canto}" stroke-width="1.5"/>`,
	)

const cotonete = (giro) =>
	`<g transform="rotate(${giro} 32 32)"><path d="M29.5 12h5v40h-5z" fill="#605fd8"/><rect x="26" y="2" width="12" height="18" rx="6" fill="#fff" stroke="#a9a899" stroke-width="2"/><rect x="26" y="44" width="12" height="18" rx="6" fill="#fff" stroke="#a9a899" stroke-width="2"/></g>`

const hoja =
	'<path d="M14 8h28l8 8v40H14z" fill="#fff" stroke="#c4bfad" stroke-width="1.5"/><path d="M42 8v8h8" fill="#ebe7d8" stroke="#c4bfad" stroke-width="1.5"/>'

export const DIBUJOS = {
	redondo: pincel(
		'<path d="M28 22c-1-6 1-11 4-18 3 7 5 12 4 18z" fill="#8a5a34"/><path d="M30.3 10 32 4l1.7 6z" fill="#5d3a1e"/>',
	),
	delineador: pincel(
		'<path d="M30 22c-.5-7 1-13 2-20 1 7 2.5 13 2 20z" fill="#5d3a1e"/>',
	),
	plano: pincel(
		'<path d="M25 22V7l14-1v16z" fill="#b98350"/><path d="M29 21V8M32 21V8M35 21V8" stroke="#95653a"/>',
		'#07181f',
	),
	angular: pincel(
		'<path d="M26 22V12l12-7v17z" fill="#b98350"/><path d="M30 21V12M34 21V9" stroke="#95653a"/>',
		'#07181f',
	),
	abanico: pincel(
		'<path d="M29 22 16 8q16-9 32 0L35 22z" fill="#b98350"/><path d="M31 21 24 7M32 21V5M33 21l7-14" stroke="#95653a"/>',
	),
	maquillaje: pincel(
		'<path d="M26 22c-7-8-3-19 6-19s13 11 6 19z" fill="#f0b9a4"/><path d="M29 20c-3-5-2-10 0-13M35 20c3-5 2-10 0-13" stroke="#dd9b84" fill="none"/>',
		'#07181f',
	),
	despeinado: pincel(
		'<path d="M28 22 21 7M29 22 26 4M31 22l-1-17M33 22l3-18M35 22l6-16M36 22l9-12M28 22l-10-9" stroke="#8a5a34" stroke-width="2" stroke-linecap="round"/>',
		'#c4bfad',
	),
	brocha: svg(
		'<path d="M17 37h30v18H17z" fill="#b98350"/><path d="M22 38v16M27 38v17M32 38v16M37 38v17M42 38v16" stroke="#95653a"/><path d="M15 27h34v10H15z" fill="#c3c8cc"/><path d="M28 27c0-6-3-9-2-15 1-8 11-8 12 0 1 6-2 9-2 15z" fill="#605fd8"/><circle cx="32" cy="12" r="1.8" fill="#fff"/>',
	),
	frasco: svg(
		'<rect x="17" y="8" width="30" height="11" rx="2.5" fill="#2a353a"/><path d="M15 19h34v31a6 6 0 0 1-6 6H21a6 6 0 0 1-6-6z" fill="#605fd8"/><path d="M15 29h34v15H15z" fill="#fff"/><path d="M22 34h20M22 39h12" stroke="#a9a899" stroke-width="2"/>',
	),
	godete: svg(
		`<rect x="6" y="12" width="52" height="40" rx="8" fill="#eef0f1" stroke="#c3c8cc" stroke-width="1.5"/>${[
			[18, 24, '#d9342b'],
			[32, 24, '#f9cf2f'],
			[46, 24, '#1f4fb5'],
			[18, 40, '#fff'],
			[32, 40, '#605fd8'],
			[46, 40, '#fff'],
		]
			.map(
				([x, y, c]) =>
					`<circle cx="${x}" cy="${y}" r="5.8" fill="${c}" stroke="#c3c8cc"/>`,
			)
			.join('')}`,
	),
	lienzo: svg(
		'<path d="M12 9h36l5 4v42H17l-5-4z" fill="#d8c8a8"/><rect x="12" y="9" width="36" height="42" rx="1" fill="#fdfcf7" stroke="#d3cdb9"/><path d="M17 15h26M17 20h18" stroke="#ece8da" stroke-width="2"/>',
	),
	papel: svg(hoja),
	funda: svg(
		'<rect x="18" y="5" width="28" height="54" rx="7" fill="#e3f0f6" stroke="#8fb3c4" stroke-width="2"/><rect x="22" y="9" width="12" height="13" rx="4" fill="#fff" stroke="#8fb3c4" stroke-width="1.5"/><path d="m27 50 13-15M35 51l5-6" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
	),
	esfera: svg(
		'<rect x="27" y="7" width="10" height="8" rx="2" fill="#f9cf2f"/><path d="M29 7c0-5 6-5 6 0" fill="none" stroke="#99a0a5" stroke-width="1.5"/><circle cx="32" cy="36" r="22" fill="#e3f0f6" stroke="#8fb3c4" stroke-width="2"/><path d="M18 34c1-7 5-11 11-13" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
	),
	retardante: bote('#07181f', '#f3f1ea', '#b9b0ff', '#4b4ac0'),
	barniz: bote('#8a5a34', '#f6e3b4', '#fff', '#8a5a34'),
	resina: svg(
		`${[
			[9, '#dff0f8'],
			[35, '#f6e3b4'],
		]
			.map(
				([x, c]) =>
					`<rect x="${x + 5}" y="12" width="10" height="7" rx="1.5" fill="#07181f"/><path d="M${x} 24q1-5 6-5h8q5 0 6 5v28a4 4 0 0 1-4 4H${x + 4}a4 4 0 0 1-4-4z" fill="${c}" stroke="#a9a899"/><path d="M${x} 32h20v12H${x}z" fill="#fff"/>`,
			)
			.join(
				'',
			)}<path d="M16 41.5 19 35l3 6.500M17 39.500h4M42 35h4q2 1.5 0 3h-4h4.500q2 1.7 0 3.500H42z" fill="none" stroke="#07181f" stroke-width="1.5"/>`,
	),
	gesso: svg(
		'<rect x="14" y="10" width="36" height="9" rx="2" fill="#07181f"/><path d="M16 19h32v32a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5z" fill="#fff" stroke="#c4bfad"/><path d="M16 28h32v16H16z" fill="#fffa75"/><path d="M23 34h18M23 39h11" stroke="#07181f" stroke-width="2"/>',
	),
	pegamento: svg(
		'<path d="M29 4h6l2 12H27z" fill="#d9342b"/><path d="M24 16h16c5 3 6 6 6 11v26a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V27c0-5 1-8 6-11z" fill="#fff" stroke="#c4bfad"/><path d="M18 31h28v15H18z" fill="#1f4fb5"/><path d="M24 38h16" stroke="#fff" stroke-width="2.5"/>',
	),
	polvo: svg(
		'<path d="M14 18h36l3 34a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5z" fill="#f3f1ea" stroke="#c4bfad" stroke-width="1.5"/><path d="M14 18q18-9 36 0-18 9-36 0z" fill="#fff" stroke="#c4bfad" stroke-width="1.5"/><g fill="#c4bfad"><circle cx="24" cy="36" r="1.5"/><circle cx="34" cy="33" r="1.5"/><circle cx="41" cy="41" r="1.5"/><circle cx="29" cy="46" r="1.5"/><circle cx="20" cy="47" r="1.5"/></g>',
	),
	agua: svg(
		'<path d="M10 18h26l-3 36H13z" fill="#dff0f8" stroke="#a9c6d4" stroke-width="1.5"/><path d="M11.5 30h23l-2 23h-19z" fill="#8cc6e4"/><rect x="38" y="30" width="18" height="24" rx="3" fill="#fff" stroke="#c3c8cc"/><path d="M42 36h10M42 41h10M42 46h6" stroke="#dcd8c8" stroke-width="2"/>',
	),
	recipiente: svg(vaso(17, 14, 30, 40, '#8cc6e4')),
	trapo: svg(
		'<path d="M10 20q11-7 22 0t22 0v28q-11 7-22 0t-22 0z" fill="#fff" stroke="#c4bfad" stroke-width="1.5"/><path d="M10 42q11-7 22 0t22 0" fill="none" stroke="#605fd8" stroke-width="2.5"/>',
	),
	lapiz: svg(
		'<g transform="rotate(42 32 32)"><path d="M27 18h10v36H27z" fill="#f9cf2f"/><path d="M32 18h5v36h-5z" fill="#f7b81e"/><path d="M27 18 32 5l5 13z" fill="#f0d9b5"/><path d="m30.3 9.5 1.7-4.5 1.7 4.500z" fill="#07181f"/><path d="M27 50h10v4H27z" fill="#c3c8cc"/><path d="M27 54h10v3a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" fill="#f0a4a0"/></g>',
	),
	goma: svg(
		'<g transform="rotate(-18 32 32)"><rect x="10" y="22" width="44" height="20" rx="4" fill="#fff" stroke="#c4bfad" stroke-width="1.5"/><path d="M26 22h24a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H26z" fill="#605fd8"/></g>',
	),
	sacapuntas: svg(
		'<path d="M14 18h36l-5 28H19z" fill="#c3c8cc" stroke="#99a0a5" stroke-width="1.5"/><path d="m20 24 24-1-20 17z" fill="#eef0f1" stroke="#99a0a5"/><circle cx="31" cy="30" r="2.5" fill="#5d666a"/>',
	),
	plumon: svg(
		'<g transform="rotate(42 32 32)"><path d="M26 20h12v32a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z" fill="#2a353a"/><path d="M28 20l1-7h6l1 7z" fill="#5d666a"/><path d="M30.5 13 31 6h2l.5 7z" fill="#07181f"/><path d="M26 30h12v9H26z" fill="#fff"/></g>',
	),
	tableta: svg(
		'<rect x="12" y="6" width="40" height="52" rx="5" fill="#2a353a"/><rect x="16" y="11" width="32" height="42" rx="1.5" fill="#e7e0fa"/><path d="M22 40c4-14 9 6 13-6 2-6 4-8 7-9" fill="none" stroke="#605fd8" stroke-width="2.5" stroke-linecap="round"/>',
	),
	cinta: rollo('#f4dfa8', '#d8b765', '#e9cf8e'),
	cintaAzul: rollo('#4f8fdc', '#2563c9', '#2563c9'),
	masking: svg(
		'<rect x="23" y="6" width="18" height="12" rx="2.5" fill="#605fd8"/><path d="M20 18h24c4 2 6 5 6 10v25a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5V28c0-5 2-8 6-10z" fill="#fbeeb5" stroke="#d8b765" stroke-width="1.5"/><path d="M14 30h36v19H14z" fill="#fff"/><path d="M32 31.500c4 5 5.500 7 5.500 9.500a5.500 5.500 0 0 1-11 0c0-2.500 1.500-4.500 5.500-9.500z" fill="#8cc6e4"/>',
	),
	vasito: svg(
		'<path d="M15 12h34l-5 43a3 3 0 0 1-3 3H23a3 3 0 0 1-3-3z" fill="#eef4f7" stroke="#8fb3c4" stroke-width="2"/><ellipse cx="32" cy="12" rx="17" ry="5" fill="#fff" stroke="#8fb3c4" stroke-width="2"/><path d="m24 25 2.500 23" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
	),
	cotonetes: svg(cotonete(-38) + cotonete(38)),
	secadora: svg(
		'<path d="M34 34h13l3 21a4 4 0 0 1-4 4h-5a4 4 0 0 1-4-3.500z" fill="#4b4ac0"/><path d="M24 11h21a13 13 0 0 1 0 26H24z" fill="#605fd8"/><path d="m15 15 9-4v26l-9-4z" fill="#2a353a"/><circle cx="45" cy="24" r="6" fill="#b9b0ff"/><path d="M10 15c-4 3 2 6-2 9s2 6-2 9" fill="none" stroke="#f7941e" stroke-width="2.5" stroke-linecap="round"/>',
	),
	tubo: svg(
		'<g transform="rotate(38 32 32)"><path d="M21 3h22v6H21z" fill="#99a0a5"/><path d="M21 9h22l-3 36H24z" fill="#dfe4e7" stroke="#99a0a5" stroke-width="1.5"/><path d="M21.700 17h20.600l-1.600 19H23.300z" fill="#605fd8"/><circle cx="32" cy="26.500" r="5.500" fill="#fff"/><path d="M28 45h8v4h-8z" fill="#99a0a5"/><rect x="26" y="49" width="12" height="11" rx="2" fill="#2a353a"/></g>',
	),
	estilografo: svg(
		'<g transform="rotate(42 32 32)"><path d="M31.300 3h1.400v8h-1.400z" fill="#07181f"/><path d="M30 9h4l2 9h-8z" fill="#c3c8cc"/><path d="M27 18h10v37a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4z" fill="#2a353a"/><path d="M27 23h10v4H27z" fill="#605fd8"/><path d="M34 36h1.500v17H34z" fill="#99a0a5"/></g>',
	),
	carbon: svg(
		'<path d="M20 6h30v40H20z" fill="#fff" stroke="#c4bfad" stroke-width="1.5"/><path d="M12 16h30v42H12z" fill="#2c3d55"/><path d="M42 58V46L30 58z" fill="#fff" stroke="#c4bfad"/>',
	),
	foto: svg(
		'<rect x="9" y="11" width="46" height="42" rx="3" fill="#fff" stroke="#c4bfad" stroke-width="1.5"/><path d="M13 15h38v28H13z" fill="#cfe6f1"/><path d="m13 43 12-15 9 10 6-6 11 11z" fill="#6aa37c"/><circle cx="42" cy="22" r="4" fill="#f9cf2f"/>',
	),
	tupper: svg(
		'<path d="M11 28h42l-4 24a4 4 0 0 1-4 3H19a4 4 0 0 1-4-3z" fill="#e3f0f6" stroke="#a9c6d4" stroke-width="1.5"/><path d="M14 42h36l-1.5 10a4 4 0 0 1-3.5 3H19a4 4 0 0 1-3.5-3z" fill="#f28bb0"/><rect x="8" y="20" width="48" height="9" rx="3" fill="#605fd8"/>',
	),
	espatula: svg(
		'<g transform="rotate(42 32 32)"><path d="M32 2c6 8 6 16 3 24h-6c-3-8-3-16 3-24z" fill="#dfe4e7" stroke="#99a0a5"/><path d="M30.5 26h3v9h-3z" fill="#99a0a5"/><rect x="28" y="35" width="8" height="26" rx="4" fill="#8a5a34"/></g>',
	),
	liston: svg(
		'<path d="m28 34-10 22 8-3 5 6 3-22M36 34l10 22-8-3-5 6-3-22" fill="#b3261e"/><path d="M31 30C22 14 8 16 9 28s16 12 22 6zM33 30c9-16 23-14 22-2s-16 12-22 6z" fill="#d9342b"/><rect x="27" y="25" width="10" height="12" rx="3" fill="#b3261e"/>',
	),
	hilo: svg(
		'<path d="M16 9h32v7H16zM16 48h32v7H16z" fill="#d8ae76"/><path d="M20 16h24v32H20z" fill="#f3f1ea" stroke="#c4bfad"/><path d="m20 22 24-4M20 28l24-4M20 34l24-4M20 40l24-4M20 46l24-4" stroke="#c4bfad" stroke-width="1.5"/><path d="M44 42c10 2 8 10 13 12" fill="none" stroke="#a9a899" stroke-width="1.5"/>',
	),
	vasitos: svg(
		`${vaso(8, 26, 20, 28, '#dff0f8')}${vaso(32, 26, 20, 28, '#f6e3b4')}<path d="m43 46 8-38 4 1-8 38z" fill="#d8ae76"/>`,
	),
	guantes: svg(
		'<path d="M20 58V38l-8-9c-3-4 2-8 5-5l5 5V13c0-4 6-4 6 0v-3c0-4 6-4 6 0v4c0-4 6-4 6 0v5c0-3 6-3 6 0v20c0 6-3 9-3 13v6z" fill="#b9b0ff" stroke="#605fd8" stroke-width="1.5" stroke-linejoin="round"/><path d="M28 14v13M34 14v13M40 19v9" stroke="#605fd8" stroke-width="1.5"/>',
	),
	encendedor: svg(
		'<path d="M32 3c5 6 7 9 7 13a7 7 0 0 1-14 0c0-4 4-6 7-13z" fill="#f7941e"/><path d="M32 11c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 2-3 3-6z" fill="#fff3a6"/><path d="M24 26h16v6H24z" fill="#99a0a5"/><rect x="21" y="32" width="22" height="28" rx="4" fill="#d9342b"/><path d="M26 37v18" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round"/>',
	),
	tapa: svg(
		'<path d="M10 44c0-32 44-32 44 0z" fill="#e3f0f6" stroke="#8fb3c4" stroke-width="2"/><path d="M6 44h52v6H6z" fill="#c3c8cc"/><circle cx="32" cy="16" r="4" fill="#605fd8"/><path d="M18 38c1-7 4-11 9-13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
	),
	lija: svg(
		'<path d="M12 10h40v44H12z" fill="#b98350"/><g fill="#8a5a34"><circle cx="20" cy="19" r="1.3"/><circle cx="29" cy="16" r="1.3"/><circle cx="38" cy="21" r="1.3"/><circle cx="46" cy="17" r="1.3"/><circle cx="24" cy="28" r="1.3"/><circle cx="34" cy="30" r="1.3"/><circle cx="44" cy="28" r="1.3"/><circle cx="19" cy="37" r="1.3"/><circle cx="29" cy="40" r="1.3"/></g><path d="M52 34v20H32z" fill="#f0d9b5"/>',
	),
	esponja: svg(
		'<rect x="8" y="20" width="48" height="26" rx="6" fill="#f9cf2f"/><path d="M8 38h48v5a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="#6aa37c"/><g fill="#e0b01c"><circle cx="18" cy="27" r="2"/><circle cx="28" cy="32" r="2.5"/><circle cx="39" cy="26" r="2"/><circle cx="48" cy="32" r="2"/></g>',
	),
}

/** Una mancha de pintura del color que se pida. */
export const manchaDe = (color) =>
	svg(
		`<path d="M24 4c10-1 19 6 19 18 1 12-8 21-20 20C11 43 4 34 5 23 5 12 13 5 24 4z" fill="${color}" stroke="var(--taar-trazo)"/>`,
		'0 0 48 48',
	)
