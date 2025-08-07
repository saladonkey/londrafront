import { optionType } from '@/components/form'
import { TipoListaEnum } from '../types'

export const tipoOpcionesOptions: optionType[] = [
  {
    key: 'seleccion-simple',
    label: 'Selección simple',
    value: TipoListaEnum.SELECCION_SIMPLE,
  },
  {
    key: 'seleccion-multiple',
    label: 'Selección múltiple',
    value: TipoListaEnum.SELECCION_MULTIPLE,
  },
]
