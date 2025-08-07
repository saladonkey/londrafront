export type AnulacionDocumentoValorType = {
  items: Array<AnulacionDocItemType>
}

export type AnulacionDocItemType = {
  idDocumento: string
  cite: string
  asunto: string
}

export type AnulacionDocumentoConfigType = {
  multiple: boolean
}
