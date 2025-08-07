import {
  DerivacionAutomaticaValorType,
  DerivacionAutomaticaParamsType,
  ProveidoItem,
  PrioridadItem,
} from './types'
import { Constantes } from '@/config/Constantes'
import { UseComponentType, DestinatarioItem } from '@/types/hojaRutaTypes'
import { sesionPeticionDatosSinAlertaDeError } from '@/utils/consultas'

export const useDerivacionAutomatica: UseComponentType<
  DerivacionAutomaticaValorType,
  DerivacionAutomaticaParamsType
> = () => {
  return {
    consultaObtenerParametros: async (valorForm, opciones) => {
      const { soloLectura, cargoSeleccionado } = opciones
      if (soloLectura) {
        return {
          destinatarios: valorForm.derivarA
            ? valorForm.derivarA.map((der) => {
                return der.destinatario as DestinatarioItem
              })
            : [],

          proveidos: [],
          prioridades: [],
        }
      }
      const { esCorrecto: esCorrectoDestinatarios, datos: destinatarios } =
        await sesionPeticionDatosSinAlertaDeError<DestinatarioItem[]>({
          url: `${Constantes.baseUrl}/hojas-ruta/lista-destinatarios`,
          params: {
            realizarAccionComo: cargoSeleccionado,
          },
        })
      if (!esCorrectoDestinatarios || !destinatarios) {
        return { destinatarios: [], proveidos: [], prioridades: [] }
      }

      const { esCorrecto: esCorrectoProveidos, datos: proveidos } =
        await sesionPeticionDatosSinAlertaDeError<ProveidoItem[]>({
          url: `${Constantes.baseUrl}/parametricas/proveido/todos`,
        })
      if (!esCorrectoProveidos || !proveidos) {
        return { destinatarios: [], proveidos: [], prioridades: [] }
      }

      const { esCorrecto: esCorrectoPrioridades, datos: prioridades } =
        await sesionPeticionDatosSinAlertaDeError<{
          filas: PrioridadItem[]
          total: number
        }>({
          url: `${Constantes.baseUrl}/parametros/prioridad-derivacion`,
        })
      if (!esCorrectoPrioridades || !prioridades) {
        return { destinatarios: [], proveidos: [], prioridades: [] }
      }

      return {
        destinatarios,
        proveidos: proveidos,
        prioridades: prioridades.filas,
      }
    },
  }
}
