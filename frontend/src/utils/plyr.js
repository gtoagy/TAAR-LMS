import Plyr from 'plyr'
import 'plyr/dist/plyr.css'
import { useSettings } from '@/stores/settings'
import { SALTO_SEGUNDOS } from '@/utils/dobleToque'
import { direccionDeVimeo } from '@/utils/retomar'

export const VELOCIDADES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]

let claves = 0

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * @param {{ mandos?: boolean, desde?: (fuente: string) => number }} opciones
 *   `mandos`: sin la barra de Plyr, porque los controles los pone MandosVideo.vue.
 *   `desde`: en qué segundo abre cada video.
 */
export const enablePlyr = async ({ mandos = false, desde } = {}) => {
	await wait(500)

	const players = []
	const videoElements = document.getElementsByClassName('video-player')

	if (videoElements.length === 0) return players

	Array.from(videoElements).forEach((video) => {
		setupPlyrForVideo(video, players, mandos, desde)
	})

	return players
}

const setupPlyrForVideo = (video, players, mandos, desde) => {
	// Guard against double-initialisation. enablePlyr() runs on several triggers
	// (editor onChange, lesson render) and can race, so the same .video-player
	// element may be processed more than once — a second Plyr stacks a duplicate
	// player and you see two sets of controls. Reuse the existing instance.
	if (video.plyrInstance) {
		players.push(video.plyrInstance)
		return
	}

	const src = video.getAttribute('src')

	if (src) {
		const videoID = extractYouTubeId(src)
		video.setAttribute('data-plyr-embed-id', videoID)
	}

	const segundo = (mandos && src && desde?.(src)) || 0

	let controls = [
		'play-large',
		'play',
		'progress',
		'current-time',
		'mute',
		'volume',
		'settings',
		'fullscreen',
	]

	const player = new Plyr(video, {
		youtube: { noCookie: true },
		controls: mandos ? [] : controls,
		...(mandos && { keyboard: { focused: false, global: false } }),
		// Vimeo abre ya puesto en ese segundo y en pausa. Moverlo después, sin que
		// nadie lo haya tocado, se queda esperando al primer toque.
		...(segundo && {
			urls: {
				vimeo: {
					iframe: `https://player.vimeo.com/video/{0}?{1}#t=${segundo}s`,
				},
			},
		}),
		seekTime: SALTO_SEGUNDOS,
		// En el iPhone no existe la pantalla completa del sistema para
		// cualquier elemento, solo para un vídeo. Sin `iosNative`, Plyr cae en
		// su modo de repuesto, que es puro CSS y deja a la vista las barras del
		// navegador: el vídeo se queda a medias.
		fullscreen: { enabled: true, fallback: true, iosNative: true },
		// Plyr trae sus etiquetas en inglés y no pasa por el catálogo del LMS:
		// sin esto, una escuela en español muestra Play, Mute y Settings.
		i18n: {
			play: __('Play'),
			pause: __('Pause'),
			seek: __('Seek'),
			seekLabel: '{currentTime} / {duration}',
			played: __('Played'),
			buffered: __('Buffered'),
			currentTime: __('Current time'),
			duration: __('Duration'),
			volume: __('Volume'),
			mute: __('Mute'),
			unmute: __('Unmute'),
			enterFullscreen: __('Enter fullscreen'),
			exitFullscreen: __('Exit fullscreen'),
			settings: __('Settings'),
			menuBack: __('Go back to previous menu'),
			speed: __('Speed'),
			normal: __('Normal'),
			quality: __('Quality'),
		},
		settings: ['speed'],
		speed: { selected: 1, options: VELOCIDADES },
		listeners: {
			seek: function customSeekBehavior(e) {
				const current_time = player.currentTime
				const newTime = getTargetTime(player, e)
				if (!dejaAdelantar() && parseFloat(newTime) > current_time) {
					e.preventDefault()
					player.currentTime = current_time
					return false
				}
			},
		},
	})

	// `clave` y no `player.id`: ese Plyr lo pone tarde, y cambiar de clave a medio
	// video volvía a montar los controles como si nadie le hubiera dado play.
	player.taar = {
		mandos,
		desde: segundo,
		clave: ++claves,
		fuente: direccionDeVimeo(src),
	}
	video.plyrInstance = player
	players.push(player)
}

export const dejaAdelantar = () =>
	!useSettings().settings.data?.prevent_skipping_videos

const getTargetTime = (plyr, input) => {
	if (
		typeof input === 'object' &&
		(input.type === 'input' || input.type === 'change')
	) {
		return (input.target.value / input.target.max) * plyr.duration
	} else {
		return Number(input)
	}
}

const extractYouTubeId = (url) => {
	try {
		const parsedUrl = new URL(url)
		return (
			parsedUrl.searchParams.get('v') ||
			parsedUrl.pathname.split('/').pop()
		)
	} catch {
		return url.split('/').pop()
	}
}
