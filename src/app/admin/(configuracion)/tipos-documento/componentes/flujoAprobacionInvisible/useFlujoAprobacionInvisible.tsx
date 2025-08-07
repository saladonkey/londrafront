import {
  FlujoAprobacionInvisibleValorType,
  FlujoAprobacionInvisibleParamsType,
} from './types'
import { Constantes } from '@/config/Constantes'
import { UseComponentType, DestinatarioItem } from '@/types/hojaRutaTypes'
import { sesionPeticionDatosSinAlertaDeError } from '@/utils/consultas'

export const useFlujoAprobacionInvisible: UseComponentType<
  FlujoAprobacionInvisibleValorType,
  FlujoAprobacionInvisibleParamsType
> = () => {
  return {
    consultaObtenerParametros: async (valorForm, opciones) => {
      const { cargoSeleccionado } = opciones
      const newParams: FlujoAprobacionInvisibleParamsType = {}
      const tipo = opciones.rolUsuario?.datosAcceso.participante?.tipo || ''
      const datosParticipante =
        opciones.rolUsuario?.datosAcceso.participante?.datosParticipante || []
      const idUsuario = opciones.usuario?.id

      if (opciones.soloLectura) {
        for (const [index] of datosParticipante.entries()) {
          const key = `${tipo}_${datosParticipante[index].idTipo}_${idUsuario}`
          newParams[key] = {
            de: valorForm.de ? [...valorForm.de] : [],
            via: valorForm.via ? [...valorForm.via] : [],
            para: valorForm.para ? [...valorForm.para] : [],
          }
        }
        return newParams
      }

      for (const [index, participante] of datosParticipante.entries()) {
        if (participante.idTipo !== opciones.participanteSeleccionado?.id) {
          continue
        }
        const key = `${tipo}_${datosParticipante[index].idTipo}_${idUsuario}`
        newParams[key] = newParams[key] || {
          de: [],
          via: [],
          para: [],
        }
        const { esCorrecto: esCorrectoDe, datos: datosDeTemp } =
          await sesionPeticionDatosSinAlertaDeError<DestinatarioItem[]>({
            url: `${Constantes.baseUrl}/componentes/flujo-aprobacion/destinatarios-de`,
            params: {
              realizarAccionComo: cargoSeleccionado,
            },
          })
        if (!esCorrectoDe || !datosDeTemp) {
          return newParams
        }
        newParams[key].de = datosDeTemp
        const { esCorrecto: esCorrectoVia, datos: datosViaTemp } =
          await sesionPeticionDatosSinAlertaDeError<DestinatarioItem[]>({
            url: `${Constantes.baseUrl}/componentes/flujo-aprobacion/destinatarios`,
            params: {
              realizarAccionComo: cargoSeleccionado,
            },
          })
        if (!esCorrectoVia || !datosViaTemp) {
          return newParams
        }
        newParams[key].via = datosViaTemp
        newParams[key].para = datosViaTemp
      }

      return newParams
    },
  }
}
