'use client'
import { MainContainer } from '@/components/containers'
import { TabNavegacionV2 } from '@/components/TabNavegacion/TabNavegacionV2'
import {
  ModoPresentacion,
  useSolicitudQueryParams,
} from '@/context/SolicitudQueryParamsProvider'
import {
  AccionItem,
  AccionPermitida,
  HojaRutaCRUDType,
} from '@/types/hojaRutaTypes'
import { delay } from '@/utils'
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
import { Fragment, ReactNode, useEffect, useRef, useState } from 'react'
import { CardSolicitud, FiltroSolicitudes } from '../../../(compartidos)'
import { SkeletonCardSolicitud } from '../../../(compartidos)/card-solicitud/SkeletonCardSolicitud'
import { HojaRutaItem } from '../../../(compartidos)/form-agrupar-hoja-ruta/FormAgruparHojaRuta'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import {
  AsignarEtiquetaRef,
  FormAsignarEtiqueta,
} from '../../../(funcionario)/hojas-ruta/ui/FormAsignarEtiqueta'
import { useEtiquetas } from '@/context/EtiquetasProvider'
import { useSession } from '@/hooks'
import { Constantes, IdRolEnum } from '@/config/Constantes'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import { EtiquetaLabel } from '../../../(funcionario)/hojas-ruta/ui/EtiquetaLabel'
import { CloudDone } from '@mui/icons-material'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { Icono } from '@/components/Icono'
import { AsuntoCustom } from '@/components/etiquetaContenido/AsuntoCustom'
import { DondeEstaHojaRuta } from '@/components/etiquetaContenido/DondeEstaHojaRuta'
import { UsuarioCustom } from '@/components/etiquetaContenido/UsuarioCustom'
import { formatearFecha, obtenerFecha } from '@/utils/fechas'
import { EtiquetaCustom } from '@/components/etiquetaContenido/etiquetaCustom'
import { TextoTruncado } from '@/components/etiquetaContenido/TextoTruncado'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { Paginacion } from '@/components/datatable/Paginacion'
import { ordenFiltrado } from '@/utils/orden'
import { useAuth } from '@/context/AuthProvider'
import { useSearchParams } from 'next/navigation'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { TabSeguimientoHojaRuta } from '../../../(compartidos)/seguimiento-hoja-ruta/TapSeguimientoHojaRuta'
import ModalCompartir, {
  ModalAbrirCompartir,
} from '@/components/compartir/ModalCompartir'
import { ParamTipoCompartir } from '@/types/compartirTypes'

const TAB_BANDEJA_PENDIENTES = 0
const TAB_BANDEJA_ATENDIDOS = 1
const TAB_BANDEJA_ARCHIVADOS = 2

type TableHojasRutaComponentProps = {
  etiqueta?: string
}

