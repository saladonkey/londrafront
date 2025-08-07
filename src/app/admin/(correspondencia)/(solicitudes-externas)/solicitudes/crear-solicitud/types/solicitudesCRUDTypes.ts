import { optionType } from '@/components/form'

export enum TipoSolicitandeEnum {
  PERSONA_NATURAL = 'PERSONA_NATURAL',
  ENTIDAD_PRIVADA = 'ENTIDAD_PRIVADA',
  ENTIDAD_PUBLICA = 'ENTIDAD_PUBLICA',
}

export type CrearEditarSolicitudType = {
  idSolicitud?: string

  solicitante: TipoSolicitandeEnum
  asunto: string
  observaciones?: string

  institucion?: string
  remitente?: string
  cargo?: string
  citeReferencial?: string
  correo?: string

  archivos: string // JSON.stringify(DropzoneFile[])

  idDerivacion: optionType | undefined
}
