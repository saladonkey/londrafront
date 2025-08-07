export type FormInputTextoValorType = string

export type FormInputTextoConfigType = {
  label?: string
  placeholder?: string
  requerido: boolean
  tipo: TipoTextoEnum
}

export enum TipoTextoEnum {
  TEXTO = 'TEXTO', //                           Texto (A-Za-z)
  TEXTO_ALFANUMERICO = 'TEXTO_ALFANUMERICO', // Texto alfanumérico (A-Za-z0-9)
  NUMERO = 'NUMERO', //                         Número (0-9)
  NUMERO_CON_DECIMAL = 'NUMERO_CON_DECIMAL', // Número con decimal (0.00-9999.99)
  HORA = 'HORA', //                             Hora (00:00-23:59)
  CORREO_ELECTRONICO = 'CORREO_ELECTRONICO', // Correo electrónico (alguien@dominio.com)
}