export const TableHojasRutaComponent = (
  props: TableHojasRutaComponentProps
) => {
  const {
    inicializarQueryParams,
    limite,
    pagina,
    filtros,
    tabBandeja,
    actualizarQueryParams,
    mostrarFiltro,
    switchMostrarFiltro,
    obtenerOrden,
    orden,
    modo,
    modoCardActivado,
    modoListActivado,
    activarModoCard,
    activarModoList,
  } = useSolicitudQueryParams()
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const { sesionPeticionDatos } = useSession()
  const { accionAgregarEtiqueta, accionRemoverEtiqueta } = useEtiquetas()
  const { rolUsuario } = useAuth()
  const searchParams = useSearchParams()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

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

  const [criteriosOrdenPendientes, setCriteriosOrdenPendientes] = useState<
    CriterioOrdenType[]
  >([])
  const [criteriosOrdenAtendidos, setCriteriosOrdenAtendidos] = useState<
    CriterioOrdenType[]
  >([])
  const [criteriosOrdenArchivados, setCriteriosOrdenArchivados] = useState<
    CriterioOrdenType[]
  >([])

  const [loading, setLoading] = useState<boolean>(false)

  const confirmRef = useRef<ConfirmRef>(null)
  const asignarEtiquetaRef = useRef<AsignarEtiquetaRef>(null)
  const modalRef = useRef<ModalAbrirCompartir>(null)

  const [hojasRuta, setHojasRuta] = useState<HojaRutaCRUDType[]>([])
  const [seleccionados, setSeleccionados] = useState<Array<HojaRutaItem>>([])
  const [total, setTotal] = useState(0)

  // #region PETICIÓN
  const obtenerSolicitudes = async (opt: {
    tabBandeja?: number
    pagina?: number
    limite?: number
    filtros: { [key: string]: string }
    orden: string | null
    modo: ModoPresentacion
  }) => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      total: number
      filas: HojaRutaCRUDType[]
    }>({
      tipo: 'get',
      url:
        opt.tabBandeja === TAB_BANDEJA_PENDIENTES
          ? `${Constantes.baseUrl}/solicitudes`
          : opt.tabBandeja === TAB_BANDEJA_ATENDIDOS
            ? `${Constantes.baseUrl}/solicitudes/atendidas`
            : opt.tabBandeja === TAB_BANDEJA_ARCHIVADOS
              ? `${Constantes.baseUrl}/hojas-ruta/archivadas`
              : `${Constantes.baseUrl}/solicitudes/otro`,
      params: {
        pagina: opt.pagina,
        limite: opt.limite,
        ...opt.filtros,
        ...(props.etiqueta ? { etiqueta: props.etiqueta } : {}),
        orden: opt.orden,
      },
    })
    setLoading(false)
    if (!esCorrecto || !datos) return
    setHojasRuta(datos.filas)
    setTotal(datos.total)
    actualizarQueryParams({
      limite: String(opt.limite),
      pagina: String(opt.pagina),
      tabBandeja: String(opt.tabBandeja),
      filtros: opt.filtros,
      orden: opt.orden,
      modo: opt.modo,
      etiqueta: props.etiqueta || null,
    })
  }

  // #region FUNCIONES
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

  const abrirModalCompartirDocumento = (idHojaRuta: string, cite: string) => {
    if (modalRef.current) {
      modalRef.current.abrirModalCompartir(idHojaRuta, cite)
    }
  }

  // #region ACCIONES PETICIÓN
  /** @deprecated */
  const verificaCierreHojaRuta = async (idHojaRuta: string) => {
    return await sesionPeticionDatos<{
      advertencia: string
      mostrarAdvertencia: boolean
    }>({
      tipo: 'get',
      url: `${Constantes.baseUrl}/solicitudes/${idHojaRuta}/verificar-cierre`,
      mostrarMensajeExito: false,
    })
  }

  /** @deprecated */
  const cerrarHojaRuta = async (idHojaRuta: string, justificacion: string) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/solicitudes/${idHojaRuta}/cerrar`,
      mostrarMensajeExito: true,
      body: {
        justificacion,
      },
    })
    return esCorrecto
  }

  const archivarHojaRuta = async (idHojaRuta: string) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/solicitudes/archivar`,
      mostrarMensajeExito: true,
      body: {
        idsHojaRuta: [idHojaRuta],
      },
    })
    return esCorrecto
  }

  const reabrirHojaRuta = async (idHojaRuta: string, justificacion: string) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'patch',
      url: `${Constantes.baseUrl}/solicitudes/${idHojaRuta}/reabrir`,
      mostrarMensajeExito: true,
      body: {
        justificacion,
      },
    })
    return esCorrecto
  }

  const desarchivarHojaRuta = async (idHojaRuta: string) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/solicitudes/desarchivar`,
      mostrarMensajeExito: true,
      body: {
        idsHojaRuta: [idHojaRuta],
      },
    })
    return esCorrecto
  }

  //   #region ACCIONES TABLA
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

  // #region RENDERIZADO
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
            </Typography>
            {props.etiqueta && (
              <Box sx={{ mx: { xs: 0, sm: 1 } }}>
                <EtiquetaLabel
                  idEtiqueta={props.etiqueta}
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
        itemSeleccionado={tabBandeja}
        onChange={(tabIndex) => {
          obtenerSolicitudes({
            limite,
            pagina: 1,
            tabBandeja: tabIndex,
            filtros,
            orden,
            modo,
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

  const armarAccionesTabla = () => {
    const acciones: AccionItem[] = []

    acciones.push({
      name: 'buscar',
      icono: 'search',
      label: 'Buscar',
      onClick: switchMostrarFiltro,
    })

    if (modoCardActivado()) {
      acciones.push({
        tipoAccion: 'ordenacion',
        name: 'ordenar',
        icono: 'sort',
        label: 'Ordenar',
        itemsOrdenacion:
          TAB_BANDEJA_ATENDIDOS === tabBandeja
            ? criteriosOrdenAtendidos
            : TAB_BANDEJA_PENDIENTES === tabBandeja
              ? criteriosOrdenPendientes
              : criteriosOrdenArchivados,
        onSelectItemOrdenacion: (ordenCriterios) => {
          if (tabBandeja === TAB_BANDEJA_PENDIENTES) {
            setCriteriosOrdenPendientes(ordenCriterios)
          } else if (tabBandeja === TAB_BANDEJA_ATENDIDOS) {
            setCriteriosOrdenAtendidos(ordenCriterios)
          } else if (tabBandeja === TAB_BANDEJA_ARCHIVADOS) {
            setCriteriosOrdenArchivados(ordenCriterios)
          }

          obtenerSolicitudes({
            limite,
            pagina,
            filtros,
            tabBandeja,
            orden: ordenFiltrado(ordenCriterios).join(','),
            modo,
          })
        },
        disabled: loading,
      })
    }

    acciones.push({
      name: 'actualizar',
      icono: 'refresh',
      label: 'Actualizar',
      onClick: () => {
        obtenerSolicitudes({
          limite,
          pagina,
          tabBandeja,
          filtros,
          orden,
          modo,
        })
      },
    })

    if (modoCardActivado()) {
      acciones.push({
        name: 'activar_modo_lista',
        icono: 'view_module',
        label: 'Ver en modo tabla',
        onClick: activarModoList,
        disabled: loading,
      })
    }
    if (modoListActivado()) {
      acciones.push({
        name: 'activar_modo_card',
        icono: 'grid_view_icon',
        label: 'Ver en modo card',
        onClick: activarModoCard,
        disabled: loading,
      })
    }

    return acciones
  }

  const renderFiltros = () => {
    return (
      <Box>
        <FiltroSolicitudes
          filtros={filtros}
          mostrarFiltro={mostrarFiltro}
          cargando={loading}
          tabBandeja={tabBandeja}
          mostrarFiltroEstado={false}
          onChange={(nuevoFiltro) => {
            const sinCambios =
              JSON.stringify(nuevoFiltro) === JSON.stringify(filtros)
            if (sinCambios) {
              return
            }
            obtenerSolicitudes({
              limite,
              pagina: 1,
              tabBandeja,
              filtros: nuevoFiltro,
              orden,
              modo,
            })
          }}
        />
      </Box>
    )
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
            obtenerSolicitudes({
              pagina: nuevaPagina,
              limite,
              tabBandeja,
              filtros,
              orden,
              modo,
            })
          }}
          cambioLimite={(nuevoLimite) => {
            obtenerSolicitudes({
              pagina: 1,
              limite: nuevoLimite,
              tabBandeja,
              filtros,
              orden,
              modo,
            })
          }}
        />
      </Box>
    )
  }

  const armarAccionesHojaRuta = (hojaRuta: HojaRutaCRUDType) => {
    const acciones: AccionItem[] = []

    if (hojaRuta.accionesPermitidas.tabla.includes(AccionPermitida.VER)) {
      acciones.push({
        name: 'revisar',
        label: 'Revisar',
        icono: 'visibility',
        onClick: () => {
          cambiarDeRuta(
            `/admin/bandeja-salida/${hojaRuta.idHojaRuta}/documentos`
          )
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
          cambiarDeRuta(`/admin/bandeja-salida/${hojaRuta.idHojaRuta}`)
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
              result.etiqueta.value
            )
            if (!success) return
            obtenerSolicitudes({
              pagina: 1,
              limite,
              tabBandeja,
              filtros,
              orden,
              modo,
            })
          },
        })
      },
    })

    if (
      hojaRuta.accionesPermitidas.tabla.includes(
        AccionPermitida.CERRAR_SOLICITUD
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
              obtenerSolicitudes({
                pagina: 1,
                limite,
                tabBandeja,
                filtros,
                orden,
                modo,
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
          obtenerSolicitudes({
            pagina: 1,
            limite,
            tabBandeja,
            filtros,
            orden,
            modo,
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
              obtenerSolicitudes({
                pagina: 1,
                limite,
                tabBandeja,
                filtros,
                orden,
                modo,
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
              obtenerSolicitudes({
                pagina: 1,
                limite,
                tabBandeja,
                filtros,
                orden,
                modo,
              })
            },
          })
        },
      })
    }

    return acciones
  }

  // #region VISTA TABLAS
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
                      tabBandeja !== TAB_BANDEJA_PENDIENTES ||
                      rolUsuario?.idRol === IdRolEnum.GESTOR_SALIDA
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
                    cambiarDeRuta(`/admin/gestor-etiquetas/${idEtiqueta}`)
                  }}
                  accionEliminar={async () => {
                    const success = await accionRemoverEtiqueta(
                      hojaRuta.idHojaRuta,
                      idEtiqueta
                    )
                    if (!success) return
                    await obtenerSolicitudes({
                      pagina: 1,
                      limite,
                      tabBandeja,
                      filtros,
                      orden,
                      modo,
                    })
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

      return (
        <Box
          sx={{
            paddingLeft: '13px',
          }}
        >
          <Box display={'flex'} position={'relative'} flexDirection={'row'}>
            {mostrarInfoCompartido && (
              <CloudDone
                sx={{
                  position: 'absolute',
                  left: -22,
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
            ...(rolUsuario?.idRol !== IdRolEnum.GESTOR_SALIDA
              ? [renderColumnaCheck(hojaRuta)]
              : []),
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
            obtenerSolicitudes({
              pagina: 1,
              limite,
              orden: ordenFiltrado(nuevoOrdenCriterios).join(','),
              tabBandeja,
              filtros,
              modo,
            })
          }}
        />
      </>
    )
  }

  // #region INICIAL
  useEffect(() => {
    if (rolUsuario?.idRol !== IdRolEnum.GESTOR_SALIDA) {
      return
    }
    const queryParams = inicializarQueryParams(searchParams)

    obtenerSolicitudes({
      limite: Number(queryParams.limite),
      pagina: Number(queryParams.pagina),
      tabBandeja: Number(queryParams.tabBandeja),
      filtros: queryParams.filtros,
      orden: queryParams.orden,
      modo: queryParams.modo as ModoPresentacion,
    })
    setCriteriosOrdenPendientes([
      ...(rolUsuario?.idRol !== IdRolEnum.GESTOR_SALIDA
        ? [{ campo: '', nombre: '' }]
        : []),
      {
        campo: 'cite',
        nombre: 'Hoja de ruta',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'cite'),
      },
      {
        campo: 'enviadoPor',
        nombre: 'Derivado por',
      },
      { campo: 'acciones', nombre: 'Acciones', width: '180px' },
    ])
    setCriteriosOrdenAtendidos([
      {
        campo: 'cite',
        nombre: 'Hoja de ruta',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'cite'),
      },
      {
        campo: 'enviadoPor',
        nombre: 'Enviado por',
      },
      {
        campo: 'derivadoA',
        nombre: 'Derivado a',
      },
      { campo: 'acciones', nombre: 'Acciones', width: '180px' },
    ])
    setCriteriosOrdenArchivados([
      {
        campo: 'cite',
        nombre: 'Hoja de ruta',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'cite'),
      },
      {
        campo: 'fechaCreacion',
        nombre: 'Fecha de creación',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'fechaCreacion'),
      },
      { campo: 'acciones', nombre: 'Acciones', width: '180px' },
    ])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolUsuario])

  return (
    <>
      <MainContainer>
        <Accordion expanded={mostrarFiltro}>
          <Box display={'flex'} alignItems={'center'} width={'100%'}>
            <Box width={'100%'}>{renderTabBandeja()}</Box>
          </Box>
          <AccordionDetails sx={{ m: 0, p: 0 }}>
            {renderFiltros()}
          </AccordionDetails>
        </Accordion>
        {modoCardActivado() && renderModoCard()}
        {modoListActivado() && renderModoTabla()}
        {!loading &&
          hojasRuta.length === 0 &&
          !mostrarFiltro &&
          tabBandeja === TAB_BANDEJA_PENDIENTES && (
            <RecursoNoDisponible
              mensaje={`No tiene hojas de ruta pendientes`}
              rutaImagen="/img/intercambio.png"
            />
          )}
        {!loading &&
          hojasRuta.length === 0 &&
          !mostrarFiltro &&
          tabBandeja === TAB_BANDEJA_ATENDIDOS && (
            <RecursoNoDisponible
              mensaje={`No tiene hojas de ruta atendidas`}
              rutaImagen="/img/intercambio.png"
            />
          )}
        {!loading && hojasRuta.length === 0 && mostrarFiltro && (
          <RecursoNoDisponible
            mensaje="No se encontraron hojas de ruta"
            rutaImagen="/img/londra-error.png"
          />
        )}

        {!loading && total > 10 && modoCardActivado() && renderPaginacion()}
      </MainContainer>

      <ConfirmDialog ref={confirmRef} />

      {abrirModalSeguimiento && (
        <>
          {hojaRutaSeleccionado.idHojaRuta && (
            <TabSeguimientoHojaRuta
              idHojaRuta={hojaRutaSeleccionado.idHojaRuta}
              mostrarTitulo={false}
              abrirModal={abrirModalSeguimiento}
              cerrarSeguimientoHR={cerrarModalAprobacionHR}
            />
          )}
        </>
      )}

      <FormAsignarEtiqueta ref={asignarEtiquetaRef} />

      <ModalCompartir
        ref={modalRef}
        theme={theme}
        tipo={ParamTipoCompartir.HOJA_RUTA}
      />
    </>
  )
}
