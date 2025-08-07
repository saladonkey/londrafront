import { optionType } from '@/components/form'

export interface FiltroType {
  documentoCite: string
  documentoAsunto: string
  documentoTipo: string
  documentoClasificacion: string
  documentoFechaInicio: Date
  documentoFechaFin: Date | null
  documentoRegional: optionType | undefined
  documentoUsuarioCreacion: optionType | undefined
  documentoEstado: string
  hojaRuta: string
  hojaRutaAsunto: string
  hojaRutaFechaInicio: Date
  hojaRutaFechaFin: Date | null
}

export interface FiltrosDatatableType {
  titulo1?: string
  titulo2?: string
  filtroDocumentoCite?: string
  filtroDocumentoAsunto?: string
  filtroDocumentoTipo?: string
  filtroDocumentoClasificacion?: string
  filtroDocumentoFechaInicio?: Date
  filtroDocumentoFechaFin?: Date | null
  filtroDocumentoRegional?: optionType
  filtroDocumentoUsuarioCreacion?: optionType
  filtroDocumentoEstado?: string
  filtroHojaRuta?: string
  filtroHojaRutaAsunto?: string
  filtroHojaRutaFechaInicio?: Date
  filtroHojaRutaFechaFin?: Date | null
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
  cargando?: boolean
}
