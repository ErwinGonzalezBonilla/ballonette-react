import { gsap, useGSAP } from "./gsap"

// Condiciones de gsap.matchMedia() compartidas por toda la web
export const CONDICIONES = {
  // Pantalla ancha con ratón: efectos completos y ScrollSmoother
  escritorio: "(min-width: 1061px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  // Cualquier dispositivo con movimiento permitido (si no es escritorio, efectos ligeros)
  movimiento: "(prefers-reduced-motion: no-preference)",
  // El usuario pide menos movimiento: no se anima nada
  reducido: "(prefers-reduced-motion: reduce)",
}

export const pideMovimientoReducido = () =>
  typeof window !== "undefined" && window.matchMedia(CONDICIONES.reducido).matches

/**
 * Crea las animaciones de un componente dentro de gsap.matchMedia().
 * - Con movimiento reducido no se ejecuta `crear`: el contenido queda visible tal cual.
 * - Todo se revierte solo al desmontar o al cambiar de condición (giro, resize…).
 * - Los estados iniciales ocultos se ponen desde JS, nunca en el CSS, para que
 *   sin JavaScript la web siga viéndose completa.
 *
 * `crear` recibe `{ escritorio, movil }` y el contexto de matchMedia.
 */
export function useAnimacion(crear, { scope, dependencies = [] } = {}) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(
        CONDICIONES,
        (ctx) => {
          const { escritorio, reducido } = ctx.conditions
          if (reducido) return
          return crear({ escritorio, movil: !escritorio }, ctx)
        },
        scope,
      )
      return () => mm.revert()
    },
    { scope, dependencies, revertOnUpdate: true },
  )
}
