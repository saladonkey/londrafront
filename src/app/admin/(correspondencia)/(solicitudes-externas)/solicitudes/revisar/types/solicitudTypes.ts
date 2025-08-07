import { DropzoneFile } from '@/components/archivos/Dropzone'
import { TipoSolicitandeEnum } from '../../crear-solicitud/types/solicitudesCRUDTypes'

export type SolicitudType = {
  idSolicitud: string

  asunto: string
  observaciones?: string

  solicitante: TipoSolicitandeEnum

  institucion: string
  remitente: string
  cargo: string
  citeReferencial: string
  correo: string

  adjuntos: DropzoneFile[]

  respuestaSolicitud: {
    id: string
    nombre: string
    url: string
    tamanioBytes: number
    tipo: string
  }[]

  archivoPrincipal: {
    nombre: string
    tamanioBytes: number
    url: string
  }

  citeHojaRuta?: string
}
