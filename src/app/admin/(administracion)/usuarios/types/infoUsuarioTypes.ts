import { DocInterinoItem } from '@/context/UsuarioProvider'

export type InfoDatosUsuario = {
  usuario: string
  estado: string
  estadoJustificacion: string
}

export type InfoDatosPersonales = {
  nroDocumento: string
  tipoDocumento: string
  fechaNacimiento: string | null
  genero: string
  nombres: string
  primerApellido: string
  segundoApellido: string
}

export type InfoDatosContacto = {
  correoElectronico: string
  telefono: string
}

export type InfoCargo = {
  rowId: string
  idUsuarioCargo: string
  idRegional: string
  idCargo: string
  citeDocumento?: DocInterinoItem | null // TODO cambiar por docInterino
  regional: string
  colorRegional: string
  cargo: string
  organismo: string
  fechaInicio: Date
  fechaFin: Date | null
  paramTipoAsignacion: string | null // TITULAR | INTERINO
  tipoAsignacion: string
  estado: string
}

export type InfoComision = {
  rowId: string
  idUsuarioComision: string
  idRegional: string
  idOrganismo: string
  regional: string
  organismo: string
  fechaInicio: string
  fechaFin: string
  estado: string
}

export type InfoRol = {
  rowId: string
  idUsuarioRol: string
  idRol: string
  rol: string
  idRegional?: string
  regional?: string
  idVentanilla?: string
  ventanilla?: string
  idGestor?: string
  gestor?: string
  idCargo?: string
  cargo?: string
  estado: string
}

export type InfoCiudadanoEntidad = {
  nombre: string
  sigla: string
}

export type InfoUsuario = {
  id: string // id_usuario
  datosUsuario: InfoDatosUsuario
  datosPersonales: InfoDatosPersonales
  datosContacto: InfoDatosContacto
  cargos: InfoCargo[]
  comisiones: InfoComision[]
  roles: InfoRol[]
  ciudadanoEntidad?: InfoCiudadanoEntidad
}
