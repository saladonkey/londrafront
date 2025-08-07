export type FormInputFechaValorType = {
  fecha?: string //       YYYY-MM-DD
  hora?: string //        HH:mm
  fechaInicio?: string // YYYY-MM-DD
  horaInicio?: string //  HH:mm
  fechaFin?: string //    YYYY-MM-DD
  horaFin?: string //     HH:mm
}

export type FormInputFechaConfigType = {
  label?: string
  labelHora?: string
  labelFechaInicio?: string
  labelHoraInicio?: string
  labelFechaFin?: string
  labelHoraFin?: string
  requerido: boolean
  tipo: TipoFechaEnum
  ancho?: number // 1 2 3 4
}

export enum TipoFechaEnum {
  FECHA_SIMPLE = 'FECHA_SIMPLE', //                     Fecha simple
  FECHA_SIMPLE_CON_HORAS = 'FECHA_SIMPLE_CON_HORAS', // Fecha simple con horas
  RANGO_FECHAS = 'RANGO_FECHAS', //                     Rango de fechas
  RANGO_FECHAS_CON_HORAS = 'RANGO_FECHAS_CON_HORAS', // Rango de fechas con horas
}
