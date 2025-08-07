import { ParamTipoParticipanteHR } from '@/app/inicio/types/loginTypes'

export interface DestinatarioItemType {
  tipo: ParamTipoParticipanteHR
  idTipo: string
  idUsuario?: string
  nombre: string
  titulo?: string
  cargoInterino: boolean
}
