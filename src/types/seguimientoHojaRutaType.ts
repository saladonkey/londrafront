export interface itemSeguimientoHojaRuta {
  git: string // CREATE, COMMIT, MERGE
  id?: string
  nombre: string
  titulo: string
  proveido: string
  eventos: eventoItem[]
  documentos: documentoItem[]
  hojaRuta: hojaRuta
  hojaRutaPadre: hojaRuta | null
  hojaRutaAgrupada?: hojaRuta | null
  estado?: string | null
  fechaAtencion?: string | null
  fechaRecepcion?: string | null
  idDerivacionPadre?: string | null
  tieneAgrupaciones: boolean
  srcFoto?: string
  tipoParticipante?: string
  genero?: string | null
  idUsuario?: string | null
}

export interface documentoItem {
  id: string
  cite: string
}

export interface eventoItem {
  accion: string // RECEPECIONO, DERIVO, DERIVO_CON_COPIAS, CERRO, AGRUPO
  mensaje?: string
  fecha?: string
  nombre?: string | null
  titulo?: string | null
}

export interface hojaRuta {
  id: string
  cite: string
  tipo?: string
  asunto?: string
  citeHojaRutaPadre?: string
}
