import { DropzoneFile } from '@/components/archivos/Dropzone'

export type ObtenerSolicitudType = {
  tipoPersona: string
  tipoInstitucion: string
  institucion: string
  idGobBo: string
  asunto: string
  correo: string
  observaciones: string
  archivoPrincipal: { nombre: string }
  adjuntos: Array<DropzoneFile>
  estado: string
  citeReferencial?: string
  cargo?: string
  remitente?: string
}

export type ListarParametrosItemType = {
  codigo: string
  nombre: string
}
