import { useRef } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import Redes from "./Redes"
import GlobosDecorativos from "./GlobosDecorativos"
import { irASeccion } from "./irASeccion"
import { openBalloonBot } from "../../utils/balloonbot"
import { gsap, ScrollTrigger, SplitText } from "../../animacion/gsap"
import { useAnimacion } from "../../animacion/useAnimacion"

function Portada() {
  const heroRef = useRef(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useAnimacion(
    ({ escritorio, movil }) => {
      const hero = heroRef.current
      const q = gsap.utils.selector(hero)
      const d = movil ? 0.6 : 1 // en móvil, recorridos más cortos
      const globos = q(".globo")

      // ---------- Entrada (una sola línea de tiempo) ----------
      // El titular tiene <br>, así que las líneas no dependen de la fuente:
      // se parte, se anima y se devuelve a su HTML original al terminar.
      const titular = SplitText.create(q("h1"), { type: "lines", mask: "lines" })

      const entrada = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => titular.revert(),
      })
      entrada
        .addLabel("foto", 0)
        .from(q(".hero__marco"), {
          clipPath: "inset(14% 10% 14% 10% round 6px)",
          duration: 1.6,
          ease: "power4.inOut",
          clearProps: "clipPath",
        }, "foto")
        .from(q(".hero__marco img"), { scale: 1.18, duration: 2.2, ease: "power2.out", clearProps: "scale" }, "foto")
        .addLabel("texto", 0.45)
        .from(q(".hero__nuevo, .hero__pre"), { y: 24 * d, opacity: 0, duration: 0.9, stagger: 0.1 }, "texto")
        .from(titular.lines, { yPercent: 110, duration: 1.15, stagger: 0.12, ease: "power4.out" }, "texto+=0.15")
        .from(q(".hero__eslogan"), { y: 22 * d, opacity: 0, duration: 0.9 }, "texto+=0.55")
        .from(q(".hero__acciones > *, .hero__redes"), { y: 20 * d, opacity: 0, duration: 0.8, stagger: 0.08 }, "texto+=0.7")

      if (globos.length) {
        entrada.from(globos, {
          opacity: 0,
          scale: 0.6,
          duration: 1.4,
          stagger: 0.12,
          ease: "back.out(1.4)",
        }, "texto+=0.2")
      }

      // ---------- Parallax suave al hacer scroll ----------
      const alScroll = { trigger: hero, start: 0, end: "bottom top", scrub: escritorio ? 0.6 : true }
      gsap.to(q(".hero__foto"), { yPercent: escritorio ? 12 : 6, opacity: 0.35, ease: "none", scrollTrigger: alScroll })
      if (escritorio) {
        gsap.to(q(".hero__txt"), { yPercent: -8, ease: "none", scrollTrigger: { ...alScroll } })
      }

      if (!escritorio || !globos.length) return

      // Cada globo sube a su propia velocidad (profundidad)
      globos.forEach((globo) => {
        const velocidad = Number(globo.dataset.velocidad) || 1
        gsap.to(globo, { y: -160 * velocidad, ease: "none", scrollTrigger: { ...alScroll } })
      })

      // Flotación continua, pausada cuando la portada no se ve
      const flotar = globos.map((globo, i) =>
        gsap.to(globo.firstElementChild, {
          y: gsap.utils.random(-26, -14),
          rotation: gsap.utils.random(-5, 5),
          duration: gsap.utils.random(3, 4.6),
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 1.2 + i * 0.25,
        }),
      )
      ScrollTrigger.create({
        trigger: hero,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => flotar.forEach((t) => (self.isActive ? t.resume() : t.pause())),
      })
    },
    { scope: heroRef },
  )

  return (
    <section className="hero" id="inicio" aria-label="Ballonette Eventos" ref={heroRef}>
      <GlobosDecorativos />
      <div className="contenedor hero__in">
        <div className="hero__foto">
          <div className="hero__marco">
            <img
              src="/assets/web/portada.webp"
              alt="Katherine Gonzalez junto a un arco de globos rosas y dorados con el logo de Ballonette Eventos"
              fetchPriority="high"
            />
          </div>
        </div>

        <div className="hero__txt">
          <button type="button" className="hero__nuevo" onClick={() => openBalloonBot()}>
            <b>Nuevo</b> Tu presupuesto con Balloonbot →
          </button>
          <p className="hero__pre">Decoración de eventos en Madrid</p>
          <h1>Creamos<br />momentos</h1>
          <p className="hero__eslogan">que se quedan <span>en el corazón.</span></p>
          <div className="hero__acciones">
            <button type="button" className="btn btn--rosa" onClick={() => openBalloonBot()}>🎈 Planifica tu evento</button>
            <button type="button" className="btn btn--borde" onClick={() => irASeccion("galeria", navigate, pathname)}>Ver galería</button>
          </div>
          <div className="hero__redes">
            Síguenos
            <Redes />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Portada
