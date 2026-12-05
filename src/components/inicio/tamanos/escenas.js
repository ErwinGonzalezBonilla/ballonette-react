// Escenas ilustradas de los tres formatos, dibujadas en un lienzo de 600 × 800
// (la misma proporción 3:4 que la tarjeta). Cada elemento va por separado para
// poder armarlo y desarmarlo: panel, pedestal, globos, luces, rótulos y medidas.

export const ANCHO = 600
export const ALTO = 800
export const SUELO = 645 // donde la pared se junta con el suelo

// Colores de cada combinación. Cada globo guarda un "hueco" (0-5) y toma el color
// de ese hueco en la paleta activa, así al cambiar de colores solo cambia la paleta.
export const PALETAS = {
  cumple_nina: {
    globos: [
      { luz: "#FFE6EE", base: "#F4A9C0", sombra: "#C76C8B" }, // rosa
      { luz: "#FF9FCB", base: "#DF448B", sombra: "#951B54" }, // fucsia
      { luz: "#EBDFFF", base: "#B497E6", sombra: "#7457AE" }, // lila
      { luz: "#FFFFFF", base: "#FAEFEE", sombra: "#CDB4B2" }, // blanco
      { luz: "#FFF3D0", base: "#D2A253", sombra: "#7A501E", metal: true }, // dorado
      { luz: "#FFF2F6", base: "#F8C8D6", sombra: "#D08FA3" }, // rosa pastel
    ],
    led: "#FF5CD2",
    titulo: "#F8CBE2",
    rotulo: "#FBDCE8",
  },
  cumple_nino: {
    globos: [
      { luz: "#9DBBFF", base: "#2A5BE0", sombra: "#0F2C86" }, // azul
      { luz: "#74767F", base: "#26272E", sombra: "#08080B" }, // negro
      { luz: "#98EDB0", base: "#22AE4F", sombra: "#0C6829" }, // verde
      { luz: "#FFFFFF", base: "#F3F5F9", sombra: "#BCC3CF" }, // blanco
      { luz: "#DCE7FF", base: "#1D47C0", sombra: "#0A1E62", metal: true }, // azul brillante
      { luz: "#FFFFFF", base: "#ECEFF5", sombra: "#AEB6C4" }, // blanco 2
    ],
    led: "#3F7BFF",
    titulo: "#CFE0FF",
    rotulo: "#DDE8FF",
  },
}

