# Navegación y tipografía: el estándar en TanArtistic

Es el mismo estándar que se armó en Wapido en septiembre de 2026 y ya está
probado en iPhone y Android (`design-system/navegacion-y-tipografia.md` en
`gtoagy/wapido-front`). Aquí está lo que aplica a este fork, con una diferencia
deliberada: **la barra inferior es una píldora flotante**. Lo demás son las mismas
reglas, escritas con los nombres de este código.

Todo lo de móvil depende de `useScreenSize().isMobile` (`utils/composables.js`):
un teléfono aunque esté girado (dedo y lado corto de la pantalla menor a 640 px),
o una ventana de menos de 640 px en el ordenador. Por eso lo que cambia con la
barra superior se decide con `titulo` y no con `sm:`: en un teléfono girado la
ventana mide más de 640 y los prefijos de Tailwind se equivocarían.

---

## 0. «El estudio»: color y letra

Papel crema, tinta y morado. Todo vive en `frontend/src/styles/estudio.css`:

- **Los tokens de frappe-ui se redefinen** (`--surface-*`, `--ink-gray-*`,
  `--outline-gray-*`) en claro y en oscuro. Así las pantallas de upstream toman el
  papel solas y no hay que tocarlas.
- **Lo propio usa los `--taar-*`**: `--taar-tarjeta`, `--taar-acento` (iconos y lo
  activo), `--taar-primary` (botones), `--taar-suave` (fondos marcados),
  `--taar-linea` (bordes). Nunca un color escrito a mano en una pantalla.
- **Manrope** para todo y **League Spartan** solo en títulos, con `.taar-titulo`.
  Las dos se sirven desde `src/assets/fonts`.
- Las pinturas de los pasos están en `utils/pinturas.js`.
- **La app abre en claro.** El oscuro lo elige cada quien en «Yo»; `main.js` lo
  aplica antes de pintar y `utils/theme.ts` cambia también el color de la barra
  del teléfono.
- En oscuro, frappe-ui apaga las fotos. Las de las obras llevan `.taar-foto` para
  que se vean como son.

### Las piezas

Viven en `components/Estudio` y sus clases en `estudio.css`. Una pantalla nueva se
arma con ellas antes de inventar otra:

| Pieza | Para qué |
|---|---|
| `.taar-boton`, `.taar-boton-claro`, `.taar-redondo` | el botón principal, el que no lo es, y los redondos de arriba |
| `.taar-tarjeta`, `.taar-etiqueta`, `.taar-foco` | caja, etiqueta y el contorno al usar el teclado |
| `Campo` con `.taar-campo` | un campo con su etiqueta y su ayuda, siempre de 16 px o más |
| `Mancha`, `PasosPintados`, `Camino` | los pasos de un proyecto: hecho, el que sigue y pendiente |
| `TemarioProyecto` | todas las lecciones de un proyecto, en su columna o en una hoja; lo que no se pinta lleva icono y no cuenta como paso |
| `TemarioCurso` | las lecciones de los demás cursos, por capítulos; con más de 15 lecciones solo se abre el capítulo donde vas |
| `Polaroid`, `PolaroidGrande` | las obras y la foto grande, pegadas con cinta |
| `FilaCurso`, `TarjetaCurso`, `FilaYo` | un curso en renglón, un curso en estante, un renglón con flecha |
| `Hoja` | lo que se abre encima: desde abajo en el teléfono, al centro en el ordenador |
| `PanelLateral` con `libre` | lo que se consulta sin dejar el video, a su derecha: los materiales en el ordenador |
| `Salpicadura` | la celebración: al terminar un paso y al terminar la bienvenida |

Los títulos grandes de estas pantallas ponen su tamaño en rem en la propia
pantalla, y llevan `.taar-titulo`. Los siete pasos de la sección 5 son para lo demás.

### Cómo se arma un curso para que esto funcione

El temario y el botón de materiales salen de cómo están escritas las lecciones, sin
ningún ajuste aparte. El formato para lo nuevo es el de los proyectos del mes:

1. **Introducción:** una lección con su video.
2. **Lista de materiales:** otra lección, solo escrita. No sale en el temario: vive en
   el botón «Materiales», a la mano en todas las lecciones.
3. Los pasos o las lecciones, y al final la entrega.

Lo que se grabó de otra forma también se entiende:

