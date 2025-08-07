import {
  OrientacionPaginaEnum,
  TamanioPaginaEnum,
} from '@/app/admin/(configuracion)/tipos-documento/constants'

export type ComponenteInfo = {
  id: string
  etiqueta: string // ItemName
  nombre: string
  icono: string
  descripcion: string
  unico: boolean
  valorInicial?: { tipo: string; valor: unknown }
  valorEjemplo?: { tipo: string; valor: unknown }
  configInicial?: object
  _disabled?: boolean
}

export type ConfigPaginaJSON = {
  orientacion: OrientacionPaginaEnum
  tamanio: TamanioPaginaEnum
  margenSuperior: number
  margenInferior: number
  margenIzquierdo: number
  margenDerecho: number
}

export type PlantillaInfo = {
  id: string
  tipo: string
  nombre: string
  sigla: string
  validezLegal: string
  multiplesPara: boolean
  estado: string
  componentesPlantilla: Array<ComponentePlantillaInfo>
  configPagina: ConfigPaginaJSON
}

export type PlantillaItem = {
  id: string
  tipo: string
  nombre: string
  sigla: string
  validezLegal: string
  validezLegalCodigo: string
  multiplesPara: boolean
  estado: string
}

export type ComponentePlantillaInfo = {
  id: string
  config: object
  posicion: number
  componente: ComponenteInfo
}

export type PlantillaForm = {
  plantilla: PlantillaInfo | ''
}

export enum EstadoPlantilla {
  PUBLICADO = 'PUBLICADO',
  DESPUBLICADO = 'DESPUBLICADO',
  BORRADOR = 'BORRADOR',
}
