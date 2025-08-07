import { DerivacionItem, DestinatarioItem } from '@/types/hojaRutaTypes'

export type DerivacionAutomaticaValorType = {
  derivarA: Array<DerivacionItem>
  derivacionAutomatica: boolean
}

export type DerivacionAutomaticaConfigType = {
  derivarA: boolean
}

export type DerivacionAutomaticaParamsType = {
  destinatarios: Array<DestinatarioItem>
  proveidos: Array<ProveidoItem>
  prioridades: Array<PrioridadItem>
}

export type ProveidoItem = {
  id: string
  proveido: string
  estado: string
}

export type PrioridadItem = {
  key: string
  label: string
  value: string
  descripcion: string
}
