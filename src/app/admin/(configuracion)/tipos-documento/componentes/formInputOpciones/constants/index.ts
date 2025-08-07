import { optionType } from '@/components/form'
import { TipoOpcionesEnum } from '../types'

export const tipoOpcionesOptions: optionType[] = [
  {
    key: 'seleccion-unica',
    label: 'Selección única',
    value: TipoOpcionesEnum.SELECCION_UNICA,
  },
  {
    key: 'seleccion-multiple',
    label: 'Selección múltiple',
    value: TipoOpcionesEnum.SELECCION_MULTIPLE,
  },
]
