// GSAP y los plugins que usan los globos, las escenas de Tamaños y la galería, registrados una sola vez
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Physics2DPlugin } from "gsap/Physics2DPlugin"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { Flip } from "gsap/Flip"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(useGSAP, ScrollTrigger, Physics2DPlugin, DrawSVGPlugin, Flip)

// Las fotos con loading="lazy" alargan la página al cargar y ScrollTrigger no se entera
// (solo recalcula al cambiar el tamaño de la ventana). Se vigila el alto de la página
// y se recalcula, agrupando los cambios para no hacerlo por cada foto.
if (typeof window !== "undefined" && "ResizeObserver" in window) {
  let espera
  let altoAnterior = 0
  new ResizeObserver(([entrada]) => {
    const alto = Math.round(entrada.contentRect.height)
    if (alto === altoAnterior) return
    altoAnterior = alto
    clearTimeout(espera)
    espera = setTimeout(() => ScrollTrigger.refresh(), 200)
  }).observe(document.body)
}

// Condiciones de gsap.matchMedia() para los globos
// Ojo: matchMedia solo ejecuta la función si se cumple ALGUNA condición; "siempre" garantiza
// que también corra en móvil sin movimiento reducido (donde las otras dos son falsas).
export const CONDICIONES = {
  siempre: "all",
  escritorio: "(min-width: 901px) and (pointer: fine)",
  reducido: "(prefers-reduced-motion: reduce)",
}

export { gsap, ScrollTrigger, Flip, useGSAP }
