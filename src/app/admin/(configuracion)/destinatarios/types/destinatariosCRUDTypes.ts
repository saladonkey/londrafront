import { TipoPersonaEnum } from '@/app/admin/(correspondencia)/(ventanilla)/recepcionar/ui/formulario-solicitud-fisica'
import { optionType } from '@/components/form'

export interface DestinatarioCRUDType {
  id: string
  nombre: string
  idEntidadGobBo: string
  nombreEntidad: string
  cargo: string
  direccion: string
  estado: string
  tipo: TipoPersonaEnum
  habilitadoEnNido: boolean
}

export interface CrearEditarDestinatarioCRUDType {
  id?: string
  nombre: string
  entidadGoBo?: optionType
  entidad?: string
  cargo?: string
  direccion?: string
  tipoPersona: TipoPersonaEnum | ''
  habilitadoEnNido: boolean
}

export interface ListaDestinatarioType {
  cargo: string
  direccion: string
  id: string
  idEntidadGobBo: string
  nombre: string
  nombreEntidad: string
}
