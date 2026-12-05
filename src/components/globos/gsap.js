// GSAP y los plugins que usan los globos, registrados una sola vez
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Physics2DPlugin } from "gsap/Physics2DPlugin"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(useGSAP, ScrollTrigger, Physics2DPlugin)

// Condiciones de gsap.matchMedia() para los globos
// Ojo: matchMedia solo ejecuta la función si se cumple ALGUNA condición; "siempre" garantiza
// que también corra en móvil sin movimiento reducido (donde las otras dos son falsas).
export const CONDICIONES = {
  siempre: "all",
  escritorio: "(min-width: 901px) and (pointer: fine)",
  reducido: "(prefers-reduced-motion: reduce)",
}

export { gsap, ScrollTrigger, useGSAP }
