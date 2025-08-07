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

interface UIContextType {
  limite: number
  pagina: number
  tabBandeja: number
  filtros: { [key: string]: string }
  inicializarQueryParams: (
    searchParams: ReadonlyURLSearchParams,
    pathname?: string
  ) => QueryParamsType
  actualizarQueryParams: (params: QueryParamsType, pathname?: string) => void
  queryParams?: QueryParamsType
  mostrarFiltro: boolean
  cambiarMostrarFiltro: (mostrarFiltro: boolean) => void
  mostrarFiltroSecundario: boolean
  cambiarMostrarFiltroSecundario: (mostrarFiltroSecundario: boolean) => void
  switchMostrarFiltro: () => void
  orden: string | null
  obtenerOrden: (
    queryParams: QueryParamsType,
    campo: string
  ) => OrdenEnum | undefined
  // modo: ParamModoVistaPresentacion
  // modoCardActivado: () => boolean
  // modoListActivado: () => boolean
  // activarModoCard: () => void
  // activarModoList: () => void
  accionAbrirModal: (idDocumento: string | null) => void
  abrirModal: string | null
}

type QueryParamsType = {
  limite: string
  pagina: string
  tabBandeja: number
  filtros: { [key: string]: string }
  orden: string | null
  // modo: ParamModoVistaPresentacion
  abrirModal: string | null
  menAprobacion: string | null
  varAprobacion: string | null
}

const LIMITE_POR_DEFECTO = 10
const PAGINA_POR_DEFECTO = 1
const TABBANDEJA_POR_DEFECTO = 0

// const MODO_PRESENTACION_POR_DEFECTO = ParamModoVistaPresentacion.CARD

const UIContext = createContext<UIContextType>({} as UIContextType)
const useDocumentoQueryParams = () => useContext(UIContext)

type Props = {
  children: ReactNode
  // modoPorDefecto?: ParamModoVistaPresentacion
}

const DocumentoQueryParamsProvider: FC<PropsWithChildren<Props>> = ({
  // modoPorDefecto = MODO_PRESENTACION_POR_DEFECTO,
  children,
}) => {
  const pathname = usePathname()
  const router = useRouter()
  const [queryParams, setQueryParams] = useState<QueryParamsType>({
    limite: String(LIMITE_POR_DEFECTO),
    pagina: String(PAGINA_POR_DEFECTO),
    tabBandeja: TABBANDEJA_POR_DEFECTO,
    filtros: {},
    orden: null,
    // modo: modoPorDefecto,
    abrirModal: null,
    menAprobacion: null,
    varAprobacion: null,
  })
  const [limite, setLimite] = useState<number>(LIMITE_POR_DEFECTO)
  const [pagina, setPagina] = useState<number>(PAGINA_POR_DEFECTO)
  const [tabBandeja, setTabBandeja] = useState<number>(TABBANDEJA_POR_DEFECTO)
  const [orden, setOrden] = useState<string | null>(null)
  const [abrirModal, setAbrirModal] = useState<string | null>(null)
  // const [modo, setModo] = useState<ParamModoVistaPresentacion>(modoPorDefecto)
  const [filtros, setFiltros] = useState<{ [key: string]: string }>({})
  const [mostrarFiltro, setMostrarFiltro] = useState(false)
  const [mostrarFiltroSecundario, setMostrarFiltroSecundario] = useState(false)

  const inicializarQueryParams = (searchParams: ReadonlyURLSearchParams) => {
    const newFiltros: { [key: string]: string } = {}
    const palabrasReservadas = [
      'limite',
      'pagina',
      'tabBandeja',
      'orden',
      // 'modo',
      'abrirModal',
      'menAprobacion',
      'varAprobacion',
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
        Number(searchParams.get('tabBandeja')) || TABBANDEJA_POR_DEFECTO,
      filtros: newFiltros,
      orden: searchParams.get('orden') || null,
      // modo:
      //   (searchParams.get('modo') as ParamModoVistaPresentacion) ||
      //   modoPorDefecto,
      abrirModal: searchParams.get('abrirModal') || null,
      menAprobacion: searchParams.get('menAprobacion') || null,
      varAprobacion: searchParams.get('varAprobacion') || null,
    }

    //consulta para mostrar el segundo filtro
    if (
      newQueryParams.filtros.hojarutaCite ||
      newQueryParams.filtros.hojarutaAsunto ||
      newQueryParams.filtros.fechaIniHojaRuta ||
      newQueryParams.filtros.fechaFinHojaRuta
    ) {
      setMostrarFiltroSecundario(true)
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
    setAbrirModal(newQueryParams.abrirModal)
    // if (
    //   (newQueryParams.modo &&
    //     newQueryParams.modo === ParamModoVistaPresentacion.CARD) ||
    //   newQueryParams.modo === ParamModoVistaPresentacion.LIST
    // ) {
    //   setModo(newQueryParams.modo)
    // }
  }

  const guardarQueryParam = (newParams: QueryParamsType) => {
    setQueryParams(newParams)

    const params = new URLSearchParams()
    params.append('limite', encodeURIComponent(newParams.limite))
    params.append('pagina', encodeURIComponent(newParams.pagina))
    params.append('tabBandeja', encodeURIComponent(newParams.tabBandeja))
    Object.keys(newParams.filtros).forEach((key) => {
      params.append(key, encodeURIComponent(newParams.filtros[key]))
    })
    if (newParams.orden) params.append('orden', newParams.orden)
    // if (newParams.modo) params.append('modo', newParams.modo)
    if (newParams.abrirModal) params.append('abrirModal', newParams.abrirModal)
    const newPath =
      Object.keys(newParams).length > 0
        ? pathname.toString() + '?' + params.toString()
        : pathname.toString()
    router.replace(newPath)
  }

  const cambiarMostrarFiltro = (nuevoMostrarFiltro: boolean) => {
    setMostrarFiltro(nuevoMostrarFiltro)
  }
  const cambiarMostrarFiltroSecundario = (nuevoMostrarFiltroSec: boolean) => {
    setMostrarFiltroSecundario(nuevoMostrarFiltroSec)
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

  // const modoCardActivado = () => modo === ParamModoVistaPresentacion.CARD
  // const modoListActivado = () => modo === ParamModoVistaPresentacion.LIST

  // const activarModoCard = () => {
  //   actualizarQueryParams({
  //     ...queryParams,
  //     modo: ParamModoVistaPresentacion.CARD,
  //   })
  // }
  const accionAbrirModal = (idDocumento: string | null) => {
    actualizarQueryParams({
      ...queryParams,
      abrirModal: idDocumento,
    })
  }

  // const activarModoList = () => {
  //   actualizarQueryParams({
  //     ...queryParams,
  //     modo: ParamModoVistaPresentacion.LIST,
  //   })
  // }

  return (
    <>
      <UIContext.Provider
        value={{
          inicializarQueryParams,
          limite,
          pagina,
          tabBandeja,
          orden,
          actualizarQueryParams,
          queryParams,
          filtros,
          mostrarFiltro,
          cambiarMostrarFiltro,
          mostrarFiltroSecundario,
          cambiarMostrarFiltroSecundario,
          switchMostrarFiltro,
          obtenerOrden,
          // modo,
          // modoCardActivado,
          // modoListActivado,
          // activarModoCard,
          // activarModoList,
          accionAbrirModal,
          abrirModal,
        }}
      >
        {children}
      </UIContext.Provider>
    </>
  )
}

export { useDocumentoQueryParams, DocumentoQueryParamsProvider }
