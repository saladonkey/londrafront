import {
  ClasificacionValorType,
  ClasificacionParamsType,
  ClasificacionItem,
} from './types'
import { Constantes } from '@/config/Constantes'
import { UseComponentType } from '@/types/hojaRutaTypes'
import { sesionPeticionDatosSinAlertaDeError } from '@/utils/consultas'

type ParamResponse = Array<{
  codigo: string
  nombre: string
}>

export const useClasificacion: UseComponentType<
  ClasificacionValorType,
  ClasificacionParamsType
> = () => {
  return {
    consultaObtenerParametros: async (valorForm, { soloLectura }) => {
      if (soloLectura) {
        return {
          opciones: valorForm && valorForm.item ? [valorForm.item] : [],
        }
      }
      const { esCorrecto, datos } =
        await sesionPeticionDatosSinAlertaDeError<ParamResponse>({
          url: `${Constantes.baseUrl}/componentes/clasificacion/opciones`,
        })
      if (!esCorrecto || !datos) return { opciones: [] }
      const opciones: ClasificacionItem[] = (datos || []).map((row) => ({
        codigo: row.codigo,
        nombre: row.nombre,
      }))
      return { opciones }
    },
  }
}
