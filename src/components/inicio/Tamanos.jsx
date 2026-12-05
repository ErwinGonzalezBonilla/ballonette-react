import { useRef, useState } from "react"
import { flushSync } from "react-dom"
import { openBalloonBot } from "../../utils/balloonbot"
import { gsap, useGSAP, CONDICIONES } from "../globos/gsap"
import Escena from "./tamanos/Escena"

const TAMANOS = [
  { nombre: "Medio arco", meta: "Compacto", medida: "2,5 × 2 m", foto: "arco_medio", texto: "Ideal para espacios pequeños y celebraciones en casa." },
  { nombre: "Arco completo", meta: "El más pedido", medida: "3 × 2,5 m", foto: "arco_grande", texto: "Perfecto para la mesa principal: la tarta y las fotos." },
  { nombre: "Doble arco", meta: "Gran impacto", medida: "3,5 × 3 m", foto: "doble_arco", texto: "Escenografía completa para eventos grandes." },
]

// Mismos tamaños en dos combinaciones de color (fotos en public/assets/catalogo)
const ESTILOS = [
  { id: "cumple_nina", nombre: "Rosa y dorado" },
  { id: "cumple_nino", nombre: "Azul y verde" },
]

const rutaFoto = (estilo, foto) => `/assets/catalogo/${estilo}-${foto}.webp`

const azar = gsap.utils.random

