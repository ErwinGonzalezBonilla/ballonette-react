import { useRef } from "react"
import Globo from "./Globo"
import { GLOBOS_LADOS, azar } from "./datos"
import { gsap, ScrollTrigger, useGSAP, CONDICIONES } from "./gsap"
import { explotar, mecer, rearmar } from "./efectos"

// Ancho mínimo de pantalla para que el margen junto al contenido (máx. 1280px) mida ≥ 70px
const CON_MARGEN = "(min-width: 1420px) and (pointer: fine)"
const ANCHO_CONTENIDO = 1280

// Globos que acompañan al usuario por los laterales de las secciones, sin tapar el contenido.
// Capa fija (fuera del flujo): aparecen al dejar atrás la portada y se van al llegar al pie.
function GlobosAcompanan() {
  const raizRef = useRef(null)
  const reducidoRef = useRef(false)

  useGSAP(
    (_ctx, contextSafe) => {
      const mm = gsap.matchMedia()
      mm.add({ lados: CON_MARGEN, reducido: CONDICIONES.reducido }, (ctx) => {
        const { lados, reducido } = ctx.conditions
        reducidoRef.current = reducido
        if (!lados) return

        const raiz = raizRef.current
        const hero = document.getElementById("inicio")
        const pie = document.querySelector(".pie")
        const globos = gsap.utils.toArray(".gv-lado", raiz)
        const entradas = globos.map((g) => g.querySelector(".gv-entra"))

        // Centro de cada margen lateral
        const colocar = () => {
          const ancho = document.documentElement.clientWidth
          const margen = (ancho - Math.min(ANCHO_CONTENIDO, ancho - 48)) / 2
          globos.forEach((g) => {
            const w = g.offsetWidth
            const x = g.dataset.lado === "izquierda" ? margen / 2 - w / 2 : ancho - margen / 2 - w / 2
            gsap.set(g, { x, y: Number(g.dataset.alto) * window.innerHeight - w * 0.62 })
          })
        }
        colocar()
        window.addEventListener("resize", colocar)

        // Flotan y se mecen (pausados mientras no se ven)
        const flotar = []
        if (!reducido) {
          globos.forEach((g) => {
            flotar.push(gsap.to(g.querySelector(".gv-flota"), {
              y: -azar(14, 22),
              duration: azar(2.4, 3.4),
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
            }))
            mecer(g)
          })
          // Al hacer scroll se desplazan un poco, como si los empujara el aire
          gsap.fromTo(raiz.querySelectorAll(".gv-paralaje"), { y: 40 }, {
            y: -40,
            ease: "none",
            scrollTrigger: { start: 0, end: "max", scrub: 1.5 },
          })
        }
        const animables = [...raiz.querySelectorAll(".gv-flota, .gv-mece, .gv-cuerda")]
        const pausar = (si) => gsap.getTweensOf(animables).forEach((t) => (si ? t.pause() : t.resume()))

        // Visibles solo entre la portada y el pie
        gsap.set(entradas, { opacity: 0, y: reducido ? 0 : window.innerHeight * 0.6 })
        const estado = { pasadoPortada: false, enPie: false, visible: false }
        const actualizar = () => {
          const visible = estado.pasadoPortada && !estado.enPie
          if (visible === estado.visible) return
          estado.visible = visible
          if (reducido) {
            gsap.set(entradas, { opacity: visible ? 1 : 0 })
            return
          }
          if (visible) {
            pausar(false)
            gsap.fromTo(entradas, { y: window.innerHeight * 0.6, opacity: 0 }, {
              y: 0, opacity: 1, duration: 1.8, stagger: 0.18, ease: "power2.out", overwrite: true,
            })
          } else {
            gsap.to(entradas, {
              y: -window.innerHeight * 0.5, opacity: 0, duration: 1.2, stagger: 0.1, ease: "power2.in", overwrite: true,
              onComplete: () => pausar(true),
            })
          }
        }
        pausar(true)
        if (hero) {
          ScrollTrigger.create({
            trigger: hero,
            start: "bottom 35%",
            onEnter: () => { estado.pasadoPortada = true; actualizar() },
            onLeaveBack: () => { estado.pasadoPortada = false; actualizar() },
          })
        }
        if (pie) {
          ScrollTrigger.create({
            trigger: pie,
            start: "top 85%",
            onEnter: () => { estado.enPie = true; actualizar() },
            onLeaveBack: () => { estado.enPie = false; actualizar() },
          })
        }

        return () => window.removeEventListener("resize", colocar)
      }, raizRef)

      // Clic: explota con confeti y al rato sube otro a su sitio
      const raiz = raizRef.current
      const alHacerClic = contextSafe((e) => {
        const g = e.target.closest(".gv-lado")
        if (!g) return
        const reducido = reducidoRef.current
        explotar(g, {
          reducido,
          alTerminar: () => gsap.delayedCall(3, () => {
            rearmar(g)
            gsap.from(g.querySelector(".gv-aparta"), reducido
              ? { opacity: 0, duration: 0.6 }
              : { y: 240, opacity: 0, duration: 1.6, ease: "power2.out" })
          }),
        })
      })
      raiz.addEventListener("click", alHacerClic)

      return () => {
        raiz.removeEventListener("click", alHacerClic)
        mm.revert()
      }
    },
    { scope: raizRef },
  )

  return (
    <div className="gv-lados" ref={raizRef} aria-hidden="true">
      {GLOBOS_LADOS.map((g) => (
        <div key={g.id} className="gv-lado" data-lado={g.lado} data-alto={g.alto} style={{ "--w": `${g.ancho}px` }}>
          <div className="gv-paralaje">
            <div className="gv-entra">
              <div className="gv-flota">
                <div className="gv-aparta">
                  <div className="gv-mece">
                    <Globo color={g.color} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default GlobosAcompanan
