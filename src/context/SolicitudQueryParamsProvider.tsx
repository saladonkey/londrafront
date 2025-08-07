'use client'
import { OrdenEnum } from '@/types/ordenTypes'
import {
  ReadonlyURLSearchParams,
  usePathname,
  useRouter,
} from 'next/navigation'

import {
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useState,
} from 'react'

interface UIContextType {
  limite: number
  pagina: number
  tabBandeja: number
  filtros: { [key: string]: string }
  inicializarQueryParams: (
    searchParams: ReadonlyURLSearchParams
  ) => QueryParamsType
  actualizarQueryParams: (params: QueryParamsType) => void
  queryParams?: QueryParamsType
  mostrarFiltro: boolean
  cambiarMostrarFiltro: (mostrarFiltro: boolean) => void
  switchMostrarFiltro: () => void
  orden: string | null
  obtenerOrden: (
    queryParams: QueryParamsType,
    campo: string
  ) => OrdenEnum | undefined
  modo: ModoPresentacion
  etiqueta: string | null
  modoCardActivado: () => boolean
  modoListActivado: () => boolean
  activarModoCard: () => void
  activarModoList: () => void
}

export enum ModoPresentacion {
  CARD = 'CARD',
  LIST = 'LIST',
}

type QueryParamsType = {
  limite: string
  pagina: string
  tabBandeja: string
  filtros: { [key: string]: string }
  orden: string | null
  modo: string
  etiqueta: string | null
}

export const TAB_PENDIENTES = 0
export const TAB_ATENDIDOS = 1

const LIMITE_POR_DEFECTO = 10
const PAGINA_POR_DEFECTO = 1
const TAB_BANDEJA_POR_DEFECTO = TAB_PENDIENTES
const MODO_PRESENTACION_POR_DEFECTO = ModoPresentacion.CARD

const UIContext = createContext<UIContextType>({} as UIContextType)
const useSolicitudQueryParams = () => useContext(UIContext)

const SolicitudQueryParamsProvider: FC<PropsWithChildren<any>> = ({
  children,
  modoPorDefecto = MODO_PRESENTACION_POR_DEFECTO,
}) => {
  const pathname = usePathname()
  const router = useRouter()
  const [queryParams, setQueryParams] = useState<QueryParamsType>({
    limite: String(LIMITE_POR_DEFECTO),
    pagina: String(PAGINA_POR_DEFECTO),
    tabBandeja: String(TAB_BANDEJA_POR_DEFECTO),
    filtros: {},
    orden: null,
    modo: modoPorDefecto,
    etiqueta: null,
  })
  const [limite, setLimite] = useState<number>(LIMITE_POR_DEFECTO)
  const [pagina, setPagina] = useState<number>(PAGINA_POR_DEFECTO)
  const [orden, setOrden] = useState<string | null>(null)
  const [modo, setModo] = useState<ModoPresentacion>(modoPorDefecto)
  const [filtros, setFiltros] = useState<{ [key: string]: string }>({})
  const [tabBandeja, setTabBandeja] = useState<number>(TAB_BANDEJA_POR_DEFECTO)
  const [mostrarFiltro, setMostrarFiltro] = useState(false)
  const [etiqueta, setEtiqueta] = useState<string | null>(null)

  const inicializarQueryParams = (searchParams: ReadonlyURLSearchParams) => {
    const newFiltros: { [key: string]: string } = {}
    const palabrasReservadas = [
      'limite', //
      'pagina',
      'tabBandeja',
      'orden',
      'modo',
    ]
    for (const [key, value] of searchParams.entries()) {
      if (palabrasReservadas.includes(key)) {
        continue
      }
      newFiltros[key] = decodeURIComponent(value)
      setMostrarFiltro(true)
    }
    const newQueryParams: QueryParamsType = {
      limite: searchParams.get('limite') || String(LIMITE_POR_DEFECTO),
      pagina: searchParams.get('pagina') || String(PAGINA_POR_DEFECTO),
      tabBandeja:
        searchParams.get('tabBandeja') || String(TAB_BANDEJA_POR_DEFECTO),
      filtros: newFiltros,
      orden: searchParams.get('orden') || null,
      modo: searchParams.get('modo') || modoPorDefecto,
      etiqueta: searchParams.get('etiqueta') || null,
    }
    actualizarQueryParams(newQueryParams)
    return newQueryParams
  }

  const actualizarQueryParams = (newQueryParams: QueryParamsType) => {
    guardarQueryParam({ ...newQueryParams })
    setLimite(Number(newQueryParams.limite))
    setPagina(Number(newQueryParams.pagina))
    setTabBandeja(Number(newQueryParams.tabBandeja))
    setFiltros(newQueryParams.filtros)
    setOrden(newQueryParams.orden)
    if (
      (newQueryParams.modo && newQueryParams.modo === ModoPresentacion.CARD) ||
      newQueryParams.modo === ModoPresentacion.LIST
    ) {
      setModo(newQueryParams.modo)
    }
    setEtiqueta(newQueryParams.etiqueta)
  }

  const guardarQueryParam = (newParams: QueryParamsType) => {
    setQueryParams(newParams)

    const params = new URLSearchParams()
    params.append('limite', encodeURIComponent(newParams.limite))
    params.append('pagina', encodeURIComponent(newParams.pagina))
    params.append('tabBandeja', encodeURIComponent(newParams.tabBandeja))
    if (newParams.etiqueta) {
      params.append('etiqueta', encodeURIComponent(newParams.etiqueta))
    }
    Object.keys(newParams.filtros).forEach((key) => {
      params.append(key, encodeURIComponent(newParams.filtros[key]))
    })
    if (newParams.orden) params.append('orden', newParams.orden)
    if (newParams.modo) params.append('modo', newParams.modo)
    const newPath =
      Object.keys(newParams).length > 0
        ? pathname.toString() + '?' + params.toString()
        : pathname.toString()
    router.replace(newPath)
  }

  const cambiarMostrarFiltro = (nuevoMostrarFiltro: boolean) => {
    setMostrarFiltro(nuevoMostrarFiltro)
  }

  const switchMostrarFiltro = () => {
    setMostrarFiltro(!mostrarFiltro)
  }

  const obtenerOrden = (queryParams: QueryParamsType, campo: string) => {
    if (queryParams.orden && queryParams.orden === `${campo}`) {
      return OrdenEnum.ASC
    }
    if (queryParams.orden && queryParams.orden === `-${campo}`) {
      return OrdenEnum.DESC
    }
  }

  const modoCardActivado = () => modo === ModoPresentacion.CARD
  const modoListActivado = () => modo === ModoPresentacion.LIST

  const activarModoCard = () => {
    actualizarQueryParams({
      ...queryParams,
      modo: ModoPresentacion.CARD,
    })
  }
  const activarModoList = () => {
    actualizarQueryParams({
      ...queryParams,
      modo: ModoPresentacion.LIST,
    })
  }

  return (
    <>
      <UIContext.Provider
        value={{
          inicializarQueryParams,
          limite,
          pagina,
          tabBandeja,
          actualizarQueryParams,
          queryParams,
          filtros,
          mostrarFiltro,
          cambiarMostrarFiltro,
          switchMostrarFiltro,
          orden,
          obtenerOrden,
          modo,
          modoCardActivado,
          modoListActivado,
          activarModoCard,
          activarModoList,
          etiqueta,
        }}
      >
        {children}
      </UIContext.Provider>
    </>
  )
}

export { useSolicitudQueryParams, SolicitudQueryParamsProvider }
