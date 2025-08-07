export enum tipoPermisosDerivacion {
  UNIDAD = 'UNIDAD',
  CARGO = 'CARGO',
  VENTANILLA = 'VENTANILLA',
  GESTOR_CORRESPONDENCIA = 'GESTOR_CORRESPONDENCIA',
  VENTANILLA_DIGITAL = 'VENTANILLA_DIGITAL',
}

export enum tipoPermisosDerivacionEnumValue {
  UNIDADES = 'U',
  CARGOS = 'C',
  VENTANILLA = 'V',
  GESTOR_CORRESPONDENCIA = 'GC',
  VENTANILLA_DIGITAL = 'VD',
}

export interface ItemPermisosDerivacionType {
  id: string
  nombre: string
  datoAdicional: string
}

export interface ResumenPermisosDerivacionType {
  value: tipoPermisosDerivacion
  label: string
  icon: string
  permisosAsignados: ItemPermisosDerivacionType[]
}

export interface permisosDerivacionCRUDType {
  label: string //id
  value: string //nombre
  datoAdicional?: string
  tipo?: string
  checked?: boolean
  className?: string
  expanded?: boolean
  children?: permisosDerivacionCRUDType[]
}

export interface guardarPermisosDerivacion {
  origenId: string
  origenTipo: tipoPermisosDerivacion
  destino: Array<string> // idDEstino-tipoDEstino Ej. 1-USUARIOS
}
