import { EstadoDocumento } from '@/app/admin/(configuracion)/tipos-documento/constants'

export type SeguimientoDocumentoResponse = {
  documento: SeguimientoDocumentoType
  participantes: SeguimientoParticipanteType[]
  seguimiento: ItemSeguimientoType[]
  tieneSeguimientoExterno: boolean
  datosSeguimientoExterno?: ItemDatosSeguimientoDocExternoType[]
}

export type SeguimientoDocumentoType = {
  id: string
  asunto: string
  cite: string
  validezLegal: 'CIUDADANIA_DIGITAL' | 'FIRMA_DIGITAL'
  estado: EstadoDocumento
}

export type SeguimientoParticipanteType = {
  id: string
  nombre: string
  titulo?: string
  genero?: string
  srcFoto?: string
  estado: string
  fechaFirmaAprobacion: string | undefined
}

export type ItemSeguimientoType = {
  accion: string
  icono: string
  color: string
  fechaAccion: string
  nombres: string
  genero: string
  cargo?: string
  tipoParticipacion: string
  props: {
    position: string
  }
  visible: true
  observaciones?: string
  estado: 'PENDIENTE' | 'RECHAZADO' | 'APROBADO'
  urlFotoPerfil?: string
}

export type ItemDatosSeguimientoDocExternoType = {
  iconoAccion: string
  fecha: string
  accion: string
  nombrePersona: string
  nombreEntidad: string
  mensaje: string
}
