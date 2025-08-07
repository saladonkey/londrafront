export interface ItemBase64Dto {
  base64: string
  name: string
}

export interface BodyFirmaDto {
  archivo: ItemBase64Dto[]
  format: 'pades' | 'cades' | 'xades' | 'pades_hash' | 'jws'
  language: 'es' | 'en'
  ci?: string
}
