import { useEffect, useRef } from "react"
import { gsap, ScrollSmoother, ScrollTrigger, useGSAP } from "./gsap"
import { CONDICIONES } from "./useAnimacion"

/**
 * Envoltorio de ScrollSmoother. Solo se activa en escritorio con ratón y sin
 * movimiento reducido; en móvil y tablet el scroll es el nativo.
 *
 * IMPORTANTE: dentro solo va contenido que se desplaza. La cabecera fija,
 * Balloonbot y cualquier otro elemento position:fixed deben quedar FUERA,
 * porque ScrollSmoother mueve este contenido con transform.
 */
function SuaveScroll({ children }) {
  const wrapperRef = useRef(null)
  const contentRef = useRef(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(CONDICIONES.escritorio, () => {
      // Se crea después que los ScrollTriggers de las secciones (React monta
      // antes a los hijos); ScrollSmoother los adapta automáticamente.
      ScrollSmoother.create({
        wrapper: wrapperRef.current,
        content: contentRef.current,
        smooth: 1.15,
        effects: false,
        smoothTouch: false,
      })
    })
    return () => mm.revert()
  })

  // Las imágenes lazy cambian la altura de la página al cargar:
  // se recalculan los ScrollTriggers (agrupado para no hacerlo por cada foto).
  useEffect(() => {
    let espera
    const alCargar = (e) => {
      if (e.target?.tagName !== "IMG") return
      clearTimeout(espera)
      espera = setTimeout(() => ScrollTrigger.refresh(), 200)
    }
    document.addEventListener("load", alCargar, true)
    return () => {
      clearTimeout(espera)
      document.removeEventListener("load", alCargar, true)
    }
  }, [])

  return (
    <div id="smooth-wrapper" ref={wrapperRef}>
      <div id="smooth-content" ref={contentRef}>
        {children}
      </div>
    </div>
  )
}

export default SuaveScroll
