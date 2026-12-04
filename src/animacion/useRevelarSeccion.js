import { gsap, ScrollTrigger, SplitText } from "./gsap"
import { useAnimacion } from "./useAnimacion"

const yaRevelados = new WeakSet()

// Kicker (línea dorada que se dibuja + texto) y titular .h-xl revelado por líneas con máscara
function revelarTitulos(q, { movil }) {
  q(".kicker").forEach((kicker) => {
    gsap
      .timeline({ scrollTrigger: { trigger: kicker, start: "top 88%", once: true } })
      .from(kicker, { "--linea": 0, duration: 0.9, ease: "power3.inOut" })
      .from(kicker, { opacity: 0, x: -14, duration: 0.8 }, 0.25)
  })

  q(".h-xl").forEach((titulo) => {
    SplitText.create(titulo, {
      type: "lines",
      mask: "lines",
      autoSplit: true, // vuelve a partir al cambiar el ancho o cargar la fuente
      onSplit(self) {
        // Margen arriba en la máscara para no cortar tildes de mayúsculas (CÓMO, TAMAÑOS)
        gsap.set(self.masks, { paddingTop: "0.18em", marginTop: "-0.18em" })
        // Si ya se reveló, al re-partir no se repite la animación
        if (yaRevelados.has(titulo)) return
        return gsap.from(self.lines, {
          yPercent: 115,
          duration: movil ? 0.9 : 1.2,
          stagger: 0.1,
          ease: "power4.out",
          scrollTrigger: { trigger: titulo, start: "top 88%", once: true },
          onComplete: () => yaRevelados.add(titulo),
        })
      },
    })
  })

  q(".cabecera > p").forEach((p) => {
    gsap.from(p, {
      opacity: 0,
      y: movil ? 14 : 24,
      duration: 1,
      delay: 0.25,
      scrollTrigger: { trigger: p, start: "top 90%", once: true },
    })
  })
}

// Tarjetas, fotos, pasos…: aparecen de abajo arriba en lotes escalonados.
// Solo se anima opacity (no visibility) para que sigan siendo enfocables con teclado.
export function aparecerEscalonado(elementos, { movil }) {
  if (!elementos.length) return
  gsap.set(elementos, { opacity: 0, y: movil ? 32 : 64 })
  ScrollTrigger.batch(elementos, {
    start: "top 92%",
    once: true,
    interval: 0.12,
    batchMax: movil ? 2 : 4,
    onEnter: (lote) =>
      gsap.to(lote, {
        opacity: 1,
        y: 0,
        duration: movil ? 0.8 : 1.1,
        stagger: 0.12,
        ease: "power3.out",
        overwrite: true,
        clearProps: "opacity,transform",
      }),
  })
}

/**
 * Animaciones estándar de una sección de la portada.
 * `elementos` es un selector (dentro de la sección) de lo que aparece escalonado.
 * `extra(q, opciones)` permite añadir efectos propios de la sección.
 */
export function useRevelarSeccion(scope, { elementos, extra, dependencies } = {}) {
  useAnimacion(
    (opciones) => {
      const q = gsap.utils.selector(scope.current)
      revelarTitulos(q, opciones)
      if (elementos) aparecerEscalonado(q(elementos), opciones)
      extra?.(q, opciones)
    },
    { scope, dependencies },
  )
}
