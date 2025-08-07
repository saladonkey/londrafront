import { DestinatarioItem } from '@/types/hojaRutaTypes'

export type FlujoAprobacionInvisibleValorType = {
  de: Array<DestinatarioItem>
  via: Array<DestinatarioItem>
  para: Array<DestinatarioItem>
}

export type FlujoAprobacionInvisibleConfigType = {
  de: boolean
  via: boolean
  para: boolean
  requerido: {
    de: boolean
    via: boolean
    para: boolean
  }
}

// parámetros por tipo_participante { cargo_1_2: { de, via, para } }
export type FlujoAprobacionInvisibleParamsType = {
  [key: string]: {
    de: Array<DestinatarioItem>
    via: Array<DestinatarioItem>
    para: Array<DestinatarioItem>
  }
}
