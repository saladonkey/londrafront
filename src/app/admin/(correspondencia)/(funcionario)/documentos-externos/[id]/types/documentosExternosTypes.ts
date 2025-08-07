export type DocumentoExternoConValores = {
  id: string
  datosConsulta: {
    id: string
    asunto: string
    cite: string
    fecha: string
    idDocumentoExterno: string // 'plantillas-1'
  }
  datosDocumento: {
    docInfo: {
      base64: string
      referencias: Array<{
        id: string
        cite: string
        asunto: string
        idDocumentoExterno: string // 'plantillas-1'
      }>
      referenciasExternas: []
      adjuntos: Array<{
        id: string
        nombreOriginal: string
        nombreFisico: string
      }>
      firmasDocumento: Array<{
        nombrePersona: string
        validezLegal: string
        firmado: boolean
        fechaAprobacion: string
      }>
    }
  }
}
