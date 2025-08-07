export interface DocumentoType {
  id: string
  cite: string
  estado: string
  asunto: string
  tipo: string
  clasificacion?: string
  fechaCreacion: string
  fechaModificacion: string
  hojaRuta: HojaRutaType
  tipoParticipacion: string
  archivoGenerado?: AdjuntosType
  adjuntos: AdjuntosType[]
  validezLegal: string
  accionesPermitidas: {
    tabla: AccionTablaDocumento[]
  }
  puedeCompartir?: boolean
  cantidadUsuariosCompartidos?: number
  creadoPor?: {
    id: string
    nombreCompleto: string
    cargo: string
    genero: string
    srcFoto: string
  }
  tamanioMegaBytes?: number
}
export interface HojaRutaType {
  id: string
  asunto: string
  cite: string
  esCopia: boolean
  citeHojaRutaPadre: string | undefined
}
export interface AdjuntosType {
  id: string
  nombre?: string
  url: string
  idDocumento?: string
  nombreUUID?: string
  estado?: string
  tamanioBytes?: number
}

export interface ArchivoGenAdjType {
  generado: ArchivoAprobacionType
  adjuntos: ArchivoAprobacionType[]
}

export interface ArchivoAprobacionType {
  id: string
  nombre: string
  url: string
  tamanioBytes: number | string
  estadoAprobacion?: string
  adjuntosFirmados?: boolean
}

export enum EstadoFirmaAprobDocumento {
  PENDIENTE = 'PENDIENTE',
  COMPLETADO = 'COMPLETADO',
}

export enum AccionPermitidaDoc {
  REVISAR = 'REVISAR',
  SEGUIMIENTO = 'SEGUIMIENTO',
  VER = 'VER',
  COMPARTIR = 'COMPARTIR',
}

export type AccionTablaDocumento =
  | AccionPermitidaDoc.REVISAR
  | AccionPermitidaDoc.SEGUIMIENTO
  | AccionPermitidaDoc.VER
  | AccionPermitidaDoc.COMPARTIR

export enum MensajeParticipacionDocumento {
  PARA_ASOCIACION = 'Acepté asociación a hoja de ruta',
  PARA = 'Revisé como PARA',
  VIA = 'Revisé como VÍA',
  DE = 'Revisé como DE',
  PROPIETARIO = 'Generé el documento',
}

export enum TipoParticipacionDocumento {
  PARA_ASOCIACION = 'PARA_ASOCIACION',
  PARA = 'PARA',
  VIA = 'VIA',
  DE = 'DE',
  PROPIETARIO = 'PROPIETARIO',
}

// ESTADOS DOCUMENTOS EXTERNOS
export enum SolicitudesExternasSalidaEstado {
  PENDIENTE = 'PENDIENTE',
  ENVIADO = 'ENVIADO',
  ACEPTADO = 'ACEPTADO',
  RECHAZADO = 'RECHAZADO',
}
