import { ContactoItem } from '@/components/form/FormInputContacto'
import { ListaContactosValorType, ListaContactosParamsType } from './types'
import { Constantes } from '@/config/Constantes'
import { UseComponentType } from '@/types/hojaRutaTypes'
import { sesionPeticionDatosSinAlertaDeError } from '@/utils/consultas'

export const useListaContactos: UseComponentType<
  ListaContactosValorType,
  ListaContactosParamsType
> = () => {
  return {
    consultaObtenerParametros: async (valorForm, opciones) => {
      const { soloLectura, cargoSeleccionado } = opciones
      if (soloLectura) {
        return {
          todosContactos: valorForm.items
            ? valorForm.items.map((contacto) => ({ ...contacto }))
            : [],
        }
      }
      const { esCorrecto, datos } = await sesionPeticionDatosSinAlertaDeError<
        ContactoItem[]
      >({
        url: `${Constantes.baseUrl}/componentes/lista-contactos`,
        params: {
          realizarAccionComo: cargoSeleccionado,
        },
      })
      if (!esCorrecto || !datos) {
        return { todosContactos: [] }
      }
      return {
        todosContactos: datos,
      }
    },
  }
}
