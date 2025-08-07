import { DestinatarioItem } from '@/types/hojaRutaTypes'

export type FlujoAprobacionValorType = {
  de: Array<DestinatarioItem>
  via: Array<DestinatarioItem>
  para: Array<DestinatarioItem>
}

export type FlujoAprobacionConfigType = {
  de: boolean
  via: boolean
  para: boolean
}

// parámetros por tipo_participante { cargo_1_2: { de, via, para } }
export type FlujoAprobacionParamsType = {
  [key: string]: {
    de: Array<DestinatarioItem>
    via: Array<DestinatarioItem>
    para: Array<DestinatarioItem>
  }
}
