import { RegionalEstado } from '@/app/admin/(administracion)/unidades/types/unidadOrganizacionalCRUDType'

export interface nodoType {
  id: string
  sigla: string
  nombre: string
  estado: string
  estadoRegional: RegionalEstado
  tieneVentanilla?: boolean
  dependencias?: nodoType[]
  color?: string
  permisoAgregar?: boolean
  permisoEditar?: boolean
  permisoActualizarEstado?: boolean
  padre?: nodoPadre
  idRegional: string
  nombreRegional: string
}
export interface colorType {
  id: string
  nombre: tem
}
export interface tem {
  id: string
  oscuro: string
  claro: string
}

export interface nodoPadre {
  id: string
  nombre: string
  sigla: string
}
