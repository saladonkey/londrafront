'use client'
import {
  ReadonlyURLSearchParams,
  usePathname,
  useRouter,
} from 'next/navigation'

import {
  createContext,
  FC,
  PropsWithChildren,
  ReactNode,
  useContext,
  useState,
} from 'react'
import { OrdenEnum } from '@/types/ordenTypes'

export enum ParamModoVistaPresentacion {
  CARD = 'CARD',
  LIST = 'LIST',
}

interface UIContextType {
  limite: number
  pagina: number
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
  modo: ParamModoVistaPresentacion
  modoCardActivado: () => boolean
  modoListActivado: () => boolean
  activarModoCard: () => void
  activarModoList: () => void
}

type QueryParamsType = {
  limite: string
  pagina: string
  filtros: { [key: string]: string }
  orden: string | null
  modo: string
  menAprobacion: string | null
  varAprobacion: string | null
  abrirModal: string | null
}

const LIMITE_POR_DEFECTO = 10
const PAGINA_POR_DEFECTO = 1

const MODO_PRESENTACION_POR_DEFECTO = ParamModoVistaPresentacion.CARD

const UIContext = createContext<UIContextType>({} as UIContextType)
const useSolicitudCiudadanoQueryParams = () => useContext(UIContext)

type Props = {
  children: ReactNode
  modoPorDefecto?: ParamModoVistaPresentacion
}

const SolicitudCiudadanoParamsProvider: FC<PropsWithChildren<Props>> = ({
  modoPorDefecto = MODO_PRESENTACION_POR_DEFECTO,
  children,
}) => {
  const pathname = usePathname()
  const router = useRouter()
  const [queryParams, setQueryParams] = useState<QueryParamsType>({
    limite: String(LIMITE_POR_DEFECTO),
    pagina: String(PAGINA_POR_DEFECTO),
    filtros: {},
    orden: null,
    modo: modoPorDefecto,
    menAprobacion: null,
    varAprobacion: null,
    abrirModal: null,
  })
  const [limite, setLimite] = useState<number>(LIMITE_POR_DEFECTO)
  const [pagina, setPagina] = useState<number>(PAGINA_POR_DEFECTO)
  const [orden, setOrden] = useState<string | null>(null)
  const [modo, setModo] = useState<ParamModoVistaPresentacion>(modoPorDefecto)
  const [filtros, setFiltros] = useState<{ [key: string]: string }>({})
  const [mostrarFiltro, setMostrarFiltro] = useState(false)

  const inicializarQueryParams = (searchParams: ReadonlyURLSearchParams) => {
    const newFiltros: { [key: string]: string } = {}
    const palabrasReservadas = [
      'limite', //
      'pagina',
      'orden',
      'modo',
      'menAprobacion',
      'varAprobacion',
      'abrirModal',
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
      filtros: newFiltros,
      orden: searchParams.get('orden') || null,
      modo: searchParams.get('modo') || modoPorDefecto,
      menAprobacion: searchParams.get('menAprobacion') || null,
      varAprobacion: searchParams.get('varAprobacion') || null,
      abrirModal: searchParams.get('abrirModal') || null,
    }
    actualizarQueryParams(newQueryParams)
    return newQueryParams
  }

  const actualizarQueryParams = (newQueryParams: QueryParamsType) => {
    guardarQueryParam({ ...newQueryParams })
    setLimite(Number(newQueryParams.limite))
    setPagina(Number(newQueryParams.pagina))
    setFiltros(newQueryParams.filtros)
    setOrden(newQueryParams.orden)
    if (
      (newQueryParams.modo &&
        newQueryParams.modo === ParamModoVistaPresentacion.CARD) ||
      newQueryParams.modo === ParamModoVistaPresentacion.LIST
    ) {
      setModo(newQueryParams.modo)
    }
  }

  const guardarQueryParam = (newParams: QueryParamsType) => {
    setQueryParams(newParams)

    const params = new URLSearchParams()
    params.append('limite', encodeURIComponent(newParams.limite))
    params.append('pagina', encodeURIComponent(newParams.pagina))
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

  const modoCardActivado = () => modo === ParamModoVistaPresentacion.CARD
  const modoListActivado = () => modo === ParamModoVistaPresentacion.LIST

  const activarModoCard = () => {
    actualizarQueryParams({
      ...queryParams,
      modo: ParamModoVistaPresentacion.CARD,
    })
  }
  const activarModoList = () => {
    actualizarQueryParams({
      ...queryParams,
      modo: ParamModoVistaPresentacion.LIST,
    })
  }

  return (
    <>
      <UIContext.Provider
        value={{
          inicializarQueryParams,
          limite,
          pagina,
          orden,
          actualizarQueryParams,
          queryParams,
          filtros,
          mostrarFiltro,
          cambiarMostrarFiltro,
          switchMostrarFiltro,
          obtenerOrden,
          modo,
          modoCardActivado,
          modoListActivado,
          activarModoCard,
          activarModoList,
        }}
      >
        {children}
      </UIContext.Provider>
    </>
  )
}

export { useSolicitudCiudadanoQueryParams, SolicitudCiudadanoParamsProvider }
