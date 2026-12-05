import { useRef, useState } from "react"
import { flushSync } from "react-dom"
import { openBalloonBot } from "../../utils/balloonbot"
import { gsap, useGSAP, CONDICIONES } from "../globos/gsap"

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

// ---------- Efecto "armar y desarmar": cada foto se divide en piezas ----------
const COLUMNAS = 4
const FILAS = 5
const PIEZAS = Array.from({ length: COLUMNAS * FILAS }, (_, i) => ({ c: i % COLUMNAS, f: Math.floor(i / COLUMNAS) }))

// Tres niveles por pieza, cada uno con su animación (así no se pisan):
//  .tm-pieza     → se arma al entrar en pantalla (scroll)
//  .tm-pieza-sal → se desarma al salir de pantalla (scroll)
//  .tm-pieza-img → se desarma y se vuelve a armar al cambiar de colores
function Piezas({ src }) {
  return (
    <span className="tm-piezas" aria-hidden="true">
      {PIEZAS.map(({ c, f }) => (
        <span key={`${c}-${f}`} className="tm-pieza" style={{ left: `${(c * 100) / COLUMNAS}%`, top: `${(f * 100) / FILAS}%` }}>
          <span className="tm-pieza-sal">
            <span
              className="tm-pieza-img"
              style={{
                backgroundImage: `url(${src})`,
                backgroundPosition: `${(c / (COLUMNAS - 1)) * 100}% ${(f / (FILAS - 1)) * 100}%`,
              }}
            />
          </span>
        </span>
      ))}
    </span>
  )
}

// Proporción real de cada foto (para encajar las piezas en la zona que ocupa con object-fit: contain)
const proporciones = new Map()
const cargarFoto = (url) =>
  new Promise((resolver) => {
    const absoluta = new URL(url, window.location.href).href
    if (proporciones.has(absoluta)) return resolver()
    const img = new Image()
    img.onload = () => {
      proporciones.set(absoluta, img.naturalWidth / img.naturalHeight)
      resolver()
    }
    img.onerror = () => resolver()
    img.src = url
  })

// Coloca la capa de piezas exactamente sobre la parte de la foto que se ve
function encajarPiezas(tarjeta) {
  const marco = tarjeta.querySelector(".tamano__foto")
  const img = marco.querySelector("img")
  const capa = marco.querySelector(".tm-piezas")
  const ancho = marco.clientWidth
  const alto = marco.clientHeight
  if (!ancho || !alto) return
  const proporcion = proporciones.get(img.src) || ancho / alto
  const w = proporcion < ancho / alto ? alto * proporcion : ancho
  const h = proporcion < ancho / alto ? alto : ancho / proporcion
  gsap.set(capa, { left: (ancho - w) / 2, top: (alto - h) / 2, width: w, height: h })
}

const azar = gsap.utils.random