| Cómo está | Qué pasa |
|---|---|
| El video habla de los materiales y la lista va en otra lección escrita | igual que el formato de arriba |
| La lista va debajo del video, con un encabezado que diga «materiales» | la lección se queda en el temario y el botón enseña solo la lista |
| El título dice «materiales», pero solo hay video | es una introducción; no cuenta como lista |
| Un capítulo trae su propia lista | el botón abre esa mientras estás en el capítulo |
| Solo un capítulo intermedio trae lista | el botón sale en ese capítulo y en ningún otro |
| No hay lista | no hay botón |

La lista del primer capítulo es la de todo el curso. La regla vive en el servidor
(`taar_lms/estudio.py`) y lo que se enseña en el botón, en `utils/temario.js`.

### La bienvenida

`BienvenidaPago.vue` tapa la app entera hasta que se termina y no se puede cerrar.
Cada quien pasa solo por los pasos que le faltan; eso lo decide el servidor. Las
opciones de las preguntas también vienen de ahí: `utils/bienvenida.js` les pone
foto y nombre corto a las que reconoce, y una nueva sale con su texto.

---

## 1. La barra inferior: una píldora

```
( Inicio · Cursos · Proyecto · Yo )
```

### Cuatro destinos, y no hay «Más»

Lo que no es una pestaña vive dentro de una de ellas:

- **Yo** (`pages/Estudio/Yo.vue`): sus obras, la membresía, los logros, los avisos,
  la ayuda, la comunidad, el tema y cerrar sesión. Para el equipo, además,
  «Administrar», con las demás pantallas de la lista.
- **Cursos** (`pages/Estudio/Catalogo.vue`): con membresía, toda la escuela en
  renglones por sección; sin ella, los suyos, el pase y lo que se vende suelto. La
  sección es la **categoría** del curso y los filtros son sus **etiquetas**: se
  cambian en la ficha del curso. El orden de las secciones y a qué grupo del filtro
  va cada etiqueta están en `utils/catalogo.js`; una etiqueta nueva sale en «Tema».
  La lista con borradores es la del equipo, desde «Administrar».
- **Proyecto** (`pages/Estudio/Proyecto.vue`): el camino del proyecto del mes y, en
  su encabezado, la sesión en vivo y los materiales. Abre centrado en el paso donde
  va el alumno, y el encabezado se queda fijo mientras el camino pasa por debajo
  (menos con el celular acostado).
  `/en-vivo` sigue abriendo, porque los correos la enlazan. Las sesiones son de
  quien tiene membresía: a los demás, el aviso los lleva a verla (`rutaDelEnVivo`).

Sin sesión son tres: Inicio no existe para un invitado.

En el ordenador son los mismos cuatro, y debajo un grupo aparte con lo de
administrar. El menú del logo (ajustes, aplicaciones) es solo del equipo.

### Una sola lista

Los destinos viven en `getSidebarLinks` (`frontend/src/utils/index.js`) y la
misma lista alimenta el panel lateral del ordenador y la navegación del móvil
(`frontend/src/utils/navegacionMovil.js`). Los campos que usa el móvil:

| Campo | Qué hace |
|---|---|
| `pestana: n` | va en la píldora, en la posición `n` (de la 1 a la 4) |
| `etiquetaCorta` | la etiqueta de la pestaña cuando la larga no cabe («Proyecto») |
| `activeFor` | las rutas que marcan ese destino; mira también las rutas hijas |

Lo que no lleva `pestana` sale en «Administrar», dentro de «Yo». Los WhatsApp de
soporte y comunidad salen de `utils/ayuda.js`, que se pide con
`pedirEnlacesDeAyuda()`: un recurso que arranca al importarse sale antes de que
`main.js` registre el fetcher de Frappe y recibe el HTML de la página en vez del
JSON. Lo mismo vale para los de `utils/estudio.js`.

La barra se arma con `computed`: lo que llega tarde (la sesión, los programas, las
banderas de LMS Settings) la redibuja sola. Hasta que se
sabe qué destinos apagó LMS Settings no se pinta nada, para que no salgan un
instante los que están apagados.

### Qué se marca

La pestaña de la ruta actual: su icono y su etiqueta en `--taar-acento`, y la
etiqueta en negrita. En vivo marca Proyecto; Membresía y Mi perfil marcan Yo
(`activeFor`).

### Las medidas de la píldora

Viven en `:root` de `frontend/src/index.css`, porque el área de scroll y los
avisos tienen que librarla con el mismo número:

