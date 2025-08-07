import { optionType } from '@/components/form'
import { TipoFechaEnum } from '../types'

export const tipoFechaOptions: optionType[] = [
  {
    key: 'fecha-simple',
    label: 'Fecha simple',
    value: TipoFechaEnum.FECHA_SIMPLE,
  },
  {
    key: 'fecha-simple-con-horas',
    label: 'Fecha simple con horas',
    value: TipoFechaEnum.FECHA_SIMPLE_CON_HORAS,
  },
  {
    key: 'rango-fechas',
    label: 'Rango de fechas',
    value: TipoFechaEnum.RANGO_FECHAS,
  },
  {
    key: 'rango-fechas-con-horas',
    label: 'Rango de fechas con horas',
    value: TipoFechaEnum.RANGO_FECHAS_CON_HORAS,
  },
]