// ---------- Escenas ----------
// arcos: cada arco es una lista de curvas Bézier cúbicas [[x,y] ×4] seguidas
// rotulos: caja (x, y, ancho) con sus líneas y una flecha Bézier hasta el elemento
export const ESCENAS = {
  arco_medio: {
    titulo: "MEDIO ARCO",
    anchoTitulo: 250,
    sub: ["Compacto", "Para espacios pequeños"],
    alto: { arriba: 230, texto: "2.0 m" },
    ancho: "2.5 m",
    paneles: ["M178 645 V420 A142 142 0 0 1 462 420 V645 Z"],
    arcos: [[[[108, 660], [72, 360], [200, 232], [432, 292]]]],
    pedestal: 342,
    caja: 150,
    cinta: "M192 676 C140 700 130 736 232 738 C332 740 452 737 526 722 C592 708 562 680 482 676 C444 674 424 668 412 660",
    rotulos: [
      { x: 70, y: 186, w: 140, lineas: ["Medio arco", "de globos"], flecha: [[140, 244], [140, 268], [160, 284], [190, 296]] },
      { x: 438, y: 186, w: 150, lineas: ["Panel de fondo", "fabricación propia"], flecha: [[512, 244], [512, 300], [496, 332], [466, 360]] },
      { x: 440, y: 470, w: 136, lineas: ["Pedestal", "para la tarta"], flecha: [[452, 528], [432, 548], [414, 562], [394, 572]] },
      { x: 58, y: 706, w: 118, lineas: ["Luz LED", "en el suelo"], flecha: [[150, 706], [154, 698], [160, 690], [166, 684]] },
      { x: 462, y: 600, w: 124, lineas: ["Cinta LED", "en el suelo"], flecha: [[540, 658], [552, 676], [548, 694], [536, 712]] },
    ],
  },
  arco_grande: {
    titulo: "ARCO COMPLETO",
    anchoTitulo: 300,
    sub: ["Estándar", "Para la mesa principal"],
    alto: { arriba: 200, texto: "2.5 m" },
    ancho: "3.0 m",
    paneles: ["M168 645 V412 A132 132 0 0 1 432 412 V645 Z"],
    arcos: [[
      [[104, 664], [74, 330], [182, 196], [300, 200]],
      [[300, 200], [418, 196], [526, 330], [496, 664]],
    ]],
    pedestal: 300,
    caja: 140,
    cinta: "M182 676 C130 700 138 737 242 738 C346 739 462 737 504 718 C546 700 506 680 446 676",
    rotulos: [
      { x: 62, y: 150, w: 140, lineas: ["Arco completo", "de globos"], flecha: [[132, 208], [132, 230], [140, 246], [152, 262]] },
      { x: 440, y: 150, w: 150, lineas: ["Panel de fondo", "fabricación propia"], flecha: [[515, 208], [522, 280], [470, 330], [436, 420]] },
      { x: 400, y: 474, w: 136, lineas: ["Pedestal", "para la tarta"], flecha: [[412, 532], [392, 548], [374, 558], [352, 566]] },
      { x: 48, y: 706, w: 118, lineas: ["Luz LED", "en el suelo"], flecha: [[140, 706], [144, 698], [150, 690], [156, 684]] },
      { x: 462, y: 610, w: 124, lineas: ["Cinta LED", "en el suelo"], flecha: [[530, 668], [536, 684], [530, 698], [516, 710]] },
    ],
  },
  doble_arco: {
    titulo: "DOBLE ARCO",
    anchoTitulo: 260,
    sub: ["Grande · Impacto", "Para eventos grandes"],
    alto: { arriba: 175, texto: "3.0 m" },
    ancho: "3.5 m",
    // el de la derecha va detrás: se dibuja primero
    paneles: [
      "M332 645 V418 A78 78 0 0 1 488 418 V645 Z",
      "M126 645 V362 A102 102 0 0 1 330 362 V645 Z",
    ],
    arcos: [
      [[[96, 664], [58, 300], [150, 184], [306, 252]]],
      [[[364, 330], [432, 250], [542, 300], [520, 664]]],
    ],
    pedestal: 336,
    caja: 140,
    cinta: "M182 676 C130 700 140 738 252 738 C362 738 472 736 522 715 C562 698 532 680 472 678",
    rotulos: [
      { x: 56, y: 150, w: 132, lineas: ["Doble arco", "de globos"], flecha: [[122, 208], [122, 226], [132, 240], [146, 252]] },
      { x: 430, y: 150, w: 158, lineas: ["Paneles de fondo", "fabricación propia"], flecha: [[509, 208], [492, 260], [450, 300], [418, 360]] },
      { x: 346, y: 440, w: 118, lineas: ["Pedestal", "para la tarta"], flecha: [[392, 498], [390, 508], [386, 516], [380, 524]] },
      { x: 48, y: 706, w: 118, lineas: ["Luz LED", "en el suelo"], flecha: [[140, 706], [144, 698], [150, 690], [156, 684]] },
    ],
  },
}

// ---------- Globos colocados a lo largo de cada arco ----------

// Azar con semilla: los globos salen siempre igual (mismo dibujo en cada carga)
function crearAzar(semilla) {
  let a = semilla >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const bezier = ([p0, p1, p2, p3], t) => {
  const u = 1 - t
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]
}

// Puntos de un arco repartidos a la misma distancia entre sí, con su normal
function recorrer(arco, paso) {
  const muestras = []
  arco.forEach((curva) => {
    for (let i = 0; i <= 160; i++) muestras.push(bezier(curva, i / 160))
  })
  const largos = [0]
  for (let i = 1; i < muestras.length; i++) {
    largos.push(largos[i - 1] + Math.hypot(muestras[i][0] - muestras[i - 1][0], muestras[i][1] - muestras[i - 1][1]))
  }
  const total = largos[largos.length - 1]
  const puntos = []
  let j = 1
  for (let d = paso / 2; d < total; d += paso) {
    while (largos[j] < d) j++
    const [x0, y0] = muestras[j - 1]
    const [x1, y1] = muestras[j]
    const f = (d - largos[j - 1]) / (largos[j] - largos[j - 1] || 1)
    const l = Math.hypot(x1 - x0, y1 - y0) || 1
    puntos.push({ x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, tx: (x1 - x0) / l, ty: (y1 - y0) / l, s: d / total })
  }
  return puntos
}

