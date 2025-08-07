export type OpcionFiltroPlantilla = {
  key: string
  label: string
  value: string
}

export enum ValidezLegal {
  FIRMA_DIGITAL = 'FIRMA_DIGITAL',
  CIUDADANIA_DIGITAL = 'CIUDADANIA_DIGITAL',
}

export enum EstadoTipoDocumento {
  PUBLICADO = 'PUBLICADO',
  DESPUBLICADO = 'DESPUBLICADO',
  BORRADOR = 'BORRADOR',
}

export enum OrientacionPaginaEnum {
  PORTRAIT = 'Portrait',
  LANDSCAPE = 'Landscape',
}

export enum TamanioPaginaEnum {
  A3 = 'A3',
  A4 = 'A4',
  A5 = 'A5',
  LEGAL = 'Legal',
  LETTER = 'Letter',
}

export enum EstadoDocumento {
  BORRADOR = 'BORRADOR',
  EN_REVISION = 'EN_REVISION',
  OBSERVADO = 'OBSERVADO',
  PENDIENTE_ASOCIACION = 'PENDIENTE_ASOCIACION', // En caso de asociaciones
  ASOCIACION_RECHAZADA = 'ASOCIACION_RECHAZADA', // En caso de asociaciones
  REVISADO = 'REVISADO',
  FIRMADO = 'FIRMADO',
  ANULADO = 'ANULADO',
}

export enum TipoPlantilla {
  DOCUMENTO_ESTANDAR = 'DOCUMENTO_ESTANDAR',
  DOCUMENTO_EXTERNO = 'DOCUMENTO_EXTERNO',
  DOCUMENTO_ANULACION = 'DOCUMENTO_ANULACION',
}

export enum opcionesTipo {
  DOCUMENTO_ESTANDAR = 'ESTANDAR',
  DOCUMENTO_EXTERNO = 'EXTERNO',
  DOCUMENTO_ANULACION = 'ANULACION',
  DOCUMENTO_INTERNO_MASIVO = 'INTERNO_MASIVO',
}

export const opcionesTipoPlantilla: OpcionFiltroPlantilla[] = [
  {
    key: opcionesTipo.DOCUMENTO_ESTANDAR,
    label: 'Documento estándar',
    value: opcionesTipo.DOCUMENTO_ESTANDAR,
  },
  {
    key: opcionesTipo.DOCUMENTO_EXTERNO,
    label: 'Documento externo',
    value: opcionesTipo.DOCUMENTO_EXTERNO,
  },
  {
    key: opcionesTipo.DOCUMENTO_ANULACION,
    label: 'Documento de anulación',
    value: opcionesTipo.DOCUMENTO_ANULACION,
  },
  {
    key: opcionesTipo.DOCUMENTO_INTERNO_MASIVO,
    label: 'Documento interno masivo',
    value: opcionesTipo.DOCUMENTO_INTERNO_MASIVO,
  },
]

export const opcionesEstadoPlantilla: OpcionFiltroPlantilla[] = [
  {
    key: EstadoTipoDocumento.PUBLICADO,
    label: 'PUBLICADO',
    value: EstadoTipoDocumento.PUBLICADO,
  },
  {
    key: EstadoTipoDocumento.DESPUBLICADO,
    label: 'DESPUBLICADO',
    value: EstadoTipoDocumento.DESPUBLICADO,
  },
  {
    key: EstadoTipoDocumento.BORRADOR,
    label: 'BORRADOR',
    value: EstadoTipoDocumento.BORRADOR,
  },
]

export const opcionesValidezPlantilla: OpcionFiltroPlantilla[] = [
  {
    key: ValidezLegal.FIRMA_DIGITAL,
    label: 'Firma digital',
    value: ValidezLegal.FIRMA_DIGITAL,
  },
  {
    key: ValidezLegal.CIUDADANIA_DIGITAL,
    label: 'Ciudadanía digital',
    value: ValidezLegal.CIUDADANIA_DIGITAL,
  },
]

export const opcionesMultiplesPlantilla: OpcionFiltroPlantilla[] = [
  { key: 'multiple-si', label: 'SI', value: 'SI' },
  { key: 'multiple-no', label: 'NO', value: 'NO' },
]

export const opcionesOrientacion = [
  {
    key: OrientacionPaginaEnum.PORTRAIT,
    label: 'Vertical',
    value: OrientacionPaginaEnum.PORTRAIT,
  },
  {
    key: OrientacionPaginaEnum.LANDSCAPE,
    label: 'Horizontal',
    value: OrientacionPaginaEnum.LANDSCAPE,
  },
]

export const opcionesTamanioPagina = [
  {
    key: TamanioPaginaEnum.A3,
    label: 'A3',
    value: TamanioPaginaEnum.A3,
  },
  {
    key: TamanioPaginaEnum.A4,
    label: 'A4',
    value: TamanioPaginaEnum.A4,
  },
  {
    key: TamanioPaginaEnum.A5,
    label: 'A5',
    value: TamanioPaginaEnum.A5,
  },
  {
    key: TamanioPaginaEnum.LEGAL,
    label: 'Oficio',
    value: TamanioPaginaEnum.LEGAL,
  },
  {
    key: TamanioPaginaEnum.LETTER,
    label: 'Carta',
    value: TamanioPaginaEnum.LETTER,
  },
]

export enum EstadoHojaRutaNido {
  ENVIADO = 'ENVIADO',
  ACEPTADO = 'ACEPTADO',
  RECHAZADO = 'RECHAZADO',
}
