import { ListaCiudadanoParamsType } from './types'
import { RespuestaCiudadanoItem } from '@/components/form/FormInputRespuestaCiudadano'

export const actualizarOpcionesCiudadanos = (
  params: ListaCiudadanoParamsType,
  ciudadanosSeleccionados: RespuestaCiudadanoItem[]
) => {
  const nuevosItems: { [key: string]: RespuestaCiudadanoItem } = {}
  const itemsValidos: { [key: string]: RespuestaCiudadanoItem } = {}
  Object.keys(params).forEach(() => {
    params.usuariosCiudadanos
      .map((item) => {
        const itemKey = `${item.idUsuario}-${item.citeHojaRuta}`
        itemsValidos[itemKey] = { ...item }
        return item
      })
      .filter((item) => {
        const itemKey = `${item.idUsuario}-${item.citeHojaRuta}`
        return !ciudadanosSeleccionados.some((itemSeleccionado) => {
          const itemKeySeleccionado = `${itemSeleccionado.idUsuario}`
          return itemKeySeleccionado === itemKey
        })
      })
      .forEach((item) => {
        const itemKey = `${item.idUsuario}-${item.citeHojaRuta}`
        nuevosItems[itemKey] = { ...item }
      })
  })
  const nuevasOpciones = Object.keys(nuevosItems).map((key) => nuevosItems[key])

  // VALIDAR SELECCIONES
  const opcionesValidas = Object.keys(itemsValidos).map(
    (key) => itemsValidos[key]
  )
  const nuevosItemsSeleccionados: { [key: string]: RespuestaCiudadanoItem } = {}

  ciudadanosSeleccionados.forEach((deItem) => {
    const deKey = `${deItem.idUsuario}-${deItem.citeHojaRuta}`
    if (
      opcionesValidas.some((item) => {
        const itemKey = `${item.idUsuario}-${item.citeHojaRuta}`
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