const elegir = (azar, pesos) => {
  let n = azar() * pesos.reduce((a, b) => a + b, 0)
  for (let i = 0; i < pesos.length; i++) if ((n -= pesos[i]) < 0) return i
  return pesos.length - 1
}

const RACIMOS = 8 // por arco

function generarGlobos(arcos, semilla) {
  const azar = crearAzar(semilla)
  const entre = (a, b) => a + azar() * (b - a)
  const globos = []
  arcos.forEach((arco, a) => {
    recorrer(arco, 26).forEach(({ x, y, tx, ty, s }) => {
      const nx = -ty, ny = tx // normal (hacia fuera / dentro del arco)
      const extremos = Math.min(1, s / 0.14, (1 - s) / 0.14) // más finos en las puntas
      const escala = 0.62 + 0.38 * extremos
      const poner = (r, normal, largo, pesos) => {
        globos.push({
          x: +(x + nx * normal + tx * largo).toFixed(1),
          y: +(y + ny * normal + ty * largo).toFixed(1),
          r: +(r * escala).toFixed(1),
          c: elegir(azar, pesos),
          s: +Math.min(1, Math.max(0, s + entre(-0.03, 0.03))).toFixed(3),
          racimo: `${a}-${Math.min(RACIMOS - 1, Math.floor(s * RACIMOS))}`, // salen volando por racimos
        })
      }
      const lado = () => (azar() < 0.5 ? -1 : 1)
      poner(entre(30, 41), entre(-8, 8), entre(-4, 4), [3, 2, 2, 2, 2, 1]) // grande
      poner(entre(16, 24), lado() * entre(24, 36), entre(-10, 10), [3, 2, 2, 2, 3, 2]) // medianos
      poner(entre(14, 20), lado() * entre(20, 34), entre(-12, 12), [3, 2, 2, 2, 3, 2])
      poner(entre(6, 10), lado() * entre(14, 44), entre(-14, 14), [2, 2, 1, 2, 4, 2]) // pequeños
      poner(entre(6, 10), lado() * entre(14, 44), entre(-14, 14), [2, 2, 1, 2, 4, 2])
    })
  })
  // Agrupados por racimos y, dentro de cada uno, los grandes detrás y los pequeños delante
  const racimos = new Map()
  globos.sort((a, b) => b.r - a.r).forEach((g) => {
    if (!racimos.has(g.racimo)) racimos.set(g.racimo, [])
    racimos.get(g.racimo).push(g)
  })
  return [...racimos].map(([id, lista]) => ({ id, globos: lista }))
}

Object.values(ESCENAS).forEach((escena, i) => {
  escena.racimos = generarGlobos(escena.arcos, 1709 + i * 97)
})

// Punta de flecha al final de una curva Bézier, orientada según su dirección
export function puntaFlecha([, , p2, p3], tam = 10) {
  const dx = p3[0] - p2[0], dy = p3[1] - p2[1]
  const l = Math.hypot(dx, dy) || 1
  const ux = dx / l, uy = dy / l
  const r = (n) => Math.round(n * 10) / 10
  const a = [r(p3[0] - ux * tam - uy * tam * 0.6), r(p3[1] - uy * tam + ux * tam * 0.6)]
  const b = [r(p3[0] - ux * tam + uy * tam * 0.6), r(p3[1] - uy * tam - ux * tam * 0.6)]
  return `M${a[0]} ${a[1]} L${p3[0]} ${p3[1]} L${b[0]} ${b[1]}`
}

export const rutaCurva = ([p0, p1, p2, p3]) => `M${p0[0]} ${p0[1]} C${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]} ${p3[0]} ${p3[1]}`
