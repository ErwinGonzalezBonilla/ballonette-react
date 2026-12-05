import { useId } from "react"

// Globo realista en SVG: degradado radial, brillo, nudo y cuerda.
// Proporción 100 × 230: el cuerpo ocupa la parte de arriba y la cuerda cuelga debajo.
// El tamaño lo da el CSS (variable --w del contenedor).
function Globo({ color }) {
  // useId puede traer caracteres no válidos en url(#…): se dejan solo letras, números, _ y -
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const degradado = `gv-g-${id}`

  return (
    <svg className="gv-svg" viewBox="0 0 100 230" focusable="false">
      <defs>
        <radialGradient id={degradado} cx="0.34" cy="0.3" r="0.78">
          {color.metal ? (
            <>
              <stop offset="0" stopColor="#FFFDF5" />
              <stop offset="0.2" stopColor={color.luz} />
              <stop offset="0.52" stopColor={color.base} />
              <stop offset="0.85" stopColor={color.sombra} />
              <stop offset="1" stopColor={color.base} />
            </>
          ) : (
            <>
              <stop offset="0" stopColor={color.luz} />
              <stop offset="0.48" stopColor={color.base} />
              <stop offset="1" stopColor={color.sombra} />
            </>
          )}
        </radialGradient>
      </defs>

      {/* Cuerda: se balancea desde el nudo */}
      <path
        className="gv-cuerda"
        d="M50 127 C 41 148, 59 168, 50 188 S 43 214, 51 229"
        fill="none"
        stroke={color.sombra}
        strokeOpacity="0.55"
        strokeWidth="1.4"
      />
      {/* Cuerpo */}
      <path
        className="gv-cuerpo"
        d="M50 4 C 80 4 96 30 96 59 C 96 93 72 117 50 121 C 28 117 4 93 4 59 C 4 30 20 4 50 4 Z"
        fill={`url(#${degradado})`}
      />
      {/* Nudo */}
      <path d="M44.5 128 L50 119.5 L55.5 128 Z" fill={color.sombra} />
      {/* Brillo */}
      <ellipse cx="31" cy="35" rx="7.5" ry="16" fill="#fff" opacity="0.55" transform="rotate(-28 31 35)" />
      <ellipse cx="70" cy="86" rx="4" ry="8" fill="#fff" opacity="0.18" transform="rotate(-30 70 86)" />
    </svg>
  )
}

export default Globo
