import { DestinatarioItem } from '@/types/hojaRutaTypes'

export type DocumentoMasivoValorType = {
  de: Array<DestinatarioItem>
  via: Array<DestinatarioItem>
  para: Array<DestinatarioItem>
}

export type DocumentoMasivoConfigType = {
  de: boolean
  via: boolean
  para: boolean
  enviarMasivo: boolean
}

// parámetros por tipo_participante { cargo_1_2: { de, via, para } }
export type DocumentoMasivoParamsType = {
  [key: string]: {
    de: Array<DestinatarioItem>
    via: Array<DestinatarioItem>
    para: Array<DestinatarioItem>
  }
}
