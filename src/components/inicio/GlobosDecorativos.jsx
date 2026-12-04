// Globos decorativos de la portada: solo adorno (aria-hidden), detrás del texto.
// La animación la pone Portada.jsx; en móvil se ocultan por CSS.
const GLOBOS = [
  { color: "var(--rosa)", clase: "globo--1", velocidad: 1.1 },
  { color: "var(--oro)", clase: "globo--2", velocidad: 0.6 },
  { color: "var(--frambuesa)", clase: "globo--3", velocidad: 1.5 },
  { color: "var(--oro-claro)", clase: "globo--4", velocidad: 0.8 },
  { color: "var(--rosa)", clase: "globo--5", velocidad: 1.3 },
]

function Globo({ color }) {
  return (
    <svg viewBox="0 0 60 92" focusable="false">
      <path d="M30 2C14.5 2 4 14.6 4 30.5 4 48 17 62 30 65c13-3 26-17 26-34.5C56 14.6 45.5 2 30 2z" fill={color} />
      <path d="M26.5 64.5 30 70l3.5-5.5z" fill={color} />
      <ellipse cx="20" cy="21" rx="5" ry="10" fill="#fff" opacity=".35" transform="rotate(-24 20 21)" />
      <path d="M30 70c-4 6 4 11 0 21" fill="none" stroke={color} strokeWidth="1.2" />
    </svg>
  )
}

function GlobosDecorativos() {
  return (
    <div className="globos" aria-hidden="true">
      {GLOBOS.map((g) => (
        <div className={`globo ${g.clase}`} data-velocidad={g.velocidad} key={g.clase}>
          <Globo color={g.color} />
        </div>
      ))}
    </div>
  )
}

export default GlobosDecorativos
