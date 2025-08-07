import { Constantes } from '@/config/Constantes'
import { UseComponentType } from '@/types/hojaRutaTypes'
import { sesionPeticionDatosSinAlertaDeError } from '@/utils/consultas'
import { ListaCiudadanoParamsType, RespuestaCiudadanoValorType } from './types'
import { RespuestaCiudadanoItem } from '@/components/form/FormInputRespuestaCiudadano'

export const useListaCiudadanos: UseComponentType<
  RespuestaCiudadanoValorType,
  ListaCiudadanoParamsType
> = () => {
  return {
    consultaObtenerParametros: async (valorForm, opciones) => {
      const { soloLectura, cargoSeleccionado, idHojaRuta } = opciones
      if (soloLectura) {
        return {
          usuariosCiudadanos: valorForm.items
            ? valorForm.items.map((solicitante) => ({ ...solicitante }))
            : [],
        }
      }
      const { esCorrecto, datos } = await sesionPeticionDatosSinAlertaDeError<
        RespuestaCiudadanoItem[]
      >({
        url: `${Constantes.baseUrl}/componentes/respuesta-ciudadano/hoja-ruta/${idHojaRuta}`,
        params: {
          realizarAccionComo: cargoSeleccionado,
        },
      })
      if (!esCorrecto || !datos) {
        return { usuariosCiudadanos: [] }
      }

      return {
        usuariosCiudadanos: datos,
      }
    },
  }
}
