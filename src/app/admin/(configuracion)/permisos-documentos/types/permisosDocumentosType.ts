export enum tipoPermisosDocumentos {
  UNIDAD = 'UNIDAD',
  USUARIOS = 'USUARIO',
  VENTANILLA = 'VENTANILLA',
  GESTOR_CORRESPONDENCIA = 'GESTOR_CORRESPONDENCIA',
  VENTANILLA_DIGITAL = 'VENTANILLA_DIGITAL',
}

export enum tipoPermisosDocumentosEnumValue {
  UNIDADES = 'U',
  USUARIOS = 'F',
  CARGO = 'C',
  VENTANILLA = 'V',
  GESTOR_CORRESPONDENCIA = 'GC',
  VENTANILLA_DIGITAL = 'VD',
}

export interface ResumenPermisosDocumentosType {
  value: tipoPermisosDocumentos
  label: string
  icon: string
  permisosAsignados: {
    nombre: string
    datoAdicional: string
    detalleDocumento: DetalleDocumento[]
  }[]
}

export interface permisosDocumentosCRUDType {
  label: string //id
  value: string //nombre
  datoAdicional?: string
  tipo?: string
  checked?: boolean
  className?: string
  expanded?: boolean
  children?: permisosDocumentosCRUDType[]
  detalleDocumentos: DetalleDocumento[]
}

export interface guardarPermisosDocumentos {
  origenId: string
  origenTipo: tipoPermisosDocumentos
  destino: guardarPermisosDocumentosType[]
}

export interface DetalleDocumento {
  id: string
  idDestino: string
  tipoDestino: string
  detallesPermiso: DetallesPermiso[]
}

export interface DetallesPermiso {
  idPlantilla: string
  idDocumentos: Array<string>
}

export interface guardarPermisosDocumentosType {
  destino: string
  tipoDocumentos: string[]
  detallesPermiso: guardarDetallesPermisoType[]
}
export interface guardarDetallesPermisoType {
  idPlantilla: string
  idDocumentos: string[]
}

export interface plantillasType {
  // TODO: NO SE USA
  id: string
  nombre: string
  tipo: string
  sigla: string
  version: number
  validezLegal: string
  multiplesPara: boolean
  estado: string
}
