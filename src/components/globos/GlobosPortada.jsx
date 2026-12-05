import { useRef } from "react"
import Globo from "./Globo"
import { CAPAS, GLOBOS_PORTADA, azar, elegir } from "./datos"
import { gsap, ScrollTrigger, useGSAP, CONDICIONES } from "./gsap"
import { explotar, mecer, rearmar } from "./efectos"

const ORDEN_CAPAS = ["fondo", "medio", "cerca"]
// Cuánto suben las capas al hacer scroll (fracción del alto de la portada): más cerca, más rápido
const VUELO_SCROLL = { fondo: 0.45, medio: 0.8, cerca: 1.4 }
const CENTRO_CUERPO = 0.62 // centro del cuerpo del globo, en anchos desde arriba (viewBox 100×230)

// Globos vivos de la portada: suben desde abajo, flotan con el viento,
// se apartan del ratón y explotan con confeti al hacer clic.
function GlobosPortada() {
  const raizRef = useRef(null)
  const accionesRef = useRef(null) // funciones del modo actual (escritorio, móvil o reducido)

  useGSAP(
    (_ctx, contextSafe) => {
      const mm = gsap.matchMedia()
      mm.add(CONDICIONES, (ctx) => {
        const { escritorio, reducido } = ctx.conditions
        const raiz = raizRef.current
        const hero = raiz.parentElement
        // Solo los globos que se muestran en este dispositivo (los demás tienen display:none)
        const globos = gsap.utils.toArray(".gv-globo", raiz).filter((g) => g.offsetParent !== null)
        const capas = ORDEN_CAPAS.map((c) => raiz.querySelector(`.gv-${c}`))
        const ancho = () => raiz.clientWidth
        const alto = () => raiz.clientHeight
        // Parte de abajo de la portada que se ve en pantalla (de ahí salen los globos)
        const fondoVisible = () => {
          const top = hero.getBoundingClientRect().top
          return gsap.utils.clamp(alto() * 0.45, alto(), window.innerHeight - top)
        }

        // ---------- Movimiento reducido: globos quietos ----------
        if (reducido) {
          globos.forEach((g) => {
            const zona = elegir(CAPAS[g.dataset.capa].zona)
            gsap.set(g, {
              x: azar(...zona) * ancho() - g.offsetWidth / 2,
              y: azar(0.06, 0.62) * fondoVisible(),
              autoAlpha: 1,
            })
          })
          accionesRef.current = {
            reducido: true,
            relanzar: (g) => gsap.delayedCall(4, () => {
              rearmar(g)
              gsap.from(g.querySelector(".gv-aparta"), { opacity: 0, duration: 0.6 })
            }),
          }
          return () => { accionesRef.current = null }
        }

        // ---------- Subida: cada globo a su ritmo, con deriva de viento ----------
        const lanzar = (g, { primera = false, retraso = 0 } = {}) => {
          const cfg = CAPAS[g.dataset.capa]
          const w = g.offsetWidth
          const h = w * 2.3
          const x0 = azar(...elegir(cfg.zona)) * ancho() - w / 2
          const y0 = fondoVisible() + (primera ? azar(0, h) : azar(10, 80))
          const y1 = -h - 40
          const velocidad = azar(...cfg.velocidad) * (primera ? 1.9 : 1) * (escritorio ? 1 : 0.8)
          const duracion = (y0 - y1) / velocidad
          // Los cercanos derivan poco para no salir de los bordes
          const deriva = g.dataset.capa === "cerca" ? 40 : Math.min(170, ancho() * 0.12)

          gsap.set(g, { x: x0, y: y0, autoAlpha: 1 })
          gsap.to(g, {
            y: y1,
            duration: duracion,
            delay: retraso,
            ease: primera ? "power1.out" : "none",
            onComplete: () => lanzar(g),
          })
          gsap.to(g, { x: x0 + azar(-1, 1) * deriva, duration: duracion, delay: retraso, ease: "sine.inOut" })
        }

        // Suelta inicial escalonada, en orden aleatorio
        gsap.utils.shuffle([...globos]).forEach((g, i) => lanzar(g, { primera: true, retraso: 0.25 + i * 0.13 }))
        globos.forEach((g) => mecer(g, { conCuerda: escritorio ? g.dataset.capa === "medio" : true }))

        accionesRef.current = {
          reducido: false,
          relanzar: (g) => gsap.delayedCall(azar(1.5, 3), () => {
            rearmar(g)
            lanzar(g)
          }),
        }

        // ---------- Scroll: al bajar, salen volando hacia arriba (más rápido los cercanos) ----------
        capas.forEach((capa, i) => {
          gsap.to(capa, {
            y: () => -alto() * VUELO_SCROLL[ORDEN_CAPAS[i]],
            ease: "none",
            scrollTrigger: { trigger: hero, start: 0, end: "bottom top", scrub: 0.6, invalidateOnRefresh: true },
          })
        })

        // ---------- Ratón: los globos se apartan al acercarse (solo escritorio) ----------
        let raton = null
        const apartables = escritorio
          ? globos.filter((g) => CAPAS[g.dataset.capa].clic).map((g) => {
              const aparta = g.querySelector(".gv-aparta")
              const esMedio = g.dataset.capa === "medio"
              return {
                g,
                capa: g.parentElement,
                w: g.offsetWidth,
                radio: esMedio ? 170 : 110,
                fuerza: esMedio ? 75 : 36,
                irX: gsap.quickTo(aparta, "x", { duration: 0.8, ease: "power3" }),
                irY: gsap.quickTo(aparta, "y", { duration: 0.8, ease: "power3" }),
                apartado: false,
              }
            })
          : []

        const alMoverRaton = (e) => { raton = { x: e.clientX, y: e.clientY } }
        const alSalir = () => { raton = null }
        const apartar = () => {
          const caja = raiz.getBoundingClientRect()
          for (const a of apartables) {
            if (a.g.dataset.explotado === "1") continue
            let dx = 0
            let dy = 0
            if (raton) {
              const cx = caja.left + gsap.getProperty(a.g, "x") + a.w / 2
              const cy = caja.top + gsap.getProperty(a.capa, "y") + gsap.getProperty(a.g, "y") + a.w * CENTRO_CUERPO
              const distancia = Math.hypot(cx - raton.x, cy - raton.y) || 1
              if (distancia < a.radio) {
                const k = (1 - distancia / a.radio) * a.fuerza
                dx = ((cx - raton.x) / distancia) * k
                dy = ((cy - raton.y) / distancia) * k
              }
            }
            if (dx || dy) {
              a.irX(dx)
              a.irY(dy)
              a.apartado = true
            } else if (a.apartado) {
              a.irX(0)
              a.irY(0)
              a.apartado = false
            }
          }
        }
        if (apartables.length) {
          window.addEventListener("pointermove", alMoverRaton, { passive: true })
          document.documentElement.addEventListener("pointerleave", alSalir)
        }

        // ---------- Pausa cuando la portada no se ve ----------
        let enTicker = false
        const ticker = (activo) => {
          if (!apartables.length || activo === enTicker) return
          enTicker = activo
          if (activo) gsap.ticker.add(apartar)
          else gsap.ticker.remove(apartar)
        }
        const animables = [...globos, ...raiz.querySelectorAll(".gv-mece, .gv-cuerda")]
        ScrollTrigger.create({
          trigger: hero,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            gsap.getTweensOf(animables).forEach((t) => (self.isActive ? t.resume() : t.pause()))
            ticker(self.isActive)
          },
        })
        ticker(true)

        return () => {
          accionesRef.current = null
          ticker(false)
          window.removeEventListener("pointermove", alMoverRaton)
          document.documentElement.removeEventListener("pointerleave", alSalir)
        }
      }, raizRef)

      // Clic en un globo (fondo o medio): explota con confeti y luego vuelve a salir otro
      const raiz = raizRef.current
      const alHacerClic = contextSafe((e) => {
        const g = e.target.closest(".gv-globo")
        const acciones = accionesRef.current
        if (!g || !acciones || !CAPAS[g.dataset.capa].clic) return
        explotar(g, {
          reducido: acciones.reducido,
          alTerminar: () => {
            if (!acciones.reducido) gsap.killTweensOf(g)
            accionesRef.current?.relanzar(g)
          },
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
    <div className="gv-portada" ref={raizRef} aria-hidden="true">
      {ORDEN_CAPAS.map((capa) => (
        <div key={capa} className={`gv-capa gv-${capa}`}>
          {GLOBOS_PORTADA.filter((g) => g.capa === capa).map((g) => (
            <div
              key={g.id}
              className={`gv-globo${g.soloEscritorio ? " gv-solo-escritorio" : ""}`}
              data-capa={capa}
              style={{ "--w": `${g.ancho}px` }}
            >
              <div className="gv-aparta">
                <div className="gv-mece">
                  <Globo color={g.color} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export default GlobosPortada
