import { useAlerts, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import React, {
  forwardRef,
  Fragment,
  ReactNode,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import {
  Accordion,
  AccordionDetails,
  Badge,
  Box,
  Checkbox,
  Chip,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { MainContainer } from '@/components/containers'
import { Paginacion } from '@/components/datatable/Paginacion'
import {
  CardSolicitud,
  FiltroSolicitudes,
  FormNuevoDocumento,
  NuevoDocRef,
} from '../../../(compartidos)'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import { TabNavegacionV2 } from '@/components/TabNavegacion/TabNavegacionV2'
import {
  AccionItem,
  AccionPermitida,
  EstadoHojaRuta,
  HojaRutaCRUDType,
} from '@/types/hojaRutaTypes'
import { useAuth } from '@/context/AuthProvider'
import {
  AgruparHojaRutaRef,
  FormArguparHojaRuta,
  HojaRutaItem,
} from '../../../(compartidos)/form-agrupar-hoja-ruta/FormAgruparHojaRuta'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { SkeletonCardSolicitud } from '../../../(compartidos)/card-solicitud/SkeletonCardSolicitud'
import { Icono } from '@/components/Icono'
import { delay } from '@/utils'
import { TabSeguimientoHojaRuta } from '../../../(compartidos)/seguimiento-hoja-ruta/TapSeguimientoHojaRuta'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { AsuntoCustom } from '@/components/etiquetaContenido/AsuntoCustom'
import { EtiquetaCustom } from '@/components/etiquetaContenido/etiquetaCustom'
import { UsuarioCustom } from '@/components/etiquetaContenido/UsuarioCustom'
import { DondeEstaHojaRuta } from '@/components/etiquetaContenido/DondeEstaHojaRuta'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import { ParamTipoParticipanteHR } from '@/app/inicio/types/loginTypes'
import { TipoAsignacionCargo } from '@/app/admin/(administracion)/usuarios/types/cargoType'
import { TextoTruncado } from '@/components/etiquetaContenido/TextoTruncado'
import { formatearFecha, obtenerFecha } from '@/utils/fechas'
import { ordenFiltrado } from '@/utils/orden'
import { usePathname } from 'next/navigation'
import {
  ParamsConsultaType,
  QueryParamsType,
  useQueryParams,
} from '@/context/QueryParamsProvider'
import { CriterioOrdenType } from '@/types/ordenTypes'
import {
  FiltroBandeja,
  limpiarFiltroSolicitudes,
} from '../../../(compartidos)/filtro-solicitudes/FiltroSolicitudes'
import { AsignarEtiquetaRef, FormAsignarEtiqueta } from './FormAsignarEtiqueta'
import { EtiquetaLabel } from './EtiquetaLabel'
import { useEtiquetas } from '@/context/EtiquetasProvider'
import ModalCompartir, {
  ModalAbrirCompartir,
} from '@/components/compartir/ModalCompartir'
import { ParamTipoCompartir } from '@/types/compartirTypes'
import { CloudDone } from '@mui/icons-material'
import { ParamModoVistaPresentacion } from '@/context/BaseQueryParamsProvider'

export const TAB_BANDEJA_PENDIENTES = 0
export const TAB_BANDEJA_ATENDIDOS = 1
export const TAB_BANDEJA_ARCHIVADOS = 2

export type TableRefProps = {
  refresh: (
    paramsConsulta: Partial<ParamsConsultaType>,
    _valorInicial: QueryParamsType
  ) => void
  inicializarTabla: (
    criteriosOrdenPendientes: CriterioOrdenType[],
    criteriosOrdenAtendidos: CriterioOrdenType[],
    criteriosOrdenArchivados: CriterioOrdenType[]
  ) => void
}

type Props = {}

export const TableComponent = ({}: Props, ref: React.Ref<TableRefProps>) => {
  const {
    limite,
    pagina,
    filtros,
    tabBandejaHR: tabBandeja,
    filtroVisible,
    switchFiltroVisible,
    loading,
    consultaTabla,
    etiqueta,
  } = useQueryParams()

  const { sesionPeticionDatos } = useSession()
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const {
    participanteSeleccionado,
    cargoSeleccionado,
    usuario,
    modoVistaTablaSeleccionado,
    actualizarModo,
  } = useAuth()
  const { Alerta } = useAlerts()
  const pathname = usePathname()
  const { accionAgregarEtiqueta, accionRemoverEtiqueta } = useEtiquetas()

  const agruparRef = useRef<AgruparHojaRutaRef>(null)
  const confirmRef = useRef<ConfirmRef>(null)
  const nuevoDocRef = useRef<NuevoDocRef>(null)
  const asignarEtiquetaRef = useRef<AsignarEtiquetaRef>(null)

  const [seleccionados, setSeleccionados] = useState<Array<HojaRutaItem>>([])

  const [hojasRuta, setHojasRuta] = useState<HojaRutaCRUDType[]>([])
  const [total, setTotal] = useState(0)
  const [criteriosOrdenPendientes, setCriteriosOrdenPendientes] = useState<
    CriterioOrdenType[]
  >([])
  const [criteriosOrdenAtendidos, setCriteriosOrdenAtendidos] = useState<
    CriterioOrdenType[]
  >([])
  const [criteriosOrdenArchivados, setCriteriosOrdenArchivados] = useState<
    CriterioOrdenType[]
  >([])

  const modoCard =
    modoVistaTablaSeleccionado === ParamModoVistaPresentacion.CARD
  const modoLista =
    modoVistaTablaSeleccionado === ParamModoVistaPresentacion.LIST
  const inicializarTabla = (
    criteriosOrdenPendientes: CriterioOrdenType[],
    criteriosOrdenAtendidos: CriterioOrdenType[],
    criteriosOrdenArchivados: CriterioOrdenType[]
  ) => {
    setCriteriosOrdenPendientes(criteriosOrdenPendientes)
    setCriteriosOrdenAtendidos(criteriosOrdenAtendidos)
    setCriteriosOrdenArchivados(criteriosOrdenArchivados)
  }

  const consultaListarHojasRuta = (
    paramsConsulta: Partial<ParamsConsultaType> = {},
    _valorInicial: QueryParamsType = {}
  ) => {
    const cleanParams = {
      ...paramsConsulta,
      filtros: limpiarFiltroSolicitudes(paramsConsulta.filtros),
    }
    return consultaTabla(cleanParams, _valorInicial, pathname, async (opt) => {
      const requestResult = await sesionPeticionDatos<{
        total: number
        filas: HojaRutaCRUDType[]
      }>({
        tipo: 'get',
        url:
          opt.tabBandejaHR === TAB_BANDEJA_PENDIENTES
            ? `${Constantes.baseUrl}/hojas-ruta/pendientes`
            : opt.tabBandejaHR === TAB_BANDEJA_ATENDIDOS
              ? `${Constantes.baseUrl}/hojas-ruta/atendidas`
              : opt.tabBandejaHR === TAB_BANDEJA_ARCHIVADOS
                ? `${Constantes.baseUrl}/hojas-ruta/archivadas`
                : `${Constantes.baseUrl}/hojas-ruta/pendientes`,
        params: {
          pagina: opt.pagina,
          limite: opt.limite,
          ...opt.filtros,
          orden: opt.orden,
          etiqueta: opt.etiqueta,
          realizarAccionComo: opt.cargo,
        },
      })
      if (requestResult.esCorrecto && requestResult.datos) {
        setHojasRuta(requestResult.datos.filas)
        setTotal(requestResult.datos.total)
      }
      return requestResult
    })
  }

  const eliminarHojaRuta = async (idHojaRuta: string) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'delete',
      url: `${Constantes.baseUrl}/hojas-ruta/${idHojaRuta}`,
      mostrarMensajeExito: true,
      body: {
        realizarAccionComo: cargoSeleccionado,
      },
    })
    return esCorrecto
  }

  /** @deprecated */
  const cerrarHojaRuta = async (idHojaRuta: string, justificacion: string) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/hojas-ruta/${idHojaRuta}/cerrar`,
      mostrarMensajeExito: true,
      body: {
        justificacion,
        realizarAccionComo: cargoSeleccionado,
      },
    })
    return esCorrecto
  }

  const reabrirHojaRuta = async (idHojaRuta: string, justificacion: string) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'patch',
      url: `${Constantes.baseUrl}/hojas-ruta/${idHojaRuta}/reabrir-hoja-ruta`,
      mostrarMensajeExito: true,
      body: {
        justificacion,
        realizarAccionComo: cargoSeleccionado,
      },
    })
    return esCorrecto
  }

  const transferirAlTitularActivo = async (hojaRuta: HojaRutaCRUDType) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/hojas-ruta/transferir-al-titular`,
      mostrarMensajeExito: true,
      body: {
        idHojaRuta: hojaRuta.idHojaRuta,
        realizarAccionComo: cargoSeleccionado,
      },
    })
    return esCorrecto
  }

  const transferirAMiInterino = async (hojaRuta: HojaRutaCRUDType) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/hojas-ruta/transferir-al-interino`,
      mostrarMensajeExito: true,
      body: {
        idHojaRuta: hojaRuta.idHojaRuta,
        realizarAccionComo: cargoSeleccionado,
      },
    })
    return esCorrecto
  }

  const archivarHojaRuta = async (idHojaRuta: string) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/hojas-ruta/archivar`,
      mostrarMensajeExito: true,
      body: {
        realizarAccionComo: cargoSeleccionado,
        idsHojaRuta: [idHojaRuta],
      },
    })
    return esCorrecto
  }

  const desarchivarHojaRuta = async (idHojaRuta: string) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/hojas-ruta/desarchivar`,
      mostrarMensajeExito: true,
      body: {
        realizarAccionComo: cargoSeleccionado,
        idsHojaRuta: [idHojaRuta],
      },
    })
    return esCorrecto
  }

  /** @deprecated */
  const verificaCierreHojaRuta = async (idHojaRuta: string) => {
    return await sesionPeticionDatos<{
      advertencia: string
      mostrarAdvertencia: boolean
    }>({
      tipo: 'get',
      url: `${Constantes.baseUrl}/hojas-ruta/${idHojaRuta}/verificar-cierre`,
      mostrarMensajeExito: false,
    })
  }

  const agruparHojasRuta = async (
    hojaRutaList: string[],
    principal: string
  ) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/hojas-ruta/agrupar-hoja-ruta`,
      body: {
        hojaRutaPrincipal: principal,
        hojaRutaAgruparList: hojaRutaList,
        realizarAccionComo: cargoSeleccionado,
      },
    })
    return esCorrecto
  }

  //seguimiento hoja de ruta
  const [hojaRutaSeleccionado, setHojaRutaSeleccionado] = useState<{
    idHojaRuta: string | null
    cite: string | null
    citeHojaRutaPadre: string | null
  }>({
    idHojaRuta: null,
    cite: null,
    citeHojaRutaPadre: null,
  })
  const [abrirModalSeguimiento, setAbrirModalSeguimiento] = useState(false)
  const abrirModalSeguimientoHR = async (
    id: string,
    cite: string,
    citeHojaRutaPadre: string | null
  ) => {
    setHojaRutaSeleccionado({ idHojaRuta: id, cite: cite, citeHojaRutaPadre })
    await delay(500)
    setAbrirModalSeguimiento(true)
  }
  const cerrarModalAprobacionHR = async () => {
    setAbrirModalSeguimiento(false)
    await delay(500)
    setHojaRutaSeleccionado({
      idHojaRuta: null,
      cite: null,
      citeHojaRutaPadre: null,
    })
  }

  const modalRef = useRef<ModalAbrirCompartir>(null)

  const abrirModalCompartirDocumento = (idHojaRuta: string, cite: string) => {
    if (modalRef.current) {
      modalRef.current.abrirModalCompartir(idHojaRuta, cite)
    }
  }

  const armarAccionesHojaRuta = (hojaRuta: HojaRutaCRUDType) => {
    const acciones: AccionItem[] = []

    if (hojaRuta.accionesPermitidas.tabla.includes(AccionPermitida.REVISAR)) {
      acciones.push({
        name: 'revisar',
        label: 'Revisar',
        icono: 'visibility',
        onClick: () => {
          cambiarDeRuta(`/admin/hojas-ruta/${hojaRuta.idHojaRuta}/documentos`)
        },
      })
    }

    if (
      hojaRuta.accionesPermitidas.tabla.includes(AccionPermitida.DERIVAR) &&
      tabBandeja === TAB_BANDEJA_PENDIENTES
    ) {
      acciones.push({
        name: 'derivar',
        label: 'Derivar',
        icono: 'send',
        onClick: () => {
          cambiarDeRuta(`/admin/hojas-ruta/${hojaRuta.idHojaRuta}`)
        },
      })
    }

    if (
      hojaRuta.accionesPermitidas.tabla.includes(AccionPermitida.SEGUIMIENTO)
    ) {
      acciones.push({
        name: 'seguimiento',
        label: 'Seguimiento',
        icono: 'timeline_icon',
        onClick: () => {
          abrirModalSeguimientoHR(
            hojaRuta.idHojaRuta,
            hojaRuta.cite,
            hojaRuta.citeHojaRutaPadre || null
          )
        },
      })
    }

    if (hojaRuta.accionesPermitidas.tabla.includes(AccionPermitida.COMPARTIR)) {
      acciones.push({
        name: `compartir`,
        label: 'Usuarios compartidos',
        iconoSvg: 'usuarioCompartir',
        onClick: () => {
          abrirModalCompartirDocumento(hojaRuta.idHojaRuta, hojaRuta.cite)
        },
      })
    }

    if (
      hojaRuta.accionesPermitidas.tabla.includes(
        AccionPermitida.TRANSFERIR_AL_TITULAR
      ) &&
      tabBandeja === TAB_BANDEJA_PENDIENTES
    ) {
      acciones.push({
        name: 'transferir_al_titular',
        label: 'Transferir al titular',
        icono: 'reply',
        onClick: () => {
          const cargoAtencion = hojaRuta?.participante?.nombreCargo || ''
          confirmRef.current?.open({
            title: 'Transferencia de hoja de ruta',
            message: (
              <Box>
                <Typography gutterBottom>
                  Esta hoja de ruta será transferida al usuario que tenga
                  asignado el cargo de <strong>{cargoAtencion}</strong>.
                </Typography>

                <Box mt={2}>
                  <Typography>¿Desea continuar?</Typography>
                </Box>
              </Box>
            ),
            onAccept: async () => {
              const success = await transferirAlTitularActivo(hojaRuta)
              if (!success) return
              consultaListarHojasRuta({
                pagina: 1,
              })
            },
          })
        },
      })
    }

    if (
      hojaRuta.accionesPermitidas.tabla.includes(
        AccionPermitida.TRANSFERIR_AL_INTERINO
      ) &&
      tabBandeja === TAB_BANDEJA_PENDIENTES
    ) {
      acciones.push({
        name: 'transferir_al_interino',
        label: 'Transferir al usuario con cargo INTERINO',
        icono: 'schedule_send',
        onClick: () => {
          const cargoAtencion = hojaRuta?.participante?.nombreCargo || ''
          confirmRef.current?.open({
            title: 'Transferencia de hoja de ruta',
            message: (
              <Box>
                <Typography gutterBottom>
                  Esta hoja de ruta será transferida al usuario que tenga
                  asignado el cargo de <strong>{cargoAtencion}</strong> como{' '}
                  <strong>INTERINO</strong>.
                </Typography>

                <Box mt={2}>
                  <Typography>¿Desea continuar?</Typography>
                </Box>
              </Box>
            ),
            onAccept: async () => {
              const success = await transferirAMiInterino(hojaRuta)
              if (!success) return
              consultaListarHojasRuta({
                pagina: 1,
              })
            },
          })
        },
      })
    }

    acciones.push({
      name: 'agregar-etiqueta',
      label: 'Agregar etiqueta',
      icono: 'label',
      onClick: () => {
        asignarEtiquetaRef.current?.open({
          title: 'Asignar etiqueta',
          onComplete: async (result) => {
            if (!result.etiqueta) return
            const success = await accionAgregarEtiqueta(
              hojaRuta.idHojaRuta,
              result.etiqueta.value,
              cargoSeleccionado
            )
            if (!success) return
            consultaListarHojasRuta({
              pagina: 1,
            })
          },
        })
      },
    })

    if (
      hojaRuta.accionesPermitidas.tabla.includes(
        AccionPermitida.CERRAR_HOJA_RUTA
      ) &&
      tabBandeja === TAB_BANDEJA_PENDIENTES
    ) {
      acciones.push({
        name: 'cerrar',
        label: 'Cerrar Hoja de Ruta',
        icono: 'lock',
        onClick: async () => {
          const { esCorrecto, datos } = await verificaCierreHojaRuta(
            hojaRuta.idHojaRuta
          )
          if (!esCorrecto || !datos) return
          confirmRef.current?.open({
            title: 'Cerrar hoja de ruta',
            message: datos.mostrarAdvertencia
              ? datos.advertencia
              : '¿Estás seguro de cerrar la hoja de ruta? Por favor registra una justificación.',
            formEnabled: true,
            onAccept: async (datosConfirmacion) => {
              const success = await cerrarHojaRuta(
                hojaRuta.idHojaRuta,
                datosConfirmacion.mensaje || ''
              )
              if (!success) return
              consultaListarHojasRuta({
                pagina: 1,
              })
            },
          })
        },
      })
    }

    // ARCHIVAR
    if (
      hojaRuta.accionesPermitidas.tabla.includes(AccionPermitida.ARCHIVAR) &&
      tabBandeja === TAB_BANDEJA_ATENDIDOS
    ) {
      acciones.push({
        name: 'archivar',
        label: 'Archivar',
        icono: 'archive',
        onClick: async () => {
          const success = await archivarHojaRuta(hojaRuta.idHojaRuta)
          if (!success) return
          consultaListarHojasRuta({
            pagina: 1,
          })
        },
      })
    }

    if (
      hojaRuta.accionesPermitidas.tabla.includes(AccionPermitida.REABRIR) &&
      tabBandeja === TAB_BANDEJA_ATENDIDOS
    ) {
      acciones.push({
        name: 'reabrir',
        label: 'Reabrir',
        icono: 'lock_open',
        onClick: () => {
          confirmRef.current?.open({
            title: 'Reabrir hoja de ruta',
            message:
              '¿Esta seguro de reabrir la hoja de ruta que cerraste previamente? Por favor registra un justificativo.',
            formEnabled: true,
            onAccept: async (datosConfirmacion) => {
              const success = await reabrirHojaRuta(
                hojaRuta.idHojaRuta,
                datosConfirmacion.mensaje || ''
              )
              if (!success) return
              consultaListarHojasRuta({
                pagina: 1,
              })
            },
          })
        },
      })
    }

    if (
      hojaRuta.accionesPermitidas.tabla.includes(AccionPermitida.DESARCHIVAR) &&
      tabBandeja === TAB_BANDEJA_ARCHIVADOS
    ) {
      acciones.push({
        name: 'desarchivar',
        label: 'Desarchivar',
        icono: 'reply',
        onClick: () => {
          confirmRef.current?.open({
            title: 'Desarchivar hoja de ruta',
            message: '¿Esta seguro de desarchivar la hoja de ruta?',
            onAccept: async () => {
              const success = await desarchivarHojaRuta(hojaRuta.idHojaRuta)
              if (!success) return
              consultaListarHojasRuta({
                pagina: 1,
              })
            },
          })
        },
      })
    }

    // ELIMINAR
    if (
      hojaRuta.accionesPermitidas.tabla.includes(AccionPermitida.ELIMINAR) &&
      tabBandeja === TAB_BANDEJA_PENDIENTES
    ) {
      acciones.push({
        name: 'eliminar',
        label: 'Eliminar',
        icono: 'delete',
        onClick: () => {
          confirmRef.current?.open({
            title: 'Eliminar hoja de ruta',
            message:
              '¿Estás seguro de eliminar la hoja de ruta? Se perderá toda la información que registraste.',
            onAccept: async () => {
              const success = await eliminarHojaRuta(hojaRuta.idHojaRuta)
              if (!success) return
              consultaListarHojasRuta({
                pagina: 1,
              })
            },
          })
        },
      })
    }

    return acciones
  }

  const armarAccionesTabla = () => {
    const acciones: AccionItem[] = []

    const modoSeleccion = seleccionados.length > 0

    acciones.push({
      name: 'seleccionados',
      icono: '',
      label: modoSeleccion
        ? seleccionados.length === 1
          ? xs || sm
            ? '1 item'
            : '1 item seleccionado'
          : xs || sm
            ? `${seleccionados.length}+`
            : `${seleccionados.length} items seleccionados`
        : '',
      tipoAccion: 'texto',
    })

    acciones.push({
      name: 'buscar',
      icono: 'search',
      label: 'Buscar',
      disabled: loading,
      onClick: switchFiltroVisible,
    })

    if (modoCard) {
      acciones.push({
        tipoAccion: 'ordenacion',
        name: 'ordenar',
        icono: 'sort',
        label: 'Ordenar',
        itemsOrdenacion:
          tabBandeja === TAB_BANDEJA_PENDIENTES
            ? criteriosOrdenPendientes
            : tabBandeja === TAB_BANDEJA_ATENDIDOS
              ? criteriosOrdenAtendidos
              : tabBandeja === TAB_BANDEJA_ARCHIVADOS
                ? criteriosOrdenArchivados
                : undefined,
        onSelectItemOrdenacion: (nuevoOrdenCriterios) => {
          if (tabBandeja === TAB_BANDEJA_PENDIENTES) {
            setCriteriosOrdenPendientes(nuevoOrdenCriterios)
          }
          if (tabBandeja === TAB_BANDEJA_PENDIENTES) {
            setCriteriosOrdenAtendidos(nuevoOrdenCriterios)
          }
          if (tabBandeja === TAB_BANDEJA_PENDIENTES) {
            setCriteriosOrdenArchivados(nuevoOrdenCriterios)
          }
          consultaListarHojasRuta({
            orden: ordenFiltrado(nuevoOrdenCriterios).join(','),
          })
        },
        disabled: loading,
      })
    }

    if (!modoSeleccion) {
      acciones.push({
        name: 'actualizar',
        icono: 'refresh',
        label: 'Actualizar',
        disabled: loading,
        onClick: () => {
          consultaListarHojasRuta()
        },
      })
    }

    if (modoCard) {
      acciones.push({
        name: 'activar_modo_lista',
        icono: 'view_module',
        label: 'Ver en modo tabla',
        onClick: () => {
          actualizarModo(ParamModoVistaPresentacion.LIST)
        },
        disabled: loading,
      })
    }

    if (modoLista) {
      acciones.push({
        name: 'activar_modo_card',
        icono: 'grid_view_icon',
        label: 'Ver en modo card',
        onClick: () => {
          actualizarModo(ParamModoVistaPresentacion.CARD)
        },
        disabled: loading,
      })
    }

    const cargoOperativo =
      participanteSeleccionado &&
      participanteSeleccionado.tipo === ParamTipoParticipanteHR.CARGO &&
      ((cargoSeleccionado === TipoAsignacionCargo.TITULAR &&
        usuario?.cargos?.estadoAsignacionTitular === 'ACTIVO') ||
        (cargoSeleccionado === TipoAsignacionCargo.INTERINO &&
          usuario?.cargos?.estadoAsignacionInterino === 'ACTIVO'))

    if (!modoSeleccion && cargoOperativo) {
      acciones.push({
        name: 'nuevo_documento',
        icono: 'add',
        label: xs ? 'Nuevo' : 'Nuevo documento',
        tipoAccion: 'boton',
        disabled: loading,
        onClick: () => {
          nuevoDocRef.current?.open({
            onComplete: (result) => {
              if (result.plantilla) {
                const asuntoQuery = result.asuntoHR
                  ? `&asuntoHR=${encodeURIComponent(result.asuntoHR)}`
                  : ''
                const url = result.hojaRuta
                  ? `/admin/documentos/nuevo?plantilla=${result.plantilla.id}&hojaruta=${result.hojaRuta.id}`
                  : `/admin/documentos/nuevo?plantilla=${result.plantilla.id}${asuntoQuery}`
                cambiarDeRuta(url)
              }
            },
          })
        },
      })
    }

    if (modoSeleccion && seleccionados.length > 1 && cargoOperativo) {
      acciones.push({
        name: 'agrupar',
        icono: 'folder_copy',
        label: 'Agrupar Hojas de Ruta',
        tipoAccion: 'boton',
        disabled: loading,
        onClick: () => {
          const estadosHojasRuta = seleccionados.some(
            (seleccionado) => seleccionado.estado === EstadoHojaRuta.NUEVO
          )
          if (!estadosHojasRuta) {
            agruparRef.current?.open({
              hojaRutaList: seleccionados,
              onComplete: async (todas, principal) => {
                const success = await agruparHojasRuta(
                  todas.map((hr) => hr.id),
                  principal.id
                )
                if (success) {
                  consultaListarHojasRuta({
                    pagina: 1,
                  })
                  setSeleccionados([])
                }
                return success
              },
            })
          } else {
            Alerta({
              mensaje:
                'No se puede agrupar hojas de ruta que aún no han sido asignadas un correlativo. Por favor, seleccione hojas de ruta válidas.',
              variant: 'error',
            })
          }
        },
      })
    }

    return acciones
  }

  const renderTabBandeja = () => {
    return (
      <TabNavegacionV2
        flexWrap={true}
        tituloPrincipal={
          <Box
            display={'flex'}
            sx={{
              alignItems: { xs: 'left', sm: 'center' },
              flexDirection: { xs: 'column', sm: 'row' },
            }}
          >
            <Typography variant="h6" noWrap>
              Hojas de ruta
              {cargoSeleccionado &&
              cargoSeleccionado === TipoAsignacionCargo.INTERINO
                ? ' - Interino'
                : ''}
            </Typography>

            {etiqueta && (
              <Box sx={{ mx: { xs: 0, sm: 1 } }}>
                <EtiquetaLabel
                  idEtiqueta={etiqueta}
                  ocultarBotonEliminar
                  ocultarTooltip
                />
              </Box>
            )}
          </Box>
        }
        justifyContent="left"
        scrollable={true}
        loading={loading}
        itemSeleccionado={tabBandeja || 0}
        onChange={(tabIndex) => {
          consultaListarHojasRuta({
            pagina: 1,
            tabBandejaHR: tabIndex,
            orden: null,
          })
          return Promise.resolve(true)
        }}
        items={[
          { label: 'Pendientes' },
          { label: 'Atendidas' },
          { label: 'Archivadas' },
        ]}
        acciones={armarAccionesTabla()}
      />
    )
  }

  const renderFiltros = () => {
    return (
      <FiltroSolicitudes
        filtros={filtros}
        mostrarFiltro={filtroVisible}
        mostrarFiltroEstado={false}
        cargando={loading}
        tabBandeja={tabBandeja || TAB_BANDEJA_PENDIENTES}
        onChange={(nuevoFiltro, sonIguales) => {
          const filtroModificado = !sonIguales(
            nuevoFiltro,
            filtros,
            tabBandeja === TAB_BANDEJA_PENDIENTES
              ? FiltroBandeja.HOJAS_RUTA_FUNCIONARIO_PENDIENTES
              : tabBandeja === TAB_BANDEJA_ATENDIDOS
                ? FiltroBandeja.HOJAS_RUTA_FUNCIONARIO_ATENDIDOS
                : tabBandeja === TAB_BANDEJA_ARCHIVADOS
                  ? FiltroBandeja.HOJAS_RUTA_FUNCIONARIO_ARCHIVADOS
                  : null
          )
          if (!filtroModificado) return
          consultaListarHojasRuta({
            pagina: 1,
            filtros: nuevoFiltro,
          })
        }}
      />
    )
  }

  const renderModoTabla = () => {
    const renderColumanAcciones = (hojaRuta: HojaRutaCRUDType) => {
      const acciones = armarAccionesHojaRuta(hojaRuta)
      return (
        <GrupoAcciones
          name={'acciones-hojaruta'}
          acciones={acciones}
          loading={loading}
          cantidadAccionesVisible={3}
        />
      )
    }

    const renderColumnaCheck = (hojaRuta: HojaRutaCRUDType) => {
      const seleccionado = seleccionados.some(
        (hr) => hr.id === hojaRuta.idHojaRuta
      )
      return (
        <Checkbox
          sx={{ margin: 0, padding: 0 }}
          checked={seleccionado}
          onChange={(e, seleccionado) => {
            handleAccionSeleccionar(hojaRuta, seleccionado)
          }}
        />
      )
    }

    const renderEtiquetas = (hojaRuta: HojaRutaCRUDType) => {
      if (hojaRuta.etiquetas.length === 0) return
      return (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            maxWidth: '700px',
            gap: 0.3,
            mt: 0.5,
          }}
        >
          {hojaRuta.etiquetas?.map((idEtiqueta) => {
            return (
              <Box key={idEtiqueta}>
                <EtiquetaLabel
                  idEtiqueta={idEtiqueta}
                  accionSeleccionar={() => {
                    cambiarDeRuta(`/admin/etiquetas/${idEtiqueta}`)
                  }}
                  accionEliminar={async () => {
                    const success = await accionRemoverEtiqueta(
                      hojaRuta.idHojaRuta,
                      idEtiqueta,
                      cargoSeleccionado
                    )
                    if (!success) return
                    await consultaListarHojasRuta()
                  }}
                />
              </Box>
            )
          })}
        </Box>
      )
    }

    const renderColumnaCite = (hojaRuta: HojaRutaCRUDType) => {
      const accionRevisar = armarAccionesHojaRuta(hojaRuta).find(
        (accion) => accion.name === 'revisar'
      )
      const mostrarInfoCompartido =
        (hojaRuta.cantidadUsuariosCompartidos ?? 0) > 0 &&
        hojaRuta.accionesPermitidas?.tabla?.includes(
          AccionPermitida.COMPARTIR
        ) === true
      const esBandejaAtendidos = tabBandeja !== TAB_BANDEJA_PENDIENTES

      return (
        <Box
          id={`id-hr-cite-${hojaRuta.idHojaRuta}`}
          sx={{
            ...(esBandejaAtendidos && {
              paddingLeft: '13px',
            }),
          }}
        >
          <Box display={'flex'} flexDirection={'row'}>
            {mostrarInfoCompartido && (
              <CloudDone
                sx={{
                  position: 'absolute',
                  left: esBandejaAtendidos ? -10 : -22,
                  top: 3,
                  fontSize: '20px',
                  color: '#FF9EB8',
                }}
              ></CloudDone>
            )}

            <CiteCustom
              maxWidth={'280px'}
              tipo={'hojaRuta'}
              cite={hojaRuta.cite}
              citePadre={hojaRuta.citeHojaRutaPadre}
              tieneBorde={true}
              tipoCopia={'chip'}
            />

            {TAB_BANDEJA_PENDIENTES === tabBandeja &&
              hojaRuta.mensajeTareasPendientes && (
                <Box
                  ml={'15px'}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    pr: '4px',
                    cursor: accionRevisar ? 'pointer' : undefined,
                  }}
                  maxWidth={'20px'}
                  onClick={() => {
                    if (accionRevisar && accionRevisar.onClick) {
                      accionRevisar.onClick()
                    }
                  }}
                >
                  <TooltipCustom
                    title={hojaRuta.mensajeTareasPendientes}
                    closeDelayDispositivoTactil={3000}
                  >
                    <Badge
                      badgeContent={hojaRuta.tareasPendientes}
                      color="primary"
                    >
                      <Icono fontSize={'medium'} color={'inherit'}>
                        notifications_active
                      </Icono>
                    </Badge>
                  </TooltipCustom>
                </Box>
              )}
          </Box>

          {renderEtiquetas(hojaRuta)}

          <AsuntoCustom contenido={hojaRuta.asunto} maxWidth="100%" />

          {TAB_BANDEJA_ARCHIVADOS !== tabBandeja && (
            <DondeEstaHojaRuta
              estaConmigo={hojaRuta.participanteConHojaRuta ? false : true}
              flexDirectionColum={xs ? true : false}
              persona={hojaRuta.participanteConHojaRuta?.nombrePersona}
              urlFotoPerfil={hojaRuta.participanteConHojaRuta?.srcFotoPerfil}
              genero={hojaRuta.participanteConHojaRuta?.genero}
              participante={
                hojaRuta.participanteConHojaRuta?.nombreParticipante
              }
            />
          )}
          {hojaRuta.estado === 'CERRADO' && hojaRuta.cerradoPor && (
            <>
              <Box display={'flex'} mt={1}>
                <TooltipCustom
                  title={
                    <>
                      <Box sx={{ maxWidth: '200px' }}>
                        <Typography variant="body2">
                          {hojaRuta.cerradoPor.motivoCierre}
                        </Typography>
                        <Typography variant="body2" color="primary">
                          Cerrado por:
                        </Typography>
                        <UsuarioCustom
                          persona={hojaRuta.cerradoPor.nombrePersona}
                          participante={hojaRuta.cerradoPor.nombreParticipante}
                          variantParticipante="body1"
                        />
                        <Typography variant="body2" color="primary">
                          Fecha:
                        </Typography>
                        <Typography variant="body2">
                          {obtenerFecha(
                            hojaRuta.cerradoPor.fecha,
                            'DD/MM/YYYY'
                          )}
                        </Typography>
                      </Box>
                    </>
                  }
                >
                  <Chip
                    variant="filled"
                    label="Cerrado"
                    color="primary"
                    size="small"
                  />
                </TooltipCustom>
              </Box>
            </>
          )}
          {hojaRuta.estado === 'EN_PROCESO' && hojaRuta.reabiertoPor && (
            <>
              <Box display={'flex'} mt={1}>
                <TooltipCustom
                  title={
                    <>
                      <Box sx={{ maxWidth: '200px' }}>
                        <Typography variant="body2">
                          {hojaRuta.reabiertoPor.motivoReapertura}
                        </Typography>
                        <Typography variant="body2" color="primary">
                          Reabierto por:
                        </Typography>
                        <UsuarioCustom
                          persona={hojaRuta.reabiertoPor.nombrePersona}
                          participante={
                            hojaRuta.reabiertoPor.nombreParticipante
                          }
                          variantParticipante="body1"
                        />
                        <Typography variant="body2" color="primary">
                          Fecha:
                        </Typography>
                        <Typography variant="body2">
                          {obtenerFecha(
                            hojaRuta.reabiertoPor.fecha,
                            'DD/MM/YYYY'
                          )}
                        </Typography>
                      </Box>
                    </>
                  }
                >
                  <Chip
                    variant="filled"
                    label="Reabierto"
                    color="primary"
                    size="small"
                  />
                </TooltipCustom>
              </Box>
            </>
          )}
        </Box>
      )
    }

    const renderColumnaDerivadoPor = (hojaRuta: HojaRutaCRUDType) => {
      return (
        <>
          {hojaRuta.valorDerivadoPor ? (
            <UsuarioCustom
              persona={hojaRuta.valorDerivadoPor.nombrePersona}
              participante={hojaRuta.valorDerivadoPor.nombreParticipante}
              proveido={hojaRuta.valorDerivadoPor.proveido}
              fecha={hojaRuta.valorDerivadoPor.fechaDerivacion}
              labelFecha={'Fecha derivación'}
              prioridad={{
                prioridad: hojaRuta.valorDerivadoPor?.prioridad,
                tiempoAtencion: hojaRuta.valorDerivadoPor?.tiempoAtencion,
              }}
              mostrarPrioridad={
                tabBandeja === TAB_BANDEJA_PENDIENTES ? true : false
              }
            />
          ) : (
            <>
              {hojaRuta.mensajeDerivadoPor && (
                <EtiquetaCustom
                  contenido={hojaRuta.mensajeDerivadoPor}
                  maxWidth={'350px'}
                />
              )}
            </>
          )}
        </>
      )
    }

    const renderColumnaDerivadoA = (hojaRuta: HojaRutaCRUDType) => {
      return (
        <>
          {hojaRuta.accionRealizada && (
            <EtiquetaCustom
              iconoContenido={'task_alt'}
              contenido={hojaRuta.accionRealizada}
              maxWidth={'300px'}
            />
          )}
          {hojaRuta.seAgrupoEn && (
            <Box
              mt={1}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '4px',
              }}
            >
              <Typography>Se agrupó en:</Typography>
              <CiteCustom
                maxWidth={'280px'}
                tipo={'hojaRuta'}
                cite={hojaRuta.seAgrupoEn.cite}
                tieneBorde={true}
                tipoCopia={'chip'}
              />
              <TextoTruncado
                text={hojaRuta.seAgrupoEn.fecha}
                variant={'body1'}
                color={'text.secondary'}
                icono="insert_invitation"
                flexDirectionColum={true}
                label="Fecha de agrupación"
                iconoTooltip="insert_invitation"
                textoTooltip={formatearFecha(hojaRuta.seAgrupoEn.fecha)}
                mostrarSiempreTooltip={true}
                contenidoLineas={1}
              />
            </Box>
          )}
          {hojaRuta.valorDerivadoA && (
            <Box mt={1}>
              <Typography variant="body2" color="primary">
                Derivado a:
              </Typography>
              <UsuarioCustom
                persona={hojaRuta.valorDerivadoA.nombrePersona}
                participante={hojaRuta.valorDerivadoA.nombreParticipante}
                proveido={hojaRuta.valorDerivadoA.proveido}
                fecha={hojaRuta.valorDerivadoA.fechaDerivacion}
                variantParticipante="body1"
                labelFecha={'Fecha derivación'}
              />
            </Box>
          )}
        </>
      )
    }

    const contenidoTabla: Array<Array<ReactNode>> = hojasRuta.map(
      (hojaRuta) => {
        if (tabBandeja === TAB_BANDEJA_PENDIENTES) {
          return [
            renderColumnaCheck(hojaRuta),
            renderColumnaCite(hojaRuta),
            renderColumnaDerivadoPor(hojaRuta),
            renderColumanAcciones(hojaRuta),
          ]
        }
        if (tabBandeja === TAB_BANDEJA_ATENDIDOS) {
          return [
            renderColumnaCite(hojaRuta),
            renderColumnaDerivadoPor(hojaRuta),
            renderColumnaDerivadoA(hojaRuta),
            renderColumanAcciones(hojaRuta),
          ]
        }
        if (tabBandeja === TAB_BANDEJA_ARCHIVADOS) {
          return [
            renderColumnaCite(hojaRuta),
            <>{obtenerFecha(hojaRuta.fechaCreacion, 'DD/MM/YYYY')}</>,
            renderColumanAcciones(hojaRuta),
          ]
        }
        return []
      }
    )

    return (
      <>
        <CustomDataTable
          titulo={'Hojas de ruta'}
          ocultarBarraTitulo
          descripcion={'Gestor de Hojas de ruta'}
          ocultarMensajeSinRegistro
          cargando={loading}
          columnas={
            tabBandeja === TAB_BANDEJA_PENDIENTES
              ? criteriosOrdenPendientes
              : tabBandeja === TAB_BANDEJA_ATENDIDOS
                ? criteriosOrdenAtendidos
                : tabBandeja === TAB_BANDEJA_ARCHIVADOS
                  ? criteriosOrdenArchivados
                  : []
          }
          contenidoTabla={contenidoTabla}
          paginacion={renderPaginacion()}
          cambioOrdenCriterios={(nuevoOrdenCriterios) => {
            if (tabBandeja === TAB_BANDEJA_PENDIENTES) {
              setCriteriosOrdenPendientes(nuevoOrdenCriterios)
            }
            if (tabBandeja === TAB_BANDEJA_PENDIENTES) {
              setCriteriosOrdenAtendidos(nuevoOrdenCriterios)
            }
            if (tabBandeja === TAB_BANDEJA_PENDIENTES) {
              setCriteriosOrdenArchivados(nuevoOrdenCriterios)
            }
            consultaListarHojasRuta({
              pagina: 1,
              orden: ordenFiltrado(nuevoOrdenCriterios).join(','),
            })
          }}
        />
      </>
    )
  }

  const handleAccionSeleccionar = (
    hojaRuta: HojaRutaCRUDType,
    seleccionado?: boolean
  ) => {
    if (seleccionado) {
      const nuevaSeleccion = [
        ...seleccionados.map((hr) => ({
          id: hr.id,
          cite: hr.cite,
          asunto: hr.asunto,
          estado: hr.estado,
        })),
        {
          id: hojaRuta.idHojaRuta,
          cite: hojaRuta.cite,
          asunto: hojaRuta.asunto,
          estado: hojaRuta.estado,
        },
      ]
      setSeleccionados(nuevaSeleccion)
    } else {
      const nuevaSeleccion = seleccionados
        .filter((hr) => hr.id !== hojaRuta.idHojaRuta)
        .map((hr) => ({
          id: hr.id,
          cite: hr.cite,
          asunto: hr.asunto,
          estado: hr.estado,
        }))
      setSeleccionados(nuevaSeleccion)
    }
  }

  const renderModoCard = () => {
    if (loading) {
      return <SkeletonCardSolicitud cantidad={12} animationWave={true} />
    } else {
      return (
        <Grid
          container
          sx={{ mt: 2 }}
          justifyContent={{
            xs: 'center',
            sm: 'flex-start',
            md: 'flex-start',
            lg: 'flex-start',
            xl: 'flex-start',
          }}
        >
          {hojasRuta.map((hojaRuta, hojaRutaIndex) => {
            const seleccionado = seleccionados.some(
              (hr) => hr.id === hojaRuta.idHojaRuta
            )
            return (
              <Fragment key={hojaRutaIndex}>
                <Grid
                  key={`solicitud-create`}
                  item
                  xs={12}
                  sm={6}
                  md={4}
                  lg={3}
                  container
                  justifyContent={'space-between'}
                >
                  <CardSolicitud
                    solicitud={hojaRuta}
                    tabValue={tabBandeja || TAB_BANDEJA_PENDIENTES}
                    ocultarCheckSeleccion={
                      tabBandeja !== TAB_BANDEJA_PENDIENTES
                    }
                    acciones={armarAccionesHojaRuta(hojaRuta)}
                    accionSeleccionar={(seleccionado) => {
                      handleAccionSeleccionar(hojaRuta, seleccionado)
                    }}
                    seleccionado={seleccionado}
                  />
                </Grid>
              </Fragment>
            )
          })}
        </Grid>
      )
    }
  }

  const renderPaginacion = () => {
    if (!pagina || !limite) return <></>
    return (
      <Box>
        <Paginacion
          pagina={pagina}
          limite={limite}
          total={total}
          cambioPagina={(nuevaPagina) => {
            consultaListarHojasRuta({
              pagina: nuevaPagina,
            })
          }}
          cambioLimite={(nuevoLimite) => {
            consultaListarHojasRuta({
              pagina: 1,
              limite: nuevoLimite,
            })
          }}
        />
      </Box>
    )
  }

  const tableHandler: () => TableRefProps = () => ({
    refresh: (paramsConsulta, _valorInicial) => {
      consultaListarHojasRuta(paramsConsulta, _valorInicial)
    },
    inicializarTabla,
  })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, tableHandler, [])

  return (
    <>
      {hojaRutaSeleccionado && hojaRutaSeleccionado.idHojaRuta && (
        <TabSeguimientoHojaRuta
          idHojaRuta={hojaRutaSeleccionado.idHojaRuta}
          mostrarTitulo={false}
          esModal={true}
          abrirModal={abrirModalSeguimiento}
          cerrarSeguimientoHR={cerrarModalAprobacionHR}
        />
      )}
      <MainContainer>
        <Accordion expanded={filtroVisible}>
          <Box display={'flex'} alignItems={'center'} width={'100%'}>
            <Box width={'100%'}>{renderTabBandeja()}</Box>
          </Box>
          <AccordionDetails sx={{ m: 0, p: 0 }}>
            {renderFiltros()}
          </AccordionDetails>
        </Accordion>

        {modoVistaTablaSeleccionado === ParamModoVistaPresentacion.CARD &&
          renderModoCard()}

        {modoVistaTablaSeleccionado === ParamModoVistaPresentacion.LIST &&
          renderModoTabla()}

        {!loading &&
          hojasRuta.length === 0 &&
          !filtroVisible &&
          tabBandeja === TAB_BANDEJA_PENDIENTES && (
            <RecursoNoDisponible
              mensaje={`No tiene hojas de ruta pendientes`}
              rutaImagen="/img/intercambio.png"
            />
          )}

        {!loading &&
          hojasRuta.length === 0 &&
          !filtroVisible &&
          tabBandeja === TAB_BANDEJA_ATENDIDOS && (
            <RecursoNoDisponible
              mensaje={`No tiene hojas de ruta atendidas`}
              rutaImagen="/img/intercambio.png"
            />
          )}

        {!loading &&
          hojasRuta.length === 0 &&
          !filtroVisible &&
          tabBandeja === TAB_BANDEJA_ARCHIVADOS && (
            <RecursoNoDisponible
              mensaje={`No tiene hojas de ruta archivadas`}
              rutaImagen="/img/intercambio.png"
            />
          )}

        {!loading && hojasRuta.length === 0 && filtroVisible && (
          <RecursoNoDisponible
            mensaje="No se encontraron hojas de ruta"
            rutaImagen="/img/londra-error.png"
          />
        )}

        {!loading &&
          total > 10 &&
          modoVistaTablaSeleccionado === ParamModoVistaPresentacion.CARD &&
          renderPaginacion()}
      </MainContainer>

      <ConfirmDialog ref={confirmRef} />
      <FormAsignarEtiqueta ref={asignarEtiquetaRef} />
      <FormNuevoDocumento ref={nuevoDocRef} />
      <FormArguparHojaRuta ref={agruparRef} />

      <ModalCompartir
        ref={modalRef}
        theme={theme}
        tipo={ParamTipoCompartir.HOJA_RUTA}
      />
    </>
  )
}

export const TablaHojasRuta = forwardRef(TableComponent)
