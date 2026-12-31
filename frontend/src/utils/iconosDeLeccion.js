import { Image, ImageUp, Package, Play } from 'lucide-vue-next'

const POR_TIPO = { intro: Play, materiales: Package, final: ImageUp }

/** El icono de una lección que no se pinta, a partir de su renglón de `temarioDe`. */
export const iconoDe = (r) => POR_TIPO[r.tipo] || (r.video ? Play : Image)
