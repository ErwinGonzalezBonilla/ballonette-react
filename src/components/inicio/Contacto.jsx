import { useRef } from "react"
import { WHATSAPP } from "./datos"
import { openBalloonBot } from "../../utils/balloonbot"
import { useRevelarSeccion } from "../../animacion/useRevelarSeccion"
import { gsap } from "../../animacion/gsap"

function Contacto() {
  const seccionRef = useRef(null)
  useRevelarSeccion(seccionRef, {
    elementos: ".contacto > div:first-child > p, .contacto__acciones > *",
    extra: (q, { escritorio, movil }) => {
      const chat = q(".chat-vista")[0]
      gsap
        .timeline({ scrollTrigger: { trigger: chat, start: "top 85%", once: true } })
        .from(chat, { opacity: 0, y: movil ? 40 : 80, rotation: movil ? 0 : 2, duration: 1.2 })
        .from(chat.children, { opacity: 0, y: 14, duration: 0.6, stagger: 0.28, ease: "power2.out" }, "-=0.6")
      if (escritorio) {
        gsap.fromTo(chat, { yPercent: 8 }, {
          yPercent: -8,
          ease: "none",
          scrollTrigger: { trigger: seccionRef.current, start: "top bottom", end: "bottom top", scrub: 0.8 },
        })
      }
    },
  })
  return (
    <section ref={seccionRef} id="contacto">
      <div className="contenedor contacto">
        <div>
          <span className="kicker">Reserva tu fecha</span>
          <h2 className="h-xl">¿Hablamos de tu evento?</h2>
          <p>
            Balloonbot te pregunta lo justo y te enseña opciones con foto. Después, Katherine te confirma la
            disponibilidad y cierra contigo los detalles.
          </p>
          <div className="contacto__acciones">
            <button type="button" className="btn btn--rosa" onClick={() => openBalloonBot()}>🎈 Hablar con Balloonbot</button>
            <a className="btn btn--borde" href={WHATSAPP} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
          </div>
        </div>

        {/* Vista previa decorativa del chat */}
        <div className="chat-vista" aria-hidden="true">
          <div className="chat-vista__cab"><span>🎈</span>Balloonbot</div>
          <div className="msg b">¡Hola! Soy Balloonbot 🎈 ¿Qué estás celebrando y cómo te llamas?</div>
          <div className="chips"><span>Cumpleaños</span><span>Baby shower</span><span>Boda</span><span>Empresa</span></div>
          <div className="msg u">El cumple de mi hija Lucía, soy Ana</div>
          <div className="msg b">¡Qué ilusión, Ana! ¿Para qué fecha sería, en qué zona y cuántos invitados?</div>
        </div>
      </div>
    </section>
  )
}

export default Contacto
