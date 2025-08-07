import type { SegipPruebaType } from "test/e2e/playwright/types/ciudadanoSegipType"
export function obtenerCiudadano(): SegipPruebaType | undefined{
    const fs = require('fs')

  const usuariosSegipPrueba: Array<SegipPruebaType> = JSON.parse(
    fs.readFileSync(process.env.PATH_CIUDADANOS)
  )

  const indice = Math.floor(Math.random() * usuariosSegipPrueba.length)

  if (usuariosSegipPrueba.length == 0) {
    return 
  }

  const algunUsuario = usuariosSegipPrueba.filter(
    (value) => value.Observacion == null
  )[indice]

  if (!algunUsuario) {
    return
  }
  return algunUsuario
}