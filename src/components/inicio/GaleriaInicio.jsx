import { useEffect, useRef, useState } from "react"
import { createPortal, flushSync } from "react-dom"
import { gsap, Flip, useGSAP, CONDICIONES } from "../globos/gsap"
import rosaDorado from "../../assets/images/destacadas/rosa-dorado-40.webp"
import babyAzul from "../../assets/images/destacadas/babyshower-azul.webp"
import arcoRojo from "../../assets/images/destacadas/arco-rojo-cumple.webp"
import corazones from "../../assets/images/destacadas/corazones-sorpresa.webp"

// Tres columnas con fotos completas (sin recortes).
// El orden está pensado para que las columnas terminen a la misma altura.
const COLUMNAS = [
  [
    { src: "/assets/web/cumple-28.webp", alt: "Número 28 de globos blancos y dorados con ramo de corazones", etiqueta: "Cumpleaños 28" },
    { src: "/assets/web/ramo-rosas-rojas.webp", alt: "Ramo de rosas rojas con mariposa dorada", etiqueta: "Ramos" },
    { src: babyAzul, alt: "Baby shower azul con osito gigante y caballito", etiqueta: "Baby shower" },
    { src: corazones, alt: "Globos de corazón rojos y ramo de rosas sobre un coche", etiqueta: "Sorpresas" },
  ],
  [
    { src: "/assets/web/cumple-tematico.webp", alt: "Cumpleaños temático de videojuegos con globos azules, verdes y negros", etiqueta: "Cumpleaños temático" },
    { src: "/assets/web/babyshower-rosa.webp", alt: "Baby shower en rosa, azul y blanco con osito y cubos BABY", etiqueta: "Baby shower" },
    { src: "/assets/web/marcas.webp", alt: "Columnas de globos rojos y dorados con regalo de marca y tarta", etiqueta: "Marcas" },
  ],
  [
    { src: "/assets/web/katherine-rosas.webp", alt: "Katherine Gonzalez con un ramo de rosas rojas y rosas y globos de corazón", etiqueta: "Ramos y globos" },
    { src: "/assets/web/halloween.webp", alt: "Columna de globos de Halloween con calabazas y arañas en una recepción", etiqueta: "Halloween" },
    { src: rosaDorado, alt: "Arco rosa y dorado para un 40 cumpleaños", etiqueta: "Cumpleaños 40" },
    { src: arcoRojo, alt: "Aro de globos rojos con cartel Happy Birthday", etiqueta: "Cumpleaños" },
  ],
]

// Todas las fotos en una lista, para pasar de una a otra en el visor
const FOTOS = COLUMNAS.flat()
const indice = new Map(FOTOS.map((foto, i) => [foto, i]))

// Tamaño de la foto en el visor: lo más grande posible sin salirse de la pantalla
function medidaVisor(ancho, alto) {
  const k = Math.min((window.innerWidth * 0.9) / ancho, (window.innerHeight * 0.8) / alto, 1.5)
  return { w: Math.round(ancho * k), h: Math.round(alto * k) }
}

// Medidas reales de una foto (si aún no se ha cargado, se carga antes)
function medidasFoto(i) {
  const img = document.querySelector(`[data-flip-id="gal-${i}"] img`)
  if (img?.naturalWidth) return Promise.resolve({ ancho: img.naturalWidth, alto: img.naturalHeight })
  return new Promise((resolver) => {
    const nueva = new Image()
    nueva.onload = () => resolver({ ancho: nueva.naturalWidth, alto: nueva.naturalHeight })
    nueva.onerror = () => resolver({ ancho: 4, alto: 5 })
    nueva.src = FOTOS[i].src
  })
}

