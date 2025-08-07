import { optionType } from '@/components/form'
import {
  OrganismoEstado,
  RegionalEstado,
} from '../../unidades/types/unidadOrganizacionalCRUDType'
import { EstadoUsuarioCargoEnum } from '../../usuarios/types/cargoType'

//CRUD de Cargos
export interface CargoCRUDType {
  id: string
  nombre: string
  numeroAsignacion: string
  tipo: string
  modalidad: string
  idRegional: string
  nombreRegional: string
  colorRegional?: string
  idOrganismo: string
  nombreOrganismo: string
  estadoOrganismo: OrganismoEstado
  estado: string
  estadoRegional: RegionalEstado
  designaciones: Array<{
    nombre: string
    tipo: string
    estado: EstadoUsuarioCargoEnum
  }>
}
export interface CrearEditarCargoCRUDType {
  id?: string
  nombre: string
  numeroAsignacion: string
  tipo: string
  modalidad: string
  idRegional: optionType
  idOrganismo: optionType | null
}
export interface RegionalType {
  id: string
  nombre: string
}
export interface OrganismoType {
  id: string
  nombre: string
}
