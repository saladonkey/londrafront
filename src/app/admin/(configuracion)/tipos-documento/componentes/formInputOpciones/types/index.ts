export type FormInputOpcionesValorType = {
  opcionSeleccionada: Array<string>
}

export type FormInputOpcionesConfigType = {
  label?: string
  requerido: boolean
  horizontal: boolean
  tipo: TipoOpcionesEnum
  opciones: Array<string>
}

export enum TipoOpcionesEnum {
  SELECCION_UNICA = 'SELECCION_UNICA', //       Selección única
  SELECCION_MULTIPLE = 'SELECCION_MULTIPLE', // Seleccion múltiple
}
