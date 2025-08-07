import { optionType } from '@/components/form'
import { TipoTextoEnum } from '../types'

export const tipoTextoOptions: optionType[] = [
  {
    key: 'texto',
    label: 'Texto',
    value: TipoTextoEnum.TEXTO,
  },
  {
    key: 'texto-alfanumerico',
    label: 'Texto alfanumérico',
    value: TipoTextoEnum.TEXTO_ALFANUMERICO,
  },
  {
    key: 'numero',
    label: 'Número',
    value: TipoTextoEnum.NUMERO,
  },
  {
    key: 'numero-con-decimal',
    label: 'Número con decimal',
    value: TipoTextoEnum.NUMERO_CON_DECIMAL,
  },
  {
    key: 'hora',
    label: 'Hora',
    value: TipoTextoEnum.HORA,
  },
  {
    key: 'correo-electronico',
    label: 'Correo electrónico',
    value: TipoTextoEnum.CORREO_ELECTRONICO,
  },
]
