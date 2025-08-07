import { optionType } from '@/components/form/FormInputDropdown'

export interface UnidadOrganizacionalCRUDType {
  id: string
  nombre: string
  idOrganismoPadre?: string
  sigla: string
  ubicacion?: string
  estado: string
  estadoRegional: RegionalEstado
  padre?: {
    id: string
    nombre: string
    sigla: string
  }
  idRegional?: string
  nombreRegional?: string
  colorRegional?: string
}

export interface UnidadType {
  id: string
  nombre?: string
  sigla?: string
}

export interface CrearEditarUnidadOrganizacionalType {
  id?: string
  nombre: string
  sigla: string
  idOrganismoPadre?: optionType | null
  estado?: string
  padre?: {
    id: string
    nombre: string
    sigla: string
  }
  idRegional?: optionType | null
  nombreRegional?: string
}

export enum OrganismoEstado {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
}
export enum RegionalEstado {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
}

export enum VentanillaEstado {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
}
