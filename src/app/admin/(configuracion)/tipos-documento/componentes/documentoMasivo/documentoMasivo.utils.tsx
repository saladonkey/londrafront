import { DestinatarioItem } from '@/types/hojaRutaTypes'
import { DocumentoMasivoParamsType } from './types'
import { imprimir } from '@/utils/imprimir'

export const actualizarOpcionesDe = (
  params: DocumentoMasivoParamsType,
  deSeleccionados: DestinatarioItem[],
  viaSeleccionados: DestinatarioItem[],
  paraSeleccionados: DestinatarioItem[]
) => {
  const nuevosItems: { [key: string]: DestinatarioItem } = {}
  const itemsValidos: { [key: string]: DestinatarioItem } = {}
  Object.keys(params).forEach((remitenteKey) => {
    params[remitenteKey].de
      .map((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
        itemsValidos[itemKey] = { ...item }
        return item
      })
      .filter((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
        return (
          !deSeleccionados.some((itemSeleccionado) => {
            const itemKeySeleccionado = `${itemSeleccionado.tipo}_${itemSeleccionado.idTipo}_${itemSeleccionado.idUsuario}`
            return itemKeySeleccionado === itemKey
          }) &&
          !viaSeleccionados.some((itemSeleccionado) => {
            const itemKeySeleccionado = `${itemSeleccionado.tipo}_${itemSeleccionado.idTipo}_${itemSeleccionado.idUsuario}`
            return itemKeySeleccionado === itemKey
          }) &&
          !paraSeleccionados.some((itemSeleccionado) => {
            const itemKeySeleccionado = `${itemSeleccionado.tipo}_${itemSeleccionado.idTipo}_${itemSeleccionado.idUsuario}`
            return itemKeySeleccionado === itemKey
          })
        )
      })
      .forEach((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
        nuevosItems[itemKey] = { ...item }
      })
  })
  const nuevasOpciones = Object.keys(nuevosItems).map((key) => nuevosItems[key])

  // VALIDAR SELECCIONES
  const opcionesValidas = Object.keys(itemsValidos).map(
    (key) => itemsValidos[key]
  )
  const nuevosItemsSeleccionados: { [key: string]: DestinatarioItem } = {}

  deSeleccionados.forEach((deItem) => {
    const deKey = `${deItem.tipo}_${deItem.idTipo}_${deItem.idUsuario}`
    if (
      opcionesValidas.some((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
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

export const actualizarOpcionesVia = (
  params: DocumentoMasivoParamsType,
  deSeleccionados: DestinatarioItem[],
  viaSeleccionados: DestinatarioItem[],
  paraSeleccionados: DestinatarioItem[]
) => {
  const nuevosItems: { [key: string]: DestinatarioItem } = {}
  const itemsValidos: { [key: string]: DestinatarioItem } = {}
  Object.keys(params).forEach((remitenteKey) => {
    params[remitenteKey].via
      .map((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
        itemsValidos[itemKey] = { ...item }
        return item
      })
      .filter((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
        return (
          !deSeleccionados.some((itemSeleccionado) => {
            const itemKeySeleccionado = `${itemSeleccionado.tipo}_${itemSeleccionado.idTipo}_${itemSeleccionado.idUsuario}`
            return itemKeySeleccionado === itemKey
          }) &&
          !viaSeleccionados.some((itemSeleccionado) => {
            const itemKeySeleccionado = `${itemSeleccionado.tipo}_${itemSeleccionado.idTipo}_${itemSeleccionado.idUsuario}`
            return itemKeySeleccionado === itemKey
          }) &&
          !paraSeleccionados.some((itemSeleccionado) => {
            const itemKeySeleccionado = `${itemSeleccionado.tipo}_${itemSeleccionado.idTipo}_${itemSeleccionado.idUsuario}`
            return itemKeySeleccionado === itemKey
          })
        )
      })
      .forEach((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
        // imprimir(' >>> add ', item)
        nuevosItems[itemKey] = { ...item }
        return item
      })
  })
  const nuevasOpciones = Object.keys(nuevosItems).map((key) => nuevosItems[key])

  // VALIDAR SELECCIONES
  const opcionesValidas = Object.keys(itemsValidos).map(
    (key) => itemsValidos[key]
  )
  const nuevosItemsSeleccionados: { [key: string]: DestinatarioItem } = {}

  viaSeleccionados.forEach((viaItem) => {
    const viaKey = `${viaItem.tipo}_${viaItem.idTipo}_${viaItem.idUsuario}`
    if (
      opcionesValidas.some((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
        return itemKey === viaKey
      })
    ) {
      nuevosItemsSeleccionados[viaKey] = { ...viaItem }
    }
  })
  const seleccionValida = Object.keys(nuevosItemsSeleccionados).map(
    (key) => nuevosItemsSeleccionados[key]
  )
  // FIN VALIDAR SELECCIONES

  return { nuevasOpciones, seleccionValida }
}

export const actualizarOpcionesPara = (
  params: DocumentoMasivoParamsType,
  deSeleccionados: DestinatarioItem[],
  viaSeleccionados: DestinatarioItem[],
  paraSeleccionados: DestinatarioItem[]
) => {
  const nuevosItems: { [key: string]: DestinatarioItem } = {}
  const itemsValidos: { [key: string]: DestinatarioItem } = {}
  Object.keys(params).forEach((remitenteKey) => {
    imprimir('=== grupo ', remitenteKey)
    params[remitenteKey].para
      .map((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
        itemsValidos[itemKey] = { ...item }
        return item
      })
      .filter((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
        return (
          !deSeleccionados.some((itemSeleccionado) => {
            const itemKeySeleccionado = `${itemSeleccionado.tipo}_${itemSeleccionado.idTipo}_${itemSeleccionado.idUsuario}`
            return itemKeySeleccionado === itemKey
          }) &&
          !viaSeleccionados.some((itemSeleccionado) => {
            const itemKeySeleccionado = `${itemSeleccionado.tipo}_${itemSeleccionado.idTipo}_${itemSeleccionado.idUsuario}`
            return itemKeySeleccionado === itemKey
          }) &&
          !paraSeleccionados.some((itemSeleccionado) => {
            const itemKeySeleccionado = `${itemSeleccionado.tipo}_${itemSeleccionado.idTipo}_${itemSeleccionado.idUsuario}`
            return itemKeySeleccionado === itemKey
          })
        )
      })
      .forEach((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
        nuevosItems[itemKey] = { ...item }
      })
  })
  const nuevasOpciones = Object.keys(nuevosItems).map((key) => nuevosItems[key])

  // VALIDAR SELECCIONES
  const opcionesValidas = Object.keys(itemsValidos).map(
    (key) => itemsValidos[key]
  )
  const nuevosItemsSeleccionados: { [key: string]: DestinatarioItem } = {}

  paraSeleccionados.forEach((paraItem) => {
    const paraKey = `${paraItem.tipo}_${paraItem.idTipo}_${paraItem.idUsuario}`
    if (
      opcionesValidas.some((item) => {
        const itemKey = `${item.tipo}_${item.idTipo}_${item.idUsuario}`
        return itemKey === paraKey
      })
    ) {
      nuevosItemsSeleccionados[paraKey] = { ...paraItem }
    }
  })
  const seleccionValida = Object.keys(nuevosItemsSeleccionados).map(
    (key) => nuevosItemsSeleccionados[key]
  )
  // FIN VALIDAR SELECCIONES

  return { nuevasOpciones, seleccionValida }
}
