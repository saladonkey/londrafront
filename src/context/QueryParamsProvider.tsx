'use client'
import { ReadonlyURLSearchParams } from 'next/navigation'
import { createContext, ReactElement, useContext, useState } from 'react'
import { OrdenEnum } from '@/types/ordenTypes'
import { SesionPeticionDatosResult } from '@/hooks'
import { RealizarAccionComo } from '@/config/Constantes'
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'

export type FiltroType = { [key: string]: string }

export type ParamsConsultaType = {
  limite: number | null
  pagina: number | null
  filtros: FiltroType
  tabBandejaHR: number | null // 0, 1, 2, ... (siempre debe iniciar con 0)
  tabBandejaDoc: number | null // 0, 1, 2, ... (siempre debe iniciar con 0)
  orden: string | null
  etiqueta: string | null
  idUsuario: string | null
  idHojaRuta: string | null
  idRegional: string | null
  cargo: RealizarAccionComo | null
}

export type QueryParamsType = {
  limite?: string | null
  pagina?: string | null
  filtros?: FiltroType
  tabBandejaHR?: string | null
  tabBandejaDoc?: string | null
  orden?: string | null
  etiqueta?: string | null
  idUsuario?: string | null
  idHojaRuta?: string | null
  idRegional?: string | null
  cargo?: string | null
}

export type InitialSearchParams = {
  cargo?: string
}

type UIContextType<T> = {
  // PROPS
  limite: number | null
  pagina: number | null
  filtros: FiltroType
  tabBandejaHR: number | null
  tabBandejaDoc: number | null
  orden: string | null
  etiqueta: string | null
  idUsuario: string | null
  idHojaRuta: string | null
  idRegional: string | null
  cargo: RealizarAccionComo | null
  // FIN PROPS

  inicializarQueryParams: (
    searchParams: ReadonlyURLSearchParams,
    routerInstance: AppRouterInstance,
    initialSearchParams?: InitialSearchParams
  ) => Partial<ParamsConsultaType>

  consultaTabla: (
    paramsConsulta: Partial<ParamsConsultaType>,
    _valorInicial: QueryParamsType,
    pathname: string,
    listarFunction: (
      opt: ParamsConsultaType
    ) => Promise<SesionPeticionDatosResult<{ total: number; filas: T[] }>>
  ) => Promise<void>

  queryParams: QueryParamsType | null

  filtroVisible: boolean
  switchFiltroVisible: () => void

  obtenerOrden: (
    paramsConsultaTabla: Partial<ParamsConsultaType>,
    campo: string
  ) => OrdenEnum | undefined

  loading: boolean
}

const UIContext = createContext<UIContextType<any>>({} as UIContextType<any>)
const useQueryParams: <T>() => UIContextType<T> = () => useContext(UIContext)

