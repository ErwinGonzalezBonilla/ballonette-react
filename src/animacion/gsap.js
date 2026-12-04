// Punto único de entrada de GSAP: registra los plugins una sola vez
// y los reexporta para que el resto de la web los importe desde aquí.
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ScrollSmoother } from "gsap/ScrollSmoother"
import { ScrollToPlugin } from "gsap/ScrollToPlugin"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother, ScrollToPlugin, SplitText)

// Curvas "de cine": arranque suave y frenada larga
gsap.defaults({ ease: "power3.out", duration: 1 })

export { gsap, ScrollTrigger, ScrollSmoother, ScrollToPlugin, SplitText, useGSAP }