```css
--nav-h: 3.75rem;                                      /* 60 px de píldora */
--nav-borde: max(0.75rem, env(safe-area-inset-bottom)); /* aire de abajo */
--nav-safe: calc(var(--nav-h) + var(--nav-borde) + 0.75rem);
--topbar-h: 3.25rem;                                   /* 52 px de barra superior */
```

- Flota a 12 px de los lados, con un ancho máximo de 28 rem.
- El borde va como sombra (`0 0 0 1px`) para no comerse el alto de la
  pestaña.
- Fondo sólido, `--taar-tarjeta`.
- Una pantalla con `h-full` en la raíz se desbordaría de su caja y dejaría el
  hueco en medio, con su final detrás de la píldora: `MobileLayout.vue` la hace
  crecer con su contenido (`.taar-area-scroll > .h-full`).
- El área de scroll (`#scrollContainer`) lleva `pb-[var(--nav-safe)]` y los
  avisos de vue-sonner suben con `--mobile-offset-bottom`, así que nada queda
  tapado.
- Se esconde cuando Plyr entra en su pantalla completa de respaldo
  (`.taar-barra-movil` en `index.css`).

### Color y contraste

- Pestaña inactiva en `ink-gray-6`. `ink-gray-5` no llega al 4.5:1 que pide la
  letra de 12 px.
- Pestaña activa en `--taar-acento`, que es más claro en oscuro.
- La etiqueta va sin el espaciado extra del preset. Si alguien sube mucho la
  letra, se corta con puntos suspensivos.

---

## 2. El margen del gesto de iOS

`viewport-fit=cover` va en el viewport de `frontend/index.html`. **Sin él,
`env(safe-area-inset-*)` vale 0 en iOS**, sin error ni aviso, y en el simulador
del escritorio se ve bien.

`MobileLayout.vue` libra la muesca con `pt-[env(safe-area-inset-top)]`, la
píldora libra el indicador de inicio con `--nav-borde`.

### Capas

| Capa | Qué |
|---|---|
| `z-50` | Las hojas (`Estudio/Hoja.vue`) y su velo: la que se abre encima tapa a la otra |
| `z-30` | Barra superior |
| `z-20` | Píldora |

---

## 3. Movimiento

`prefers-reduced-motion` está en `index.css`, que es un archivo que se importa, y
deja todas las transiciones y animaciones en nada.

---

## 4. La barra superior

```
[avatar o flecha]   Título de la pantalla    [campana]
```

`BarraSuperiorMovil.vue`. Solo en el móvil y solo en las pantallas de
`PANTALLAS_CON_BARRA` (`navegacionMovil.js`). Las del estudio (Inicio, Cursos y la
ficha, Proyecto, Lección, Yo, Membresía, Avisos, Logros, la reseña y En vivo) traen su propio encabezado, con
su `<h1>`. Las de administración conservan su cabecera de upstream, que trae
controles que hacen falta (guardar, crear).

### El título sale de la ruta

`useTituloMovil()` lo saca de la ruta y de la misma lista de destinos. Las
pantallas no tienen que alimentarlo y nunca queda en blanco mientras cargan. Las
que no salen en la navegación lo toman de `TITULOS_EXTRA`.

### El único `<h1>`

Con la barra puesta, las pantallas no repiten su título. Su `<h1>` lleva
`v-if="!titulo"`, y los encabezados que hacían de título pasan a `<h2>` con
`etiquetaTitulo`. En el ordenador todo sigue como estaba.

### Los lados: su perfil y sus avisos

- **Izquierda, el avatar**, que lleva a «Yo». En las pantallas que se abren desde
  otra (Soporte, Seguimiento…) va una flecha a esa otra: `VOLVER_A` en
  `navegacionMovil.js`.
- **Derecha, la campana.** Con el contador de avisos sin leer (de 9 en adelante,
  «9+») y lleva a la pantalla «Avisos». El contador usa el recurso y la clave de
  caché del panel lateral, así que al marcar uno como leído baja solo, y se recarga
  con el socket `publish_lms_notifications`.
- Las dos columnas miden 44 px, para que el título quede centrado.

### Lo que sigue siendo de Frappe

Comentarios, entregas, cuestionarios y ventanas usan componentes de frappe-ui. Para
los alumnos toman la forma de los del estudio en `styles/estudio.css`, con el
atributo `data-alumno` que `App.vue` pone en `<html>`. El equipo ve los de siempre.
Lo mismo con el perfil: `Estudio/Perfil.vue` para los alumnos y `Profile.vue`, con
sus pestañas, para el equipo.