type Props = {
  children: ReactElement
}
const QueryParamsProvider: (props: Props) => ReactElement = <T,>({
  children,
}: Props) => {
  const [routerInstance, setRouterInstance] =
    useState<AppRouterInstance | null>(null)

  // PROPS
  const [limite, setLimite] = useState<number | null>(null)
  const [pagina, setPagina] = useState<number | null>(null)
  const [filtros, setFiltros] = useState<FiltroType>({})
  const [tabBandejaHR, setTabBandejaHR] = useState<number | null>(null)
  const [tabBandejaDoc, setTabBandejaDoc] = useState<number | null>(null)
  const [orden, setOrden] = useState<string | null>(null)
  const [etiqueta, setEtiqueta] = useState<string | null>(null)
  const [idUsuario, setIdUsuario] = useState<string | null>(null)
  const [idHojaRuta, setIdHojaRuta] = useState<string | null>(null)
  const [idRegional, setIdRegional] = useState<string | null>(null)
  const [cargo, setCargo] = useState<RealizarAccionComo | null>(null)
  // FIN PROPS

  const [queryParams, setQueryParams] = useState<QueryParamsType | null>(null)
  const [filtroVisible, setFiltroVisible] = useState(false)
  const [loading, setLoading] = useState(false)

  // Debe ser igual a PROPS
  const LISTA_FILTROS_GLOBALES: string[] = [
    'limite',
    'pagina',
    'tabBandejaHR',
    'tabBandejaDoc',
    'orden',
    'etiqueta',
    'idUsuario',
    'idHojaRuta',
    'idRegional',
    'cargo',
  ]

  const inicializarQueryParams = (
    searchParams: ReadonlyURLSearchParams,
    routerInstance: AppRouterInstance,
    initialSearchParams: InitialSearchParams = {}
  ) => {
    setRouterInstance(routerInstance)

    const newFiltros: FiltroType = {}
    for (const [key, value] of searchParams.entries()) {
      if (LISTA_FILTROS_GLOBALES.includes(key)) {
        continue
      }
      newFiltros[key] = decodeURIComponent(value)
      setFiltroVisible(true)
    }

    const newQueryParams: QueryParamsType = {
      limite: searchParams.get('limite') || undefined,
      pagina: searchParams.get('pagina') || undefined,
      tabBandejaHR: searchParams.get('tabBandejaHR') || undefined,
      tabBandejaDoc: searchParams.get('tabBandejaDoc') || undefined,
      filtros: Object.keys(newFiltros).length > 0 ? newFiltros : undefined,
      orden: searchParams.get('orden') || undefined,
      etiqueta: searchParams.get('etiqueta') || undefined,
      idUsuario: searchParams.get('idUsuario') || undefined,
      idHojaRuta: searchParams.get('idHojaRuta') || undefined,
      idRegional: searchParams.get('idRegional') || undefined,
      cargo: searchParams.get('cargo') || initialSearchParams.cargo,
    }

    const newParamsConsulta = _armarParamsConsulta(newQueryParams)
    const newParamsConsultaParcial =
      _armarParamsConsultaParcial(newParamsConsulta)

    // ACTUALIZACION PROPS
    setLimite(newParamsConsulta.limite)
    setPagina(newParamsConsulta.pagina)
    setTabBandejaHR(newParamsConsulta.tabBandejaHR)
    setTabBandejaDoc(newParamsConsulta.tabBandejaDoc)
    setFiltros(newParamsConsulta.filtros)
    setOrden(newParamsConsulta.orden)
    setEtiqueta(newParamsConsulta.etiqueta)
    setIdUsuario(newParamsConsulta.idUsuario)
    setIdHojaRuta(newParamsConsulta.idHojaRuta)
    setIdRegional(newParamsConsulta.idRegional)
    setCargo(newParamsConsulta.cargo)
    // FIN ACTUALIZACION PROPS

    return newParamsConsultaParcial
  }

  const consultaTabla = async (
    paramsConsulta: Partial<ParamsConsultaType>,
    _valorInicial: QueryParamsType,
    pathname: string,
    listarFunction: <T>(
      opt: ParamsConsultaType
    ) => Promise<SesionPeticionDatosResult<{ total: number; filas: T[] }>>
  ) => {
    const newQueryParams = _armarQueryParamsPorPrioridad(
      paramsConsulta,
      _valorInicial
    )
    const newParamsConsulta = _armarParamsConsulta(newQueryParams)

    // REQUEST
    setLoading(true)
    const { esCorrecto } = await listarFunction<T>(newParamsConsulta)
    setLoading(false)
    if (!esCorrecto) return
    // REQUEST FINALIZADO

    // ACTUALIZACION PROPS
    setLimite(newParamsConsulta.limite)
    setPagina(newParamsConsulta.pagina)
    setTabBandejaHR(newParamsConsulta.tabBandejaHR)
    setTabBandejaDoc(newParamsConsulta.tabBandejaDoc)
    setFiltros(newParamsConsulta.filtros)
    setOrden(newParamsConsulta.orden)
    setEtiqueta(newParamsConsulta.etiqueta)
    setIdUsuario(newParamsConsulta.idUsuario)
    setIdHojaRuta(newParamsConsulta.idHojaRuta)
    setIdRegional(newParamsConsulta.idRegional)
    setCargo(newParamsConsulta.cargo)
    // FIN ACTUALIZACION PROPS

    setQueryParams(newQueryParams)
    actualizarRutaNavegacion(newQueryParams, pathname)
  }

  const _armarQueryParamsPorPrioridad = (
    paramsConsulta: Partial<ParamsConsultaType>,
    _valorInicial: QueryParamsType
  ) => {
    // PRIORIDAD DE VALORES PARA REALIZAR LA CONSULTA:
    // 1. paramsConsulta                    => Enviado desde los pages (actualizar, cambiarPagina, aplicarFiltro, etc.)
    // 2. useStates (limite, pagina, etc.)  => Estado actual de parámetros
    // 3. _valorInicial                     => Valor inicial de la query, definido junto a inicializarTabla()
    const newQueryParams: QueryParamsType = {
      limite:
        typeof paramsConsulta.limite !== 'undefined'
          ? paramsConsulta.limite !== null
            ? String(paramsConsulta.limite)
            : undefined
          : limite !== null
            ? String(limite)
            : _valorInicial?.limite,

      pagina:
        typeof paramsConsulta.pagina !== 'undefined'
          ? paramsConsulta.pagina !== null
            ? String(paramsConsulta.pagina)
            : undefined
          : pagina !== null
            ? String(pagina)
            : _valorInicial?.pagina,

      tabBandejaHR:
        typeof paramsConsulta.tabBandejaHR !== 'undefined'
          ? paramsConsulta.tabBandejaHR !== null
            ? String(paramsConsulta.tabBandejaHR)
            : undefined
          : tabBandejaHR !== null
            ? String(tabBandejaHR)
            : _valorInicial?.tabBandejaHR,

      tabBandejaDoc:
        typeof paramsConsulta.tabBandejaDoc !== 'undefined'
          ? paramsConsulta.tabBandejaDoc !== null
            ? String(paramsConsulta.tabBandejaDoc)
            : undefined
          : tabBandejaDoc !== null
            ? String(tabBandejaDoc)
            : _valorInicial?.tabBandejaDoc,

      filtros:
        paramsConsulta.filtros ||
        (Object.keys(filtros).length > 0 ? filtros : _valorInicial?.filtros),

      orden:
        typeof paramsConsulta.orden !== 'undefined'
          ? paramsConsulta.orden !== null
            ? paramsConsulta.orden
            : undefined
          : orden !== null
            ? orden
            : _valorInicial?.orden,

      etiqueta:
        typeof paramsConsulta.etiqueta !== 'undefined'
          ? paramsConsulta.etiqueta !== null
            ? paramsConsulta.etiqueta
            : undefined
          : etiqueta !== null
            ? etiqueta
            : _valorInicial?.etiqueta,

      idUsuario:
        typeof paramsConsulta.idUsuario !== 'undefined'
          ? paramsConsulta.idUsuario !== null
            ? paramsConsulta.idUsuario
            : undefined
          : idUsuario !== null
            ? idUsuario
            : _valorInicial?.idUsuario,

      idHojaRuta:
        typeof paramsConsulta.idHojaRuta !== 'undefined'
          ? paramsConsulta.idHojaRuta !== null
            ? paramsConsulta.idHojaRuta
            : undefined
          : idHojaRuta !== null
            ? idHojaRuta
            : _valorInicial?.idHojaRuta,

      idRegional:
        typeof paramsConsulta.idRegional !== 'undefined'
          ? paramsConsulta.idRegional !== null
            ? paramsConsulta.idRegional
            : undefined
          : idRegional !== null
            ? idRegional
            : _valorInicial?.idRegional,

      cargo:
        typeof paramsConsulta.cargo !== 'undefined'
          ? paramsConsulta.cargo !== null
            ? paramsConsulta.cargo
            : undefined
          : cargo !== null
            ? cargo
            : _valorInicial?.cargo,
    }

    return newQueryParams
  }

  const _armarParamsConsulta = (queryParams: QueryParamsType) => {
    const paramsConsulta: ParamsConsultaType = {
      limite:
        typeof queryParams.limite === 'string'
          ? Number(queryParams.limite)
          : null,
      pagina:
        typeof queryParams.pagina === 'string'
          ? Number(queryParams.pagina)
          : null,
      tabBandejaHR:
        typeof queryParams.tabBandejaHR === 'string'
          ? Number(queryParams.tabBandejaHR)
          : null,
      tabBandejaDoc:
        typeof queryParams.tabBandejaDoc === 'string'
          ? Number(queryParams.tabBandejaDoc)
          : null,
      filtros:
        typeof queryParams.filtros === 'object' //
          ? queryParams.filtros
          : {},
      orden:
        typeof queryParams.orden === 'string' //
          ? queryParams.orden
          : null,
      etiqueta:
        typeof queryParams.etiqueta === 'string' //
          ? queryParams.etiqueta
          : null,
      idUsuario:
        typeof queryParams.idUsuario === 'string'
          ? queryParams.idUsuario
          : null,
      idHojaRuta:
        typeof queryParams.idHojaRuta === 'string'
          ? queryParams.idHojaRuta
          : null,
      idRegional:
        typeof queryParams.idRegional === 'string'
          ? queryParams.idRegional
          : null,
      cargo:
        typeof queryParams.cargo === 'string'
          ? (queryParams.cargo as RealizarAccionComo)
          : null,
    }

    return paramsConsulta
  }

  const _armarParamsConsultaParcial = (params: ParamsConsultaType) => {
    const paramsConsultaParcial: Partial<ParamsConsultaType> = {}

    if (params.limite !== null) {
      paramsConsultaParcial.limite = params.limite
    }
    if (params.pagina !== null) {
      paramsConsultaParcial.pagina = params.pagina
    }
    if (params.tabBandejaHR !== null) {
      paramsConsultaParcial.tabBandejaHR = params.tabBandejaHR
    }
    if (params.tabBandejaDoc !== null) {
      paramsConsultaParcial.tabBandejaDoc = params.tabBandejaDoc
    }
    if (Object.keys(params.filtros).length > 0) {
      paramsConsultaParcial.filtros = params.filtros
    }
    if (params.orden !== null) {
      paramsConsultaParcial.orden = params.orden
    }
    if (params.etiqueta !== null) {
      paramsConsultaParcial.etiqueta = params.etiqueta
    }
    if (params.idUsuario !== null) {
      paramsConsultaParcial.idUsuario = params.idUsuario
    }
    if (params.idHojaRuta !== null) {
      paramsConsultaParcial.idHojaRuta = params.idHojaRuta
    }
    if (params.idRegional !== null) {
      paramsConsultaParcial.idRegional = params.idRegional
    }
    if (params.cargo !== null) {
      paramsConsultaParcial.cargo = params.cargo
    }
    return paramsConsultaParcial
  }

  const actualizarRutaNavegacion = (
    newParams: QueryParamsType,
    pathname: string
  ) => {
    if (!routerInstance) return

    const params = new URLSearchParams()
    if (typeof newParams.limite === 'string') {
      params.append('limite', encodeURIComponent(newParams.limite))
    }
    if (typeof newParams.pagina === 'string') {
      params.append('pagina', encodeURIComponent(newParams.pagina))
    }
    if (typeof newParams.tabBandejaHR === 'string') {
      params.append('tabBandejaHR', encodeURIComponent(newParams.tabBandejaHR))
    }
    if (typeof newParams.tabBandejaDoc === 'string') {
      params.append(
        'tabBandejaDoc',
        encodeURIComponent(newParams.tabBandejaDoc)
      )
    }
    const newFiltros = newParams.filtros
    if (
      typeof newFiltros === 'object' &&
      newFiltros &&
      Object.keys(newFiltros).length > 0
    ) {
      Object.keys(newFiltros).forEach((key) => {
        params.append(key, encodeURIComponent(newFiltros[key]))
      })
    }
    if (typeof newParams.orden === 'string') {
      params.append('orden', newParams.orden)
    }
    if (typeof newParams.etiqueta === 'string') {
      params.append('etiqueta', newParams.etiqueta)
    }
    if (typeof newParams.idUsuario === 'string') {
      params.append('idUsuario', newParams.idUsuario)
    }
    if (typeof newParams.idHojaRuta === 'string') {
      params.append('idHojaRuta', newParams.idHojaRuta)
    }
    if (typeof newParams.idRegional === 'string') {
      params.append('idRegional', newParams.idRegional)
    }
    if (typeof newParams.cargo === 'string') {
      params.append('cargo', newParams.cargo)
    }

    const newPath =
      Object.keys(newParams).length > 0
        ? pathname.toString() + '?' + params.toString()
        : pathname.toString()
    routerInstance.replace(newPath)
  }

  const switchFiltroVisible = () => {
    setFiltroVisible(!filtroVisible)
  }

  const obtenerOrden = (
    paramsConsultaParcial: Partial<ParamsConsultaType>,
    campo: string
  ) => {
    if (
      paramsConsultaParcial.orden &&
      paramsConsultaParcial.orden === `${campo}`
    ) {
      return OrdenEnum.ASC
    }
    if (
      paramsConsultaParcial.orden &&
      paramsConsultaParcial.orden === `-${campo}`
    ) {
      return OrdenEnum.DESC
    }
  }

  return (
    <>
      <UIContext.Provider
        value={{
          limite,
          pagina,
          filtros,
          tabBandejaHR,
          tabBandejaDoc,
          orden,
          etiqueta,
          idUsuario,
          idHojaRuta,
          idRegional,
          cargo,
          inicializarQueryParams,
          consultaTabla,
          queryParams,
          filtroVisible,
          switchFiltroVisible,
          obtenerOrden,
          loading,
        }}
      >
        {children}
      </UIContext.Provider>
    </>
  )
}

export { useQueryParams, QueryParamsProvider }
