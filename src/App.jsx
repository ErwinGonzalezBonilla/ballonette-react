import { useRef } from "react"
import { Routes, Route, Outlet, useLocation } from "react-router-dom"

import Cabecera from "./components/inicio/Cabecera"
import Portada from "./components/inicio/Portada"
import GaleriaInicio from "./components/inicio/GaleriaInicio"
import ComoFunciona from "./components/inicio/ComoFunciona"
import ServiciosInicio from "./components/inicio/ServiciosInicio"
import AdicionalesInicio from "./components/inicio/AdicionalesInicio"
import Tamanos from "./components/inicio/Tamanos"
import Nosotros from "./components/inicio/Nosotros"
import Contacto from "./components/inicio/Contacto"
import PanelRedes from "./components/inicio/PanelRedes"
import Pie from "./components/inicio/Pie"

import Galeria from "./pages/Galeria"
import Login from "./pages/Login"
import Admin from "./pages/Admin"
import ProtectedRoute from "./components/ProtectedRoute"
import BalloonBot from "./components/chatbot/BalloonBot"
import SuaveScroll from "./animacion/SuaveScroll"
import { gsap } from "./animacion/gsap"
import { useAnimacion } from "./animacion/useAnimacion"

function Inicio() {
  return (
    <main>
      <Portada />
      <GaleriaInicio />
      <ComoFunciona />
      <ServiciosInicio />
      <AdicionalesInicio />
      <Tamanos />
      <Nosotros />
      <Contacto />
      <PanelRedes />
    </main>
  )
}

// Parte pública de la web: cabecera fija FUERA del contenido con scroll suave
function SitioPublico() {
  const paginaRef = useRef(null)
  const { pathname } = useLocation()

  // Transición suave al cambiar de página (no en la primera carga: ahí manda la portada)
  const rutaAnterior = useRef(pathname)
  useAnimacion(
    () => {
      if (rutaAnterior.current === pathname) return
      rutaAnterior.current = pathname
      gsap.from(paginaRef.current, { opacity: 0, y: 24, duration: 0.7, ease: "power2.out", clearProps: "opacity,transform" })
    },
    { scope: paginaRef, dependencies: [pathname] },
  )

  return (
    <>
      <Cabecera />
      <SuaveScroll>
        <div ref={paginaRef}>
          <Outlet />
        </div>
        <Pie />
      </SuaveScroll>
    </>
  )
}

function App() {
  return (
    <>
      <Routes>
        <Route element={<SitioPublico />}>
          <Route path="/" element={<Inicio />} />

          {/* Galerías por categoría (fotos subidas desde el panel admin) */}
          <Route
            path="/galeria/:categoria"
            element={
              <main className="contenedor" style={{ padding: "3rem 0 5rem" }}>
                <Galeria />
              </main>
            }
          />
        </Route>

        <Route path="/admin/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <Admin />
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* Balloonbot disponible en toda la web (fijo: fuera del smooth-wrapper) */}
      <BalloonBot />
    </>
  )
}

export default App
