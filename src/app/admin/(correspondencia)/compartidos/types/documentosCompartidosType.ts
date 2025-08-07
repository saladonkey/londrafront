import { UsuarioAsignacionCompartidoType } from '@/types/compartirTypes'

export type DocHRcompartidosType = {
  id: string
  cite: string
  estado: string
  asunto?: string
  tipo?: string
  compartidoPor: UsuarioAsignacionCompartidoType
  clasificacion?: string
  fechaCreacion: string
}
