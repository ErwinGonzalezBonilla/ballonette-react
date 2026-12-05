import { useId } from "react"
import { ANCHO, ALTO, SUELO, ESCENAS, PALETAS, puntaFlecha, rutaCurva } from "./escenas"

// Clases que anima Tamanos.jsx (cada nivel tiene una sola animación, así no se pisan):
//  .tg-sal   → un racimo de globos sale volando al irse la tarjeta (scroll)
//  .tg-entra → el globo aparece al entrar la tarjeta (scroll)
//  .tg-globo → el globo se desinfla y se vuelve a hinchar al cambiar de colores
// Sin JavaScript o con movimiento reducido, la escena se ve ya armada.

const ALTO_LINEA = 21

function Rotulo({ x, y, w, lineas, flecha, color }) {
  const h = 16 + lineas.length * ALTO_LINEA
  return (
    <>
      <g className="tg-caja-rotulo">
        <rect x={x} y={y} width={w} height={h} rx="12" fill={color} />
        <text className="tg-rotulo" textAnchor="middle">
          {lineas.map((linea, i) => (
            <tspan key={linea} x={x + w / 2} y={y + 8 + ALTO_LINEA * (i + 0.78)}>{linea}</tspan>
          ))}
        </text>
      </g>
      {flecha && (
        <>
          <path className="tg-flecha" d={rutaCurva(flecha)} />
          <path className="tg-flecha tg-punta" d={puntaFlecha(flecha)} />
        </>
      )}
    </>
  )
}

