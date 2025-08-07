import { EstadoTipoDocumento, TipoPlantilla, ValidezLegal } from '../constants'

export type TipoDocumentoCRUDType = {
  id: string
  tipo: TipoPlantilla
  nombre: string
  sigla: string
  regularizacion: boolean
  validezLegal: string
  validezLegalCodigo: ValidezLegal
  multiplesPara: boolean
  estado: EstadoTipoDocumento
}
