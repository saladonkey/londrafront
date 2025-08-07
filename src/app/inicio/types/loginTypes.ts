// Form Login

import { EstadoUsuarioCargoEnum } from '@/app/admin/(administracion)/usuarios/types/cargoType'
import { TipoEntidadEnum } from '@/config/Constantes'

export interface LoginType {
  usuario: string
  contrasena: string
}

export interface idRolType {
  idRol: string
  bandejaPrincipal?: string
}

/// Usuario que iniciar sesión

export interface PropiedadesType {
  icono?: string
  descripcion?: string
  orden: number
  invisible?: boolean
}

export type SubModuloType = {
  id: string
  label: string
  url: string
  nombre: string
  propiedades: PropiedadesType
  estado: string
}

export type ModuloType = {
  id: string
  label: string
  url: string
  nombre: string
  propiedades: PropiedadesType
  estado: string
  subModulo: SubModuloType[]
}

export interface RoleType {
  idRol: string
  rol: string
  nombre: string
  modulos: ModuloType[]
  datosAcceso: { participante: ParticipanteInfo | null }
  bandejaPrincipal?: string
}

export interface PersonaType {
  nombres: string
  primerApellido: string
  segundoApellido: string
  tipoDocumento: string
  nroDocumento: string
  fechaNacimiento: string
  genero: string
}

export interface UsuarioType {
  access_token: string
  id: string
  usuario: string
  ciudadania_digital: boolean
  estado: string
  roles: RoleType[]
  persona: PersonaType
  idRol: string
  correoElectronico: string
  bandejaPrincipal?: string
  cargos?: {
    totalTitulares: number
    totalInterinos: number
    estadoAsignacionTitular: EstadoUsuarioCargoEnum
    estadoAsignacionInterino?: EstadoUsuarioCargoEnum
    titular: string // idCargo
    interino?: string // idCargo
    fechaFinalizacionInterino?: string
  }
  tipoEntidad?: TipoEntidadEnum | null
  entidad?: EntidadType
  urlFotoPerfil?: string
  fotoPerfil?: string
  preferencias?: PreferenciasType | null
}

export interface EntidadType {
  nombre: string
  sigla: string
  tipo: TipoEntidadEnum
}

export interface PoliticaType {
  sujeto: string
  objeto: string
  accion: string
}

export enum ParamTipoParticipanteHR {
  GESTOR_CORRESPONDENCIA = 'GESTOR_CORRESPONDENCIA',
  VENTANILLA = 'VENTANILLA',
  CARGO = 'CARGO',
  USUARIO = 'USUARIO',
  ENTIDAD = 'ENTIDAD',
  UNIDAD = 'UNIDAD',
}

export type DatosParticipante = {
  tipo: ParamTipoParticipanteHR
  idTipo: string
  nombreTipo: string
  tipoAsignacionCargo: 'TITULAR' | 'INTERINO'
}

export type ParticipanteInfo = {
  tipo: ParamTipoParticipanteHR
  datosParticipante: DatosParticipante[]
}

export type MenuRolItem = {
  id: string
  name: string
  icono?: string
  iconoSvg?: string
  titulos: MenuTitulos
  tipo: 'ROL' | 'MENU' | 'SEPARADOR' | 'LABEL'
  seleccionado?: boolean
  fontWeight?: boolean
  onClick?: () => void
}

export type ParticipanteSeleccionadoItem = {
  id: string
  tipo: ParamTipoParticipanteHR
  interino?: boolean
}

export enum ParamModoVistaPresentacion {
  CARD = 'CARD',
  LIST = 'LIST',
}

export type MenuTitulos = {
  tituloPrincipal?: string
  tituloSecundario?: string
  tituloTercero?: {
    label: string
    dot: { color: string } | null
  } | null
}

export class PreferenciasType {
  tema?: string // light | dark
  colorContraste?: string // blue | orange | teal | red | purple | green
  modoVistaTabla?: string // CARD | LISTA
  rotacionAutomaticaCard?: boolean
}