function Escena({ foto, estilo, etiqueta }) {
  const escena = ESCENAS[foto]
  const paleta = PALETAS[estilo]
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const url = (nombre) => `url(#${id}-${nombre})`
  const { arriba, texto: textoAlto } = escena.alto
  const medioAlto = (arriba + 675) / 2
  const ped = escena.pedestal

  return (
    <svg className="tg-escena" viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label={etiqueta}>
      <defs>
        <linearGradient id={`${id}-pared`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ECD3C6" />
          <stop offset="1" stopColor="#DCBDAE" />
        </linearGradient>
        <linearGradient id={`${id}-suelo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#CF9A68" />
          <stop offset="1" stopColor="#E2B486" />
        </linearGradient>
        <linearGradient id={`${id}-panel`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFF6F0" />
          <stop offset="1" stopColor="#EAD5CA" />
        </linearGradient>
        <linearGradient id={`${id}-pedestal`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E4DBD6" />
          <stop offset="0.45" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D3C7C1" />
        </linearGradient>
        <radialGradient id={`${id}-luz`}>
          <stop offset="0" stopColor={paleta.led} stopOpacity="0.55" />
          <stop offset="1" stopColor={paleta.led} stopOpacity="0" />
        </radialGradient>
        {paleta.globos.map((g, i) => (
          <radialGradient key={i} id={`${id}-g${i}`} cx="0.36" cy="0.32" r="0.78" fx="0.32" fy="0.26">
            {g.metal ? (
              <>
                <stop offset="0" stopColor="#FFFFFF" />
                <stop offset="0.14" stopColor={g.luz} />
                <stop offset="0.5" stopColor={g.base} />
                <stop offset="1" stopColor={g.sombra} />
              </>
            ) : (
              <>
                <stop offset="0" stopColor={g.luz} />
                <stop offset="0.5" stopColor={g.base} />
                <stop offset="1" stopColor={g.sombra} />
              </>
            )}
          </radialGradient>
        ))}
        <clipPath id={`${id}-sobre-suelo`}>
          <rect x="0" y="0" width={ANCHO} height={SUELO + 1} />
        </clipPath>
      </defs>

      {/* Fondo fijo: pared y suelo de madera */}
      <rect width={ANCHO} height={SUELO} fill={url("pared")} />
      <rect y={SUELO} width={ANCHO} height={ALTO - SUELO} fill={url("suelo")} />
      <rect y={SUELO - 4} width={ANCHO} height="6" fill="#D2B2A3" />
      <path d={`M0 ${SUELO + 34} H${ANCHO} M0 ${SUELO + 78} H${ANCHO} M0 ${SUELO + 130} H${ANCHO}`} stroke="rgba(110,60,25,.13)" strokeWidth="2" />

      {/* Base: paneles, luces y pedestal */}
      <g className="tg-base-sal">
        <g clipPath={url("sobre-suelo")}>
          {escena.paneles.map((d) => (
            <g key={d} className="tg-panel">
              <path d={d} transform="translate(9 0)" fill="rgba(110,60,45,.16)" />
              <path d={d} fill={url("panel")} />
            </g>
          ))}
        </g>
        <ellipse className="tg-luz" cx={escena.caja + 22} cy={SUELO - 10} rx="120" ry="80" fill={url("luz")} />
        <path className="tg-cinta tg-cinta-brillo" d={escena.cinta} stroke={paleta.led} />
        <path className="tg-cinta" d={escena.cinta} stroke="#FFF2FD" />
      </g>

      {/* Globos */}
      <g className="tg-globos">
        {escena.racimos.map((racimo) => (
          <g key={racimo.id} className="tg-sal">
            {racimo.globos.map((g, i) => (
              <g key={i} transform={`translate(${g.x} ${g.y})`}>
                <g className="tg-entra" data-s={g.s}>
                  {/* los pequeños, de color liso: el degradado no se aprecia y cuesta más pintarlo */}
                  <circle className="tg-globo" r={g.r} fill={g.r < 11 ? paleta.globos[g.c].base : url(`g${g.c}`)} />
                </g>
              </g>
            ))}
          </g>
        ))}
      </g>

      <g className="tg-base-sal">
        <g className="tg-pedestal">
          <path d={`M${ped - 48} 520 V700 A48 11 0 0 0 ${ped + 48} 700 V520 Z`} fill={url("pedestal")} />
          <ellipse cx={ped} cy="520" rx="48" ry="11" fill="#FFFDFC" stroke="#E3D8D2" />
        </g>
        <g className="tg-caja">
          <rect x={escena.caja} y="652" width="44" height="30" rx="5" fill="#1F1A1D" />
          <path d={`M${escena.caja + 9} 662 h4 m6 0 h4 m6 0 h4 M${escena.caja + 9} 671 h4 m6 0 h4 m6 0 h4`} stroke={paleta.led} strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>

      {/* Rótulos, flechas y medidas */}
      <g className="tg-rot-sal">
        <g className="tg-titulo">
          <rect x={300 - escena.anchoTitulo / 2} y="20" width={escena.anchoTitulo} height="56" rx="14" fill={paleta.titulo} />
          <text className="tg-titular" x="300" y="59" textAnchor="middle">{escena.titulo}</text>
        </g>
        <g className="tg-titulo">
          <rect x="172" y="84" width="256" height="62" rx="14" fill="#FDF1EA" />
          <text className="tg-subtitulo" textAnchor="middle">
            <tspan x="300" y="110">{escena.sub[0]}</tspan>
            <tspan x="300" y="134">{escena.sub[1]}</tspan>
          </text>
        </g>

        {escena.rotulos.map((r) => (
          <Rotulo key={r.lineas[0]} {...r} color={paleta.rotulo} />
        ))}

        <path className="tg-cota" d={`M40 ${arriba} V675`} />
        <path className="tg-cota tg-cota-fin" d={`M32 ${arriba + 12} L40 ${arriba} L48 ${arriba + 12} M32 663 L40 675 L48 663`} />
        <g className="tg-cota-txt">
          <rect x="8" y={medioAlto - 17} width="64" height="34" rx="8" />
          <text x="40" y={medioAlto + 7} textAnchor="middle">{textoAlto}</text>
        </g>
        <path className="tg-cota" d="M30 772 H570" />
        <path className="tg-cota tg-cota-fin" d="M42 764 L30 772 L42 780 M558 764 L570 772 L558 780" />
        <g className="tg-cota-txt">
          <rect x="262" y="755" width="76" height="34" rx="8" />
          <text x="300" y="779" textAnchor="middle">{escena.ancho}</text>
        </g>
      </g>
    </svg>
  )
}

export default Escena