function GaleriaInicio() {
  const seccionRef = useRef(null)
  const visorRef = useRef(null)
  const acciones = useRef({}) // abrir / cerrar / mover, creadas dentro de useGSAP
  const [activa, setActiva] = useState(null) // { i, w, h } de la foto abierta en el visor

  useGSAP(
    (_ctx, contextSafe) => {
      const seccion = seccionRef.current
      const estado = { reducido: false, ocupado: false, origen: null }

      const mm = gsap.matchMedia()
      mm.add(CONDICIONES, (ctx) => {
        const { escritorio, reducido } = ctx.conditions
        estado.reducido = !!reducido
        if (reducido) return // con movimiento reducido, las fotos se ven tal cual
        seccion.classList.add("gal-cine")

        const columnas = gsap.utils.toArray(".mosaico__col", seccion)
        // En escritorio, la columna central se desliza a otra velocidad (profundidad)
        if (escritorio && columnas[1]) {
          gsap.fromTo(columnas[1], { y: 45 }, {
            y: -45,
            ease: "none",
            scrollTrigger: { trigger: seccion.querySelector(".mosaico"), start: "top bottom", end: "bottom top", scrub: true },
          })
        }

        columnas.forEach((columna, c) => {
          gsap.utils.toArray("figure", columna).forEach((figura) => {
            const img = figura.querySelector("img")
            const base = escritorio ? 1.14 : 1 // margen para el parallax interior

            // Al entrar: un telón se levanta y la foto se asienta desde un zoom (en cascada por columna)
            gsap.timeline({
              delay: escritorio ? c * 0.12 : 0,
              scrollTrigger: { trigger: figura, start: "top 90%", toggleActions: "play none none reverse" },
            })
              .fromTo(figura.querySelector(".gal-telon"), { scaleY: 1 }, { scaleY: 0, transformOrigin: "50% 0%", duration: 1.1, ease: "expo.inOut" })
              .fromTo(img, { scale: base * 1.35 }, { scale: base, duration: 1.7, ease: "expo.out" }, 0.12)
              .fromTo(figura.querySelector("figcaption"), { y: 14 }, { y: 0, duration: 0.8, ease: "power3.out" }, 0.6)

            // Parallax interior: la foto se desplaza dentro de su marco al hacer scroll
            if (escritorio) {
              gsap.fromTo(img, { yPercent: -5.5 }, {
                yPercent: 5.5,
                ease: "none",
                scrollTrigger: { trigger: figura, start: "top bottom", end: "bottom top", scrub: true },
              })
            }
          })
        })

        return () => seccion.classList.remove("gal-cine")
      })

      // ---------- Visor: la foto vuela desde la galería hasta el centro de la pantalla ----------
      const partes = () => {
        const visor = visorRef.current
        return { visor, fondo: visor.querySelector(".gal-visor__fondo"), img: visor.querySelector(".gal-visor__img"), ui: visor.querySelectorAll(".gal-visor__ui") }
      }

      acciones.current.abrir = contextSafe(async (i, figura, boton) => {
        if (estado.ocupado) return
        estado.ocupado = true
        estado.origen = boton
        const { ancho, alto } = await medidasFoto(i)
        const desde = Flip.getState(figura)
        flushSync(() => setActiva({ i, ...medidaVisor(ancho, alto) }))
        const { visor, fondo, img, ui } = partes()
        visor.querySelector(".gal-visor__cerrar").focus({ preventScroll: true })
        if (estado.reducido) {
          estado.ocupado = false
          return
        }
        gsap.fromTo(fondo, { opacity: 0 }, { opacity: 1, duration: 0.55, ease: "power2.out" })
        Flip.from(desde, { targets: img, duration: 0.85, ease: "expo.inOut", onComplete: () => (estado.ocupado = false) })
        gsap.fromTo(ui, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, delay: 0.55, stagger: 0.05, ease: "power2.out" })
      })

      acciones.current.cerrar = contextSafe(() => {
        if (!visorRef.current || estado.ocupado) return
        const terminar = () => {
          flushSync(() => setActiva(null))
          estado.origen?.focus({ preventScroll: true })
          estado.ocupado = false
        }
        if (estado.reducido) return terminar()
        estado.ocupado = true
        const { fondo, img, ui } = partes()
        const destino = seccion.querySelector(`[data-flip-id="${img.dataset.flipId}"]`)
        const r = destino.getBoundingClientRect()
        const visible = r.bottom > 0 && r.top < window.innerHeight
        gsap.to(ui, { opacity: 0, duration: 0.2 })
        gsap.to(fondo, { opacity: 0, duration: 0.6, delay: 0.15, ease: "power2.inOut" })
        // vuelve a su sitio en la galería si se ve; si no, se aleja y se desvanece
        if (visible) Flip.fit(img, destino, { duration: 0.75, ease: "expo.inOut", onComplete: terminar })
        else gsap.to(img, { scale: 0.85, opacity: 0, duration: 0.45, ease: "power2.in", onComplete: terminar })
      })

      acciones.current.mover = contextSafe(async (paso) => {
        if (!visorRef.current || estado.ocupado) return
        estado.ocupado = true
        const actual = Number(partes().img.dataset.flipId.slice(4))
        const i = (actual + paso + FOTOS.length) % FOTOS.length
        const medidas = medidasFoto(i)
        const sale = estado.reducido ? null : gsap.to(partes().img, { xPercent: -14 * paso, opacity: 0, duration: 0.28, ease: "power2.in" })
        const [{ ancho, alto }] = await Promise.all([medidas, sale])
        flushSync(() => setActiva({ i, ...medidaVisor(ancho, alto) }))
        estado.origen = seccion.querySelector(`[data-flip-id="gal-${i}"] .gal-abrir`)
        if (estado.reducido) {
          estado.ocupado = false
          return
        }
        gsap.fromTo(partes().img, { xPercent: 14 * paso, opacity: 0 }, {
          xPercent: 0,
          opacity: 1,
          duration: 0.5,
          ease: "power3.out",
          onComplete: () => (estado.ocupado = false),
        })
      })

      return () => mm.revert()
    },
    { scope: seccionRef },
  )

  // Con el visor abierto: teclado (Esc, flechas, Tab dentro del visor) y sin desplazar la página
  const abierto = activa !== null
  useEffect(() => {
    if (!abierto) return
    const visor = visorRef.current
    const teclas = (e) => {
      if (e.key === "Escape") acciones.current.cerrar?.()
      else if (e.key === "ArrowRight") acciones.current.mover?.(1)
      else if (e.key === "ArrowLeft") acciones.current.mover?.(-1)
      else if (e.key === "Tab") {
        const botones = [...visor.querySelectorAll("button")]
        const i = botones.indexOf(document.activeElement)
        e.preventDefault()
        botones[(i + (e.shiftKey ? -1 : 1) + botones.length) % botones.length].focus()
      }
    }
    const quieto = (e) => e.preventDefault()
    document.addEventListener("keydown", teclas)
    visor.addEventListener("wheel", quieto, { passive: false })
    visor.addEventListener("touchmove", quieto, { passive: false })
    return () => {
      document.removeEventListener("keydown", teclas)
      visor.removeEventListener("wheel", quieto)
      visor.removeEventListener("touchmove", quieto)
    }
  }, [abierto])

  const foto = abierto ? FOTOS[activa.i] : null

  return (
    <section id="galeria" ref={seccionRef}>
      <div className="contenedor">
        <div className="cabecera">
          <div><span className="kicker">Nuestros montajes</span><h2 className="h-xl">Galería</h2></div>
          <p>Decoraciones así de hermosas, montadas por nuestro equipo en Madrid.</p>
        </div>
        <div className="mosaico">
          {COLUMNAS.map((columna, i) => (
            <div className="mosaico__col" key={i}>
              {columna.map((foto) => (
                <figure key={foto.alt} data-flip-id={`gal-${indice.get(foto)}`}>
                  <img src={foto.src} alt={foto.alt} loading="lazy" />
                  <figcaption>{foto.etiqueta}</figcaption>
                  <button
                    type="button"
                    className="gal-abrir"
                    aria-label={`Ampliar foto: ${foto.alt}`}
                    onClick={(e) => acciones.current.abrir?.(indice.get(foto), e.currentTarget.parentElement, e.currentTarget)}
                  />
                  <span className="gal-telon" aria-hidden="true" />
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>

      {abierto &&
        createPortal(
          <div className="gal-visor" ref={visorRef} role="dialog" aria-modal="true" aria-label={`Foto ampliada: ${foto.alt}`}>
            <div className="gal-visor__fondo" onClick={() => acciones.current.cerrar?.()} />
            <figure className="gal-visor__foto">
              <img
                className="gal-visor__img"
                src={foto.src}
                alt={foto.alt}
                data-flip-id={`gal-${activa.i}`}
                style={{ width: activa.w, height: activa.h }}
                onClick={() => acciones.current.cerrar?.()}
              />
              <figcaption className="gal-visor__ui">
                {foto.etiqueta} <span>{activa.i + 1} / {FOTOS.length}</span>
              </figcaption>
            </figure>
            <button type="button" className="gal-visor__ui gal-visor__cerrar" aria-label="Cerrar" onClick={() => acciones.current.cerrar?.()}>×</button>
            <button type="button" className="gal-visor__ui gal-visor__flecha gal-visor__ant" aria-label="Foto anterior" onClick={() => acciones.current.mover?.(-1)}>‹</button>
            <button type="button" className="gal-visor__ui gal-visor__flecha gal-visor__sig" aria-label="Foto siguiente" onClick={() => acciones.current.mover?.(1)}>›</button>
          </div>,
          document.body,
        )}
    </section>
  )
}

export default GaleriaInicio