function Tamanos() {
  const [estilo, setEstilo] = useState(ESTILOS[0].id)
  const seccionRef = useRef(null)
  const cambiarRef = useRef(null)
  const estiloRef = useRef(estilo)

  useGSAP(
    (_ctx, contextSafe) => {
      const seccion = seccionRef.current
      const tarjetas = gsap.utils.toArray(".tamano", seccion)
      const compartido = { activo: false, cambiando: false, marcar: () => {} }

      // Precarga de todas las fotos (también las del otro color) para medir y cambiar sin esperas
      const todas = ESTILOS.flatMap((e) => TAMANOS.map((t) => rutaFoto(e.id, t.foto)))
      Promise.all(todas.map(cargarFoto)).then(() => {
        if (compartido.activo) tarjetas.forEach(encajarPiezas)
      })

      const mm = gsap.matchMedia()
      mm.add(CONDICIONES, (ctx) => {
        const { escritorio, reducido } = ctx.conditions
        if (reducido) return // con movimiento reducido, las fotos se ven tal cual

        compartido.activo = true
        seccion.classList.add("tm-cine")
        const d = escritorio ? 1 : 0.6 // en móvil, recorridos más cortos

        const encajarTodas = () => tarjetas.forEach(encajarPiezas)
        encajarTodas()
        window.addEventListener("resize", encajarTodas)

        // Una foto está "armada" cuando todas sus piezas están en su sitio: entonces se
        // muestra la imagen real (nítida y sin juntas) y se ocultan las piezas
        const estados = tarjetas.map((tarjeta, i) => {
          const marco = tarjeta.querySelector(".tamano__foto")
          const estado = { entrada: null, salida: null }
          const marcar = () => {
            if (!estado.entrada || !estado.salida) return // aún creándose
            const armada = !compartido.cambiando && estado.entrada.progress() > 0.999 && estado.salida.progress() < 0.001
            tarjeta.classList.toggle("armada", armada)
          }

          // Al entrar: las piezas llegan girando desde abajo y encajan (en cascada por tarjeta).
          // Termina de armarse justo cuando la foto entera ya se ve en pantalla.
          estado.entrada = gsap.from(tarjeta.querySelectorAll(".tm-pieza"), {
            xPercent: () => azar(-260, 260) * d,
            yPercent: () => azar(120, 460) * d,
            rotation: () => azar(-120, 120),
            rotationY: () => azar(-90, 90),
            scale: () => azar(0.3, 0.85),
            opacity: 0,
            transformPerspective: 700,
            ease: "power3.out",
            stagger: { each: 0.04, from: "random" },
            scrollTrigger: {
              trigger: marco,
              start: `top ${98 - i * 4}%`,
              end: `bottom ${92 - i * 3}%`,
              scrub: 0.8,
              invalidateOnRefresh: true,
              onRefresh: () => marcar(),
            },
            onUpdate: () => marcar(),
            onComplete: () => marcar(),
            onReverseComplete: () => marcar(),
          })

          // Al salir por arriba: las piezas se separan y salen volando mientras la foto se va
          estado.salida = gsap.to(tarjeta.querySelectorAll(".tm-pieza-sal"), {
            xPercent: () => azar(-220, 220) * d,
            yPercent: () => -azar(160, 480) * d,
            rotation: () => azar(-140, 140),
            rotationX: () => azar(-90, 90),
            scale: () => azar(0.3, 0.8),
            opacity: 0,
            transformPerspective: 700,
            ease: "power2.in",
            stagger: { each: 0.04, from: "random" },
            scrollTrigger: {
              trigger: marco,
              start: "top 10%",
              end: "bottom 5%",
              scrub: 0.8,
              invalidateOnRefresh: true,
              onRefresh: () => marcar(),
            },
            onUpdate: () => marcar(),
            onComplete: () => marcar(),
            onReverseComplete: () => marcar(),
          })
          return marcar
        })
        compartido.marcar = () => estados.forEach((marcar) => marcar())
        compartido.marcar()

        return () => {
          compartido.activo = false
          compartido.cambiando = false
          compartido.marcar = () => {}
          window.removeEventListener("resize", encajarTodas)
          seccion.classList.remove("tm-cine")
          tarjetas.forEach((t) => t.classList.remove("armada"))
        }
      })

      // ---------- Cambio de colores: las fotos se desarman y se arman con el nuevo color ----------
      const armarNuevo = contextSafe(() => {
        const imgs = gsap.utils.toArray(".tm-pieza-img", seccion)
        tarjetas.forEach(encajarPiezas)
        gsap.fromTo(imgs, {
          xPercent: () => azar(-180, 180),
          yPercent: () => azar(-180, 180),
          rotation: () => azar(-180, 180),
          rotationY: () => azar(-120, 120),
          scale: () => azar(0.2, 0.6),
          opacity: 0,
          transformPerspective: 700,
        }, {
          xPercent: 0, yPercent: 0, rotation: 0, rotationY: 0, scale: 1, opacity: 1,
          duration: 0.95,
          ease: "power3.out",
          stagger: { each: 0.012, from: "random" },
          onComplete: () => {
            compartido.cambiando = false
            compartido.marcar()
          },
        })
      })

      cambiarRef.current = contextSafe((id) => {
        if (id === estiloRef.current || compartido.cambiando) return
        estiloRef.current = id
        if (!compartido.activo) {
          setEstilo(id) // movimiento reducido: cambio directo
          return
        }
        compartido.cambiando = true
        compartido.marcar() // se ocultan las fotos reales y se ven las piezas
        const precarga = Promise.all(TAMANOS.map((t) => cargarFoto(rutaFoto(id, t.foto))))
        gsap.to(gsap.utils.toArray(".tm-pieza-img", seccion), {
          xPercent: () => azar(-200, 200),
          yPercent: () => azar(-200, 200),
          rotation: () => azar(-180, 180),
          rotationY: () => azar(-120, 120),
          scale: () => azar(0.2, 0.6),
          opacity: 0,
          transformPerspective: 700,
          duration: 0.55,
          ease: "power2.in",
          stagger: { each: 0.01, from: "random" },
          onComplete: () => {
            precarga.then(() => {
              flushSync(() => setEstilo(id))
              armarNuevo()
            })
          },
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
                <img src={rutaFoto(estilo, t.foto)} alt={`Ejemplo de ${t.nombre.toLowerCase()} de globos con medidas`} loading="lazy" />
                <Piezas src={rutaFoto(estilo, t.foto)} />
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
