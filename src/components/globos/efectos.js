import { gsap } from "./gsap"
import { CONFETI, azar, elegir } from "./datos"

// Balanceo continuo: el globo se mece y su cuerda ondula a contratiempo.
// En los globos desenfocados no se ondula la cuerda, para que el navegador no
// tenga que redibujar el desenfoque en cada fotograma (solo se mueve con transform).
export function mecer(globo, { conCuerda = true } = {}) {
  const duracion = azar(2.2, 3.6)
  const angulo = azar(4, 8)
  const mece = globo.querySelector(".gv-mece")
  gsap.fromTo(mece, { rotation: -angulo }, {
    rotation: angulo,
    duration: duracion,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
    delay: azar(0, 1.5),
  })
  if (!conCuerda) return
  const cuerda = globo.querySelector(".gv-cuerda")
  gsap.fromTo(cuerda, { rotation: angulo * 1.8 }, {
    rotation: -angulo * 1.8,
    svgOrigin: "50 127",
    duration: duracion,
    ease: "sine.inOut",
    yoyo: true,
    repeat: -1,
    delay: azar(0, 1.5),
  })
}

// Confeti con física (Physics2D) desde un punto de la pantalla
export function confeti(x, y, cantidad = 28) {
  const capa = document.createElement("div")
  capa.className = "gv-confeti"
  capa.setAttribute("aria-hidden", "true")
  document.body.appendChild(capa)

  const piezas = Array.from({ length: cantidad }, () => {
    const p = document.createElement("i")
    const redonda = Math.random() < 0.3
    const w = azar(6, 10)
    p.style.width = `${w}px`
    p.style.height = `${redonda ? w : w * azar(1.4, 2)}px`
    p.style.background = elegir(CONFETI)
    if (redonda) p.style.borderRadius = "50%"
    capa.appendChild(p)
    return p
  })

  gsap.set(piezas, { x, y, xPercent: -50, yPercent: -50 })
  const tl = gsap.timeline({ onComplete: () => capa.remove() })
  piezas.forEach((p) => {
    const duracion = azar(1.3, 2)
    tl.to(p, {
      // angle en grados: 270 es hacia arriba (el eje Y de la pantalla va hacia abajo)
      physics2D: { velocity: azar(260, 560), angle: azar(200, 340), gravity: 900 },
      rotation: azar(-720, 720),
      duration: duracion,
      ease: "none",
    }, 0)
    tl.to(p, { opacity: 0, duration: 0.4, ease: "power1.in" }, duracion - 0.4)
  })
  return tl
}

/**
 * Explota un globo: se hincha un instante, desaparece y salta el confeti.
 * `alTerminar` se llama cuando el globo ya no se ve (para relanzarlo).
 * Con movimiento reducido solo se desvanece, sin confeti.
 */
export function explotar(globo, { reducido = false, alTerminar } = {}) {
  if (globo.dataset.explotado === "1") return
  globo.dataset.explotado = "1"
  const cuerpo = globo.querySelector(".gv-aparta")

  if (reducido) {
    gsap.to(cuerpo, { opacity: 0, duration: 0.3, onComplete: alTerminar })
    return
  }

  const r = globo.querySelector(".gv-cuerpo").getBoundingClientRect()
  gsap.timeline({ onComplete: alTerminar })
    .to(cuerpo, { scale: 1.22, duration: 0.09, ease: "power2.in", transformOrigin: "50% 27%" })
    .set(cuerpo, { opacity: 0 })
    .call(() => confeti(r.left + r.width / 2, r.top + r.height / 2))
}

// Devuelve un globo explotado a su estado normal (invisible hasta que vuelva a aparecer)
export function rearmar(globo) {
  globo.dataset.explotado = "0"
  gsap.set(globo.querySelector(".gv-aparta"), { scale: 1, opacity: 1, x: 0, y: 0 })
}
