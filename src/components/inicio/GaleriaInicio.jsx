import { useRef } from "react"
import rosaDorado from "../../assets/images/destacadas/rosa-dorado-40.webp"
import babyAzul from "../../assets/images/destacadas/babyshower-azul.webp"
import arcoRojo from "../../assets/images/destacadas/arco-rojo-cumple.webp"
import corazones from "../../assets/images/destacadas/corazones-sorpresa.webp"
import { useRevelarSeccion } from "../../animacion/useRevelarSeccion"
import { gsap } from "../../animacion/gsap"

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

function GaleriaInicio() {
  const seccionRef = useRef(null)
  useRevelarSeccion(seccionRef, {
    elementos: ".mosaico figure",
    extra: (q, { escritorio }) => {
      if (!escritorio) return
      gsap.fromTo(q(".mosaico__col:nth-child(2)"), { y: 50 }, {
        y: -50,
        ease: "none",
        scrollTrigger: { trigger: q(".mosaico")[0], start: "top bottom", end: "bottom top", scrub: 0.8 },
      })
    },
  })
  return (
    <section ref={seccionRef} id="galeria">
      <div className="contenedor">
        <div className="cabecera">
          <div><span className="kicker">Nuestros montajes</span><h2 className="h-xl">Galería</h2></div>
          <p>Decoraciones así de hermosas, montadas por nuestro equipo en Madrid.</p>
        </div>
        <div className="mosaico">
          {COLUMNAS.map((columna, i) => (
            <div className="mosaico__col" key={i}>
              {columna.map((foto) => (
                <figure key={foto.alt}>
                  <img src={foto.src} alt={foto.alt} loading="lazy" />
                  <figcaption>{foto.etiqueta}</figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default GaleriaInicio
