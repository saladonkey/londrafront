// CRUD de usuarios
import {
  EstadoAsignacionCargoEnum,
  EstadoCargoEnum,
  EstadoOrganismoEnum,
  TipoAsignacionCargo,
} from './cargoType'

// Crear usuario

export interface CrearPersonaType {
  nombres: string
  primerApellido: string
  segundoApellido: string
  nroDocumento: string
  tipoDocumento: string
  fechaNacimiento: string
  telefono: string
  genero: string
}

export interface CrearEditarUsuarioType {
  id?: string
  persona: CrearPersonaType
  ciudadaniaDigital: boolean
  roles: string[]
  estado: string
  correoElectronico: string
  asignacionesRoles: UsuarioRolAsignacionType[]
  usuarioCargoList: UsuarioCargoAsignacion[]
  tipoAsignacion?: string
}

export interface HistoricoComisionType {
  id: string
  idUsuario: string
  nombreOrganismo: string
  estado: string
  fechaInicio: string
  fechaFin: string
  accion?: string | null
  tipoAsignacion: string
}

export interface UsuarioCargoAsignacion {
  id?: string
  paramTipoAsignacion: {
    id: string
    codigo: TipoAsignacionCargo
    nombre: string
  }
  tipoAsignacion: string
  idCargo: string
  nombreOrganismo: string
  nombreCargo: string
  nombreRegional: string
  fechaInicio: string
  fechaFin: string | null
  accion: string | null
  estado: string
  indefinido: boolean
  idRegional: string
}

export interface UsuarioComisionAsignacion {
  id?: string
  idOrganismo: string
  nombreOrganismo: string
  nombreRegional: string
  fechaInicio: string
  fechaFin: string | null
  accion: string | null
  estado: string
  indefinido: boolean
  idRegional: string
}

export interface UsuarioRolAsignacionType {
  id?: string
  idRol: string
  rol: string
  estado: string
}

/// Tipo rol transversal

export interface RolType {
  id: string
  rol: string
  nombre: string
}

export interface UsuarioListaType {
  estado: string
  estadoJustificacion: string
  id: string
  nombre: string
  genero: string | null
  tipoDocumento: string
  nroDocumento: string
  fechaNacimiento: string
  roles: usuarioRolListaType[]
  cargos: usuarioCargoListaType[]
  comisiones: usuarioComisionListaType[]
  administradorEntidad: boolean
  urlFotoPerfil?: string
}

export interface usuarioRolListaType {
  idRol: string
  idUsuarioRol: string
  nombre: string
  asignaciones: {
    idAsignacion: string
    idTipoAsignacion: string
    tipoAsignacion: string
    nombre: string
  }[]
}

export interface usuarioCargoListaType {
  idUsuarioCargo: string
  idCargo: string
  tipoAsignacion: string
  nombre: string
  estado: EstadoAsignacionCargoEnum
  estadoCargo: EstadoCargoEnum
  fechaInicio: string
  fechaFin?: string
  organismo: {
    id: string
    nombre: string
    estado: EstadoOrganismoEnum
  }
}

export interface usuarioComisionListaType {
  idUsuarioComision: string
  idOrganismo: string
  organismo: string
}

export interface UsuarioInternoCRUDType {
  id: string
  correoElectronico: string
  estado: string
  roles: string[]
  persona: CrearPersonaType
  asignacionesRoles: UsuarioRolAsignacionType[]
  asignacionesCargos: UsuarioCargoAsignacion[]
  asignacionesComisiones: UsuarioComisionAsignacion[]
}