### Sin sesión: «Iniciar sesión» arriba a la derecha

`BotonIniciarSesion.vue`. Quien no ha entrado ve el botón morado «Iniciar sesión»
arriba a la derecha, donde iría su campana, y el título de la pantalla pasa a la
izquierda. Proyecto y Yo no llevan la barra: ahí el botón está en Yo.

- Sale en la barra superior y, en las pantallas que no la llevan (la ficha del
  curso), en `LayoutHeader.vue`.
- Al entrar vuelve a la pantalla donde estaba (`redirect-to`).
- En el ordenador sigue siendo el botón morado del pie del panel lateral.

### Deslizar hacia abajo recarga, solo con la app instalada

En una pestaña, Safari y Chrome ya traen el gesto. Al instalar la app desaparece
junto con la barra del navegador, y una pantalla atorada se queda sin salida.
`DeslizarParaRecargar.vue` envuelve a `#scrollContainer` en `MobileLayout.vue`
y lo repone con cuatro reglas:

- **Solo instalada** (`esInstalada()`). En la pestaña saldrían dos indicadores y
  dos recargas.
- **Recarga la página entera**, como el navegador. Refrescar solo los datos no
  saca a la app de un error ni trae la versión nueva, que son justo los casos en
  que alguien la jala.
- **El indicador flota; el contenido no se mueve.** Un `transform` sobre el
  contenido lo haría el contenedor de todo lo `position: fixed` de adentro.
  Arranca escondido debajo de la barra superior, que lo tapa.
- **Se decide en el primer movimiento del dedo.** Si va hacia arriba o de lado, o
  si empieza dentro de algo con scroll que no está hasta arriba, es scroll normal:
  iOS no deja cancelar un scroll que ya empezó. Aquí el scroll de la escuela vive
  en `#scrollContainer` y no en `window`, y como queda dentro del componente, esa
  misma revisión cubre el «está hasta arriba».

No hay botón de «Recargar» en ningún menú: el gesto basta.

---

## 5. Tipografía

### Siete pasos con nombre

En `theme.extend.fontSize` de `frontend/tailwind.config.js`, en rem:

| Token | px / interlineado | Peso habitual | Para qué |
|---|---|---|---|
| `display` | 26 / 32 | 700 | Cifras clave en pantallas anchas |
| `title` | 20 / 28 | 700 | Cifras clave en el teléfono; título de pantalla sin barra superior |
| `heading` | 16 / 22 | 600 | Barra superior, sección, tarjeta |
| `body` | 14 / 20 | 400 | Cuerpo, filas, campos, botones, y el tamaño de `<body>` |
| `support` | 13 / 18 | 400 | Descripciones y ayudas |
| `label` | 12 / 16 | 500 | Rótulos de grupo, navegación, fechas y horas |
| `micro` | 11 / 14 | 600 | Contadores y etiquetas pequeñas: el piso |

### Cada rol tiene su clase

| Rol | Clase |
|---|---|
| Título de la pantalla | la barra superior, el único `<h1>` |
| Título de pantalla sin barra (ordenador) | `text-title font-semibold` |
| Título de sección | `<h2 class="text-heading font-semibold text-ink-gray-9">` |
| Título de tarjeta propia | `text-heading font-semibold` |
| Título de diálogo de frappe-ui | el del componente, sin tocar |
| Subtítulo dentro de una tarjeta | `text-body font-semibold` |
| Nombre de un elemento en una lista | `text-body font-medium` |
| Texto, valores, campos, botones | `text-body`, o sin clase (lo hereda) |
| Descripción o ayuda | `text-support text-ink-gray-6` |
| Rótulo de grupo o de columna | `text-label font-medium text-ink-gray-6` |
| Fecha, hora, contador | `text-label` (o `text-micro`) con `tabular-nums` |
| Cifra clave (el precio de un plan) | `text-title md:text-display font-bold tabular-nums` |
| Cifra suelta destacada | `text-heading font-semibold tabular-nums` |
| Estado vacío | título `text-heading font-semibold`, texto `text-support` |

**Nada dentro de la pantalla usa `title` como encabezado mientras está la barra
superior:** le ganaría al título de la pantalla, que es `heading`. La jerarquía la
dan el peso, el color y el espacio, no solo el tamaño.

