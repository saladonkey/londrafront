export type ClasificacionItem = {
  codigo: string
  nombre: string
}

export type ClasificacionValorType = {
  item?: ClasificacionItem
}

export type ClasificacionParamsType = {
  opciones: Array<ClasificacionItem>
}

export type ClasificacionConfigType = {
  requerido: boolean
  ocultarEnPdf: boolean
}
