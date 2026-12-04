import { gsap, ScrollSmoother } from "./gsap"
import { pideMovimientoReducido } from "./useAnimacion"

// Altura visible de la cabecera fija (la barra negra se esconde al bajar)
const margenCabecera = () => (document.querySelector(".nav")?.offsetHeight || 79) + 10

/**
 * Desplaza la página a una sección (id o elemento) o a una posición en píxeles.
 * - Escritorio con ScrollSmoother: usa su propio scroll suave.
 * - Resto: ScrollToPlugin con una curva elegante.
 * - Movimiento reducido o `instantaneo`: salto directo, sin animación.
 */
export function desplazarA(destino, { instantaneo = false } = {}) {
  const objetivo = typeof destino === "string" ? document.getElementById(destino) : destino
  if (objetivo == null) return

  // La portada es lo primero de la página: se vuelve arriba del todo
  const esInicio = typeof objetivo === "number" || objetivo.id === "inicio"
  const sinAnimacion = instantaneo || pideMovimientoReducido()
  const smoother = ScrollSmoother.get()

  if (smoother) {
    if (esInicio) smoother.scrollTo(typeof objetivo === "number" ? objetivo : 0, !sinAnimacion)
    else smoother.scrollTo(objetivo, !sinAnimacion, `top ${margenCabecera()}px`)
    return
  }

  const y = esInicio
    ? (typeof objetivo === "number" ? objetivo : 0)
    : objetivo.getBoundingClientRect().top + window.scrollY - margenCabecera()

  if (sinAnimacion) {
    gsap.killTweensOf(window)
    window.scrollTo(0, y)
    return
  }
  gsap.to(window, {
    duration: 1.2,
    ease: "power3.inOut",
    overwrite: true,
    scrollTo: { y, autoKill: true },
  })
}
