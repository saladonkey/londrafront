/// CRUD de regionales

export interface RegionalCRUDType {
  id: string
  nombre: string
  sigla: string
  color: string
  colorTema: colorType
  estadoGestor: string
  gestorCorrespondencia: GestorType
  gestorSalida: GestorType
  estado: string
}

export interface CrearEditarRegionalCRUDType {
  id?: string
  nombre: string
  sigla: string
  color: string
  colorTema: colorType
  estadoGestor: string
}

export interface GestorType {
  id: string
  estado: string
}
export interface colorType {
  id: string
  nombre: string
}
