export interface DetalleDocumentoAprobado {
  nombreCompleto: string
  cargo: string
  aprobado: boolean
  tipoDocumento: string
  nroDocumento: string
  fechaAprobacion?: string
  validezLegal?: string
}

export interface DatosAprobacionDocumento {
  validezLegal: string
  cite: string
  nombreDocumento: string
  estadoDocumento: string
  datosVerificacion: DetalleDocumentoAprobado[]
}
