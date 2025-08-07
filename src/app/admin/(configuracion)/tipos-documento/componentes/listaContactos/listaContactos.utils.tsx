import { ContactoItem } from '@/components/form/FormInputContacto'
import { ListaContactosParamsType } from './types'

export const actualizarOpcionesContactos = (
  params: ListaContactosParamsType,
  contactosSeleccionados: ContactoItem[]
) => {
  const nuevosItems: { [key: string]: ContactoItem } = {}
  const itemsValidos: { [key: string]: ContactoItem } = {}
  Object.keys(params).forEach(() => {
    params.todosContactos
      .map((item) => {
        const itemKey = `${item.id}`
        itemsValidos[itemKey] = { ...item }
        return item
      })
      .filter((item) => {
        const itemKey = `${item.id}`
        return !contactosSeleccionados.some((itemSeleccionado) => {
          const itemKeySeleccionado = `${itemSeleccionado.id}`
          return itemKeySeleccionado === itemKey
        })
      })
      .forEach((item) => {
        const itemKey = `${item.id}`
        nuevosItems[itemKey] = { ...item }
      })
  })
  const nuevasOpciones = Object.keys(nuevosItems).map((key) => nuevosItems[key])

  // VALIDAR SELECCIONES
  const opcionesValidas = Object.keys(itemsValidos).map(
    (key) => itemsValidos[key]
  )
  const nuevosItemsSeleccionados: { [key: string]: ContactoItem } = {}

  contactosSeleccionados.forEach((deItem) => {
    const deKey = `${deItem.id}`
    if (
      opcionesValidas.some((item) => {
        const itemKey = `${item.id}`
        return itemKey === deKey
      })
    ) {
      nuevosItemsSeleccionados[deKey] = { ...deItem }
    }
  })
  const seleccionValida = Object.keys(nuevosItemsSeleccionados).map(
    (key) => nuevosItemsSeleccionados[key]
  )
  // FIN VALIDAR SELECCIONES

  return { nuevasOpciones, seleccionValida }
}
