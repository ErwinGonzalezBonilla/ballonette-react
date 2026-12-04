import { desplazarA } from "../../animacion/desplazar"

// Lleva a una sección de la portada, aunque estemos en otra página
export function irASeccion(id, navigate, pathname) {
  if (pathname !== "/") {
    navigate("/")
    // Espera a que la portada se monte antes de desplazarse
    setTimeout(() => desplazarA(id), 200)
  } else {
    desplazarA(id)
  }
}
