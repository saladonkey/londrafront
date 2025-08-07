import { optionType } from '@/components/form'
import { RegionalEstado } from '../../unidades/types/unidadOrganizacionalCRUDType'
import { EstadoOrganismoEnum } from '../../usuarios/types/cargoType'

export interface VentanillaCRUDType {
  region: any
  id: string
  nombre: string
  direccion: string
  idOrganismo: string
  idRegional: string
  regional?: RegionalType
  organismo: OrganismoType
  estado: string
}

export interface CrearEditarVentanillaCRUDType {
  id?: string
  nombre: string
  direccion: string
  idOrganismo: optionType | null
  idRegional: optionType | null
}
export interface RegionalType {
  id: string
  region: string
  nombre: string
  color: string
  estado: RegionalEstado
}
export interface OrganismoType {
  regional: RegionalType
  id: string
  organ: string
  nombre: string
  estado: EstadoOrganismoEnum
}
