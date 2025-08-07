export type ReferenciaExternaValorType = {
  items: Array<RefItemType>
}

export type RefItemType = {
  idDocumento: string
  cite: string
  asunto: string
}

export type ReferenciaExternaConfigType = {
  requerido: boolean
}