function Tamanos() {
  const [estilo, setEstilo] = useState(ESTILOS[0].id)
  const seccionRef = useRef(null)
  const cambiarRef = useRef(null)
  const estiloRef = useRef(estilo)

  useGSAP(
    (_ctx, contextSafe) => {
      const seccion = seccionRef.current
      const estado = { activo: false, cambiando: false }
      const origen = { svgOrigin: "0 0" } // cada globo está dibujado alrededor de (0, 0)

      const mm = gsap.matchMedia()
      mm.add(CONDICIONES, (ctx) => {
        const { escritorio, reducido } = ctx.conditions
        if (reducido) return // con movimiento reducido, la escena se ve ya armada
        estado.activo = true

        gsap.utils.toArray(".tg-escena", seccion).forEach((escena, i) => {
          const q = gsap.utils.selector(escena)
          const desfase = escritorio ? i * 4 : 0 // en escritorio, en cascada de izquierda a derecha

          // Al entrar: el panel sube del suelo, llega el pedestal, los globos se hinchan
          // uno a uno formando el arco, se encienden las luces y se dibujan rótulos y medidas.
          // Termina justo cuando la escena ya se ve entera.
          gsap.timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: { trigger: escena, start: `top ${96 - desfase}%`, end: `center ${62 - desfase}%`, scrub: 0.8 },
          })
            .from(q(".tg-panel"), { y: 430, duration: 1, stagger: 0.2 }, 0)
            .from(q(".tg-pedestal"), { x: 300, opacity: 0, duration: 0.9 }, 0.5)
            .from(q(".tg-entra"), {
              ...origen,
              scale: 0,
              duration: 0.45,
              ease: "back.out(2.4)",
              stagger: (_i, el) => +el.dataset.s * 2.1, // desde la base del arco hacia arriba
            }, 0.9)
            .from(q(".tg-caja"), { y: 40, opacity: 0, duration: 0.35 }, 2.3)
            .from(q(".tg-luz"), { opacity: 0, duration: 0.6, ease: "power1.inOut" }, 2.5)
            .from(q(".tg-cinta"), { drawSVG: 0, duration: 1, ease: "power1.inOut" }, 2.5)
            .from(q(".tg-titulo"), { y: -70, opacity: 0, duration: 0.6, stagger: 0.12 }, 2.9)
            .from(q(".tg-caja-rotulo"), {
              scale: 0.3,
              opacity: 0,
              transformOrigin: "50% 50%",
              duration: 0.45,
              ease: "back.out(2)",
              stagger: 0.12,
            }, 3.1)
            .from(q(".tg-flecha:not(.tg-punta)"), { drawSVG: 0, duration: 0.45, stagger: 0.12, ease: "power1.inOut" }, 3.35)
            .from(q(".tg-punta"), { opacity: 0, duration: 0.12, stagger: 0.12 }, 3.75)
            .from(q(".tg-cota:not(.tg-cota-fin)"), { drawSVG: "50% 50%", duration: 0.6, ease: "power2.inOut" }, 3.3)
            .from(q(".tg-cota-fin, .tg-cota-txt"), { opacity: 0, duration: 0.3 }, 3.8)

          // Al irse por arriba: los globos salen volando en racimos, los rótulos se apagan
          // y el panel y el pedestal se hunden
          gsap.timeline({
            scrollTrigger: { trigger: escena, start: "top 12%", end: "bottom 5%", scrub: 0.8 },
          })
            .to(q(".tg-sal"), {
              // por racimos y sin opacidad (mover cientos de elementos SVG a la vez es caro):
              // salen del marco por arriba y la escena los recorta
              y: () => -azar(720, 980),
              x: () => azar(-120, 120),
              rotation: () => azar(-28, 28),
              transformOrigin: "50% 100%",
              ease: "power2.in",
              duration: 1,
              stagger: { amount: 0.45, from: "random" },
            }, 0)
            .to(q(".tg-rot-sal"), { y: -50, opacity: 0, duration: 0.6, ease: "power1.in" }, 0)
            .to(q(".tg-base-sal"), { y: 60, opacity: 0, duration: 0.8, ease: "power1.in" }, 0.4)
        })

        return () => {
          estado.activo = false
          estado.cambiando = false
        }
      })

      // Cambio de colores: los globos se desinflan, cambian de color y se vuelven a hinchar
      cambiarRef.current = contextSafe((id) => {
        if (id === estiloRef.current || estado.cambiando) return
        estiloRef.current = id
        if (!estado.activo) {
          setEstilo(id) // movimiento reducido: cambio directo
          return
        }
        estado.cambiando = true
        const globos = gsap.utils.toArray(".tg-globo", seccion)
        gsap.to(globos, {
          ...origen,
          scale: 0,
          duration: 0.3,
          ease: "back.in(1.8)",
          stagger: { amount: 0.35, from: "random" },
          onComplete: contextSafe(() => {
            flushSync(() => setEstilo(id))
            gsap.to(globos, {
              ...origen,
              scale: 1,
              duration: 0.55,
              ease: "back.out(2.4)",
              stagger: { amount: 0.55, from: "random" },
              onComplete: () => (estado.cambiando = false),
            })
          }),
        })
      })

      return () => mm.revert()
    },
    { scope: seccionRef },
  )

  return (
    <section className="clara" id="tamanos" ref={seccionRef}>
      <div className="contenedor">
        <div className="cabecera">
          <div><span className="kicker">Elige tu formato</span><h2 className="h-xl">Tamaños</h2></div>
          <p>Tres formatos con panel de fondo, pedestal para la tarta y luces LED. Los adaptamos a tu temática y tus colores.</p>
        </div>
        <div className="tamanos-estilos" role="group" aria-label="Ver colores de ejemplo">
          {ESTILOS.map((e) => (
            <button
              key={e.id}
              type="button"
              className={estilo === e.id ? "activo" : ""}
              aria-pressed={estilo === e.id}
              onClick={() => cambiarRef.current?.(e.id)}
            >
              {e.nombre}
            </button>
          ))}
        </div>
        <div className="tamanos">
          {TAMANOS.map((t) => (
            <article className="tamano" key={t.nombre}>
              <a className="tamano__foto" href={rutaFoto(estilo, t.foto)} target="_blank" rel="noopener noreferrer" title="Ver en grande">
                <Escena foto={t.foto} estilo={estilo} etiqueta={`Ejemplo de ${t.nombre.toLowerCase()} de globos con medidas`} />
              </a>
              <div className="tamano__meta"><span>{t.meta}</span><span>{t.medida}</span></div>
              <h3>{t.nombre}</h3>
              <p>{t.texto}</p>
              <button type="button" className="flecha" onClick={() => openBalloonBot(`Me interesa el ${t.nombre.toLowerCase()}`)}>
                Pedir presupuesto →
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Tamanos
