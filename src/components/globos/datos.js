// Colores de la marca para los globos (luz, color, sombra). Los "metal" llevan reflejo de oro.
export const COLORES = [
  { luz: "#FFE6EA", base: "#FBA8B3", sombra: "#D46F80" }, // rosa
  { luz: "#F58AAE", base: "#CF2E64", sombra: "#7E1035" }, // frambuesa
  { luz: "#FFF3D2", base: "#C9A15A", sombra: "#7A4D16", metal: true }, // oro
  { luz: "#FFFFFF", base: "#F7D4CB", sombra: "#C99A8F" }, // arco
  { luz: "#FFF8E4", base: "#E4C27E", sombra: "#9A6E2A", metal: true }, // oro claro
]

// Colores del confeti
export const CONFETI = ["#FBA8B3", "#CF2E64", "#C9A15A", "#E4C27E", "#F7D4CB", "#FFF8F5"]

// Capas de profundidad de la portada
//  ancho: tamaño del globo en px · velocidad: px por segundo al subir
//  zona: franja horizontal donde nacen (0 = izquierda, 1 = derecha)
export const CAPAS = {
  fondo: { cantidad: 6, enMovil: 3, ancho: [34, 50], velocidad: [26, 40], zona: [[0.02, 0.98]], clic: true },
  medio: { cantidad: 6, enMovil: 4, ancho: [62, 92], velocidad: [46, 70], zona: [[0.02, 0.98]], clic: true },
  // Los cercanos solo pasan por los bordes para no tapar la foto ni el texto
  cerca: { cantidad: 2, enMovil: 0, ancho: [170, 230], velocidad: [110, 150], zona: [[-0.1, 0.04], [0.94, 1.04]], clic: false },
}

const azar = (min, max) => min + Math.random() * (max - min)
const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)]

// Se generan una sola vez al cargar la página (fuera del render de React)
export const GLOBOS_PORTADA = Object.entries(CAPAS).flatMap(([capa, cfg]) =>
  Array.from({ length: cfg.cantidad }, (_, i) => ({
    id: `${capa}-${i}`,
    capa,
    soloEscritorio: i >= cfg.enMovil,
    ancho: Math.round(azar(...cfg.ancho)),
    color: elegir(COLORES),
  })),
)

// Globos que acompañan por los laterales (solo en pantallas con margen libre)
export const GLOBOS_LADOS = [
  { id: "lado-1", lado: "izquierda", alto: 0.28, ancho: 54, color: COLORES[0] },
  { id: "lado-2", lado: "derecha", alto: 0.5, ancho: 60, color: COLORES[2] },
  { id: "lado-3", lado: "izquierda", alto: 0.72, ancho: 46, color: COLORES[1] },
]

export { azar, elegir }
