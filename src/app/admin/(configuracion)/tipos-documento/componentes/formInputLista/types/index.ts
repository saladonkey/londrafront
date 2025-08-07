export type FormInputListaValorType = {
  opcionSeleccionada: Array<string>
}

export type FormInputListaConfigType = {
  label?: string
  requerido: boolean
  tipo: TipoListaEnum
  opciones: Array<string>
}

export enum TipoListaEnum {
  SELECCION_SIMPLE = 'SELECCION_SIMPLE', //     Selección simple
  SELECCION_MULTIPLE = 'SELECCION_MULTIPLE', // Selección mútiple
}