**Texto en `ink-gray-6` o más oscuro.** `ink-gray-5` da 4.2:1 sobre blanco y no
llega al 4.5 que pide la letra de 12 a 14 px. Sirve para iconos, no para texto.

### `<body>` declara su tamaño

`body { @apply text-body; }` en `index.css`. Sin esto, todo texto sin clase
hereda los 16 px del navegador y sale más grande que los títulos. Ningún `grep`
lo encuentra, porque el problema es la ausencia de clase.

### Los tamaños del preset de frappe-ui, en rem

El preset reemplaza la escala de Tailwind con la suya, en px (`text-sm` son 13,
`text-base` 14...), y sus componentes la usan por dentro. Un tamaño en px no
crece cuando alguien sube la letra del sistema. En vez de tocar cada componente,
`postcss.config.js` pasa a rem todo `font-size` en px del CSS compilado, al final
de la cadena. Los mismos números con 16 px de raíz; crecen con la raíz.

### iPhone: el tamaño del sistema y el zoom de los campos

Un script en línea en el `<head>` de `frontend/index.html`, el mismo de Wapido:

- **iOS no aplica «Tamaño del texto» al contenido web.** El script mide la fuente
  `-apple-system-body` (17 px por omisión) y escala la raíz en proporción. Con el
  ajuste por omisión queda al 100%, y vuelve a medir al regresar a la app. En la
  Mac no se aplica: ahí esa fuente mide 13 px y encogería todo.
- **`maximum-scale=1` solo en iOS**, para que enfocar un campo de 14 px no agrande
  la página. En iOS no quita el pellizco para ampliar; en Android sí lo quitaría,
  y Android no hace ese zoom.
- El archivo pasa por Jinja al servirse (`lms/www/_lms.html`): el script no puede
  llevar llaves dobles, ni llave con porcentaje o almohadilla. Después de cada
  build hay que comprobar que llega al HTML de `/lms`.

### Nunca un tamaño en píxeles

`text-[11px]` y compañía no crecen con la letra del sistema. Si hace falta un
tamaño que no está en la escala, se discute el token; no se parcha el componente.
Tampoco se fija `html { font-size }` en px: rompería el script de iOS y el ajuste
de Android.

### El peso no va en el token

Si el token trajera `font-weight`, competiría con `font-medium` y ganaría el que
el CSS generado ponga después, no el que se escriba al final. El peso va aparte.

### Cifras con `tabular-nums`

Contadores, fechas, precios y porcentajes: sin esto los dígitos tienen anchos
distintos y el texto de alrededor salta cuando cambian.

### Migrar sin romper

Los tokens van en `extend.fontSize`, así la escala del preset sigue existiendo y
las pantallas de upstream compilan igual. **Renombrar clases no es migrar**:
`text-sm` por `text-support` deja todo igual de desordenado. La migración es
pantalla por pantalla, decidiendo el rol de cada elemento. Hoy están migradas las
pantallas de TanArtistic (Inicio, Cursos y su tarjeta, En vivo, Membresía,
Soporte, Opinión y el estado vacío); las de upstream se van migrando cuando se
tocan.

---

## Checklist

- [ ] `viewport-fit=cover` en el viewport
- [ ] `--nav-h`, `--nav-borde`, `--nav-safe` y `--topbar-h` en `:root`
- [ ] Los 7 tokens en `extend.fontSize`, en rem
- [ ] `body` con `text-body`
- [ ] Los tamaños del preset pasados a rem en `postcss.config.js`: en el CSS
      compilado no queda ningún `font-size` en px
- [ ] El mapa de roles aplicado pantalla por pantalla
- [ ] El script de iOS en el `<head>`, y comprobado en el HTML de `/lms`
- [ ] `prefers-reduced-motion` en `index.css`
- [ ] Una sola lista de destinos (`getSidebarLinks`)
- [ ] Cuatro destinos en la píldora, sin «Más»
- [ ] Colores solo con los tokens de `estudio.css`, revisados en claro y oscuro
- [ ] Barra superior con el único `<h1>`, el avatar y la campana
- [ ] Deslizar hacia abajo para recargar, solo con la app instalada
- [ ] Cero tamaños en píxeles: `grep -rnE 'text-\[[0-9.]+px\]' frontend/src`
- [ ] Texto en `ink-gray-6` o más oscuro
- [ ] `tabular-nums` en las cifras
