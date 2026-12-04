import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { desplazarA } from "../animacion/desplazar"

// Al cambiar de página se empieza arriba del todo (la transición la pone App.jsx)
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    desplazarA(0, { instantaneo: true })
  }, [pathname])

  return null
}

export default ScrollToTop
