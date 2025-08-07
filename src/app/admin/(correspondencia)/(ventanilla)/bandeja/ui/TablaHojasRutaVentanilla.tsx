import { usePermisos, useSession } from '@/hooks'
import { Constantes, IdRolEnum } from '@/config/Constantes'
import React, {
  forwardRef,
  Fragment,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Accordion,
  AccordionDetails,
  Box,
  Chip,
  Grid,
  Typography,
} from '@mui/material'
import { MainContainer } from '@/components/containers'
import { Paginacion } from '@/components/datatable/Paginacion'
import { useSearchParams } from 'next/navigation'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import { TabNavegacionV2 } from '@/components/TabNavegacion/TabNavegacionV2'
import {
  AccionItem,
  AccionPermitida,
  HojaRutaCRUDType,
  HojaRutaInfo,
} from '@/types/hojaRutaTypes'
import { useAuth } from '@/context/AuthProvider'
import {
  ModoPresentacion,
  useSolicitudQueryParams,
} from '@/context/SolicitudQueryParamsProvider'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { ordenFiltrado } from '@/utils/orden'
import { delay } from '@/utils'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { AsuntoCustom } from '@/components/etiquetaContenido/AsuntoCustom'
import { RemitenteCustom } from '@/components/etiquetaContenido/RemitenteCustom'
import { UsuarioCustom } from '@/components/etiquetaContenido/UsuarioCustom'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { obtenerFecha } from '@/utils/fechas'
import { useHojaRuta } from '@/context/HojaRutaProvider'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { CardSolicitud, FiltroSolicitudes } from '../../../(compartidos)'
import { SkeletonCardSolicitud } from '../../../(compartidos)/card-solicitud/SkeletonCardSolicitud'
import { TabSeguimientoHojaRuta } from '../../../(compartidos)/seguimiento-hoja-ruta/TapSeguimientoHojaRuta'
import { EtiquetaLabel } from '../../../(funcionario)/hojas-ruta/ui/EtiquetaLabel'
import {
  AsignarEtiquetaRef,
  FormAsignarEtiqueta,
} from '../../../(funcionario)/hojas-ruta/ui/FormAsignarEtiqueta'
import { useEtiquetas } from '@/context/EtiquetasProvider'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'

const TAB_BANDEJA_PENDIENTES = 0
const TAB_BANDEJA_ATENDIDOS = 1

type Props = {
  etiqueta: string | null
}

type Refs = {}

const TableSolicitudesComponent = (
  { etiqueta }: Props,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _ref: React.Ref<Refs>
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
  const { verificarCierreSolicitud, cerrarSolicitud, procesandoAccion } =
    useHojaRuta()
  const searchParams = useSearchParams()
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const { sesionPeticionDatos } = useSession()
  const { rolUsuario, cargoSeleccionado } = useAuth()
  const [loading, setLoading] = useState<boolean>(false)
  const confirmRef = useRef<ConfirmRef>(null)
  const [total, setTotal] = useState<number>(0)
  const [solicitudes, setSolicitudes] = useState<HojaRutaCRUDType[]>([])

  const { accionAgregarEtiqueta, accionRemoverEtiqueta } = useEtiquetas()
  const asignarEtiquetaRef = useRef<AsignarEtiquetaRef>(null)

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([])

  const [ordenCriteriosAtendidos, setOrdenCriteriosAtendidos] = useState<
    Array<CriterioOrdenType>
  >([])
  const { permisos } = usePermisos()

  useEffect(() => {
    if (
      rolUsuario?.idRol !== IdRolEnum.VENTANILLA &&
      rolUsuario?.idRol !== IdRolEnum.GESTOR_CORRESPONDENCIA
    ) {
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
    setOrdenCriterios([
      {
        campo: 'cite',
        nombre: 'Hoja de ruta',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'cite'),
      },
      {
        campo: 'remitente',
        nombre: 'Remitente',
      },
      {
        campo: 'enviadoPor',
        nombre: 'Enviado por',
      },
      {
        campo: 'recepcion',
        nombre: 'Usuario recepción',
        width: '180px',
      },
      { campo: 'acciones', nombre: 'Acciones', width: '180px' },
    ])
    setOrdenCriteriosAtendidos([
      {
        campo: 'cite',
        nombre: 'Hoja de ruta',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'cite'),
      },
      {
        campo: 'remitente',
        nombre: 'Remitente',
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolUsuario])

  // #region PETICIONES
  const obtenerSolicitudes = async (opt: {
    tabBandeja: number
    pagina: number
    limite: number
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
            : `${Constantes.baseUrl}/solicitudes/otro`,
      params: {
        pagina: opt.pagina,
        limite: opt.limite,
        ...opt.filtros,
        ...(etiqueta ? { etiqueta: etiqueta } : {}),
        orden: opt.orden,
      },
    })
    setLoading(false)
    if (!esCorrecto || !datos) return
    setSolicitudes(datos.filas)
    setTotal(datos.total)
    actualizarQueryParams({
      limite: String(opt.limite),
      pagina: String(opt.pagina),
      tabBandeja: String(opt.tabBandeja),
      filtros: opt.filtros,
      orden: opt.orden,
      modo: opt.modo,
      etiqueta: etiqueta || null,
    })
  }

  const eliminarSolicitud = async (idHojaRuta: string) => {
    await sesionPeticionDatos({
      tipo: 'delete',
      url: `${Constantes.baseUrl}/solicitudes/${idHojaRuta}`,
    })
  }

  const consultaObtenerSolicitud = async (idHojaRuta: string) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<HojaRutaInfo>({
      url: `${Constantes.baseUrl}/hojas-ruta/${idHojaRuta}`,
      tipo: 'get',
    })
    if (!esCorrecto || !datos) return
    return datos
  }

  //#region SEGUIMIENTO HOJA DE RUTA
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

  // #region RENDERIZADO
  const armarAccionesSolicitud = (solicitud: HojaRutaCRUDType) => {
    const acciones: AccionItem[] = []

    if (
      solicitud.accionesPermitidas.tabla.includes(AccionPermitida.EDITAR) &&
      tabBandeja === TAB_BANDEJA_PENDIENTES
    ) {
      acciones.push({
        name: 'editar',
        label: 'Editar',
        icono: 'edit',
        onClick: () => {
          cambiarDeRuta(`/admin/recepcionar/${solicitud.idHojaRuta}`)
        },
      })
    }

    if (solicitud.accionesPermitidas.tabla.includes(AccionPermitida.VER)) {
      acciones.push({
        name: 'ver',
        label: 'Ver',
        icono: 'visibility',
        onClick: async () => {
          const hojaRuta = await consultaObtenerSolicitud(solicitud.idHojaRuta)
          const documento = hojaRuta?.documentoPrincipal
          if (documento) {
            cambiarDeRuta(`/admin/bandeja/hojas-ruta/${solicitud.idHojaRuta}`)
          }
        },
      })
    }

    if (
      solicitud.accionesPermitidas.tabla.includes(AccionPermitida.DERIVAR) &&
      tabBandeja === TAB_BANDEJA_PENDIENTES
    ) {
      acciones.push({
        name: 'derivar',
        label: 'Derivar',
        icono: 'send',
        disabled: loading,
        onClick: async () => {
          const hojaRuta = await consultaObtenerSolicitud(solicitud.idHojaRuta)
          const documento = hojaRuta?.documentoPrincipal
          if (documento) {
            cambiarDeRuta(`/admin/bandeja/hojas-ruta/${solicitud.idHojaRuta}`)
          }
        },
      })
    }

    if (
      solicitud.accionesPermitidas.tabla.includes(AccionPermitida.SEGUIMIENTO)
    ) {
      acciones.push({
        name: 'seguimiento',
        label: 'Seguimiento',
        icono: 'timeline_icon',
        onClick: () => {
          abrirModalSeguimientoHR(
            solicitud.idHojaRuta,
            solicitud.cite,
            solicitud.citeHojaRutaPadre || null
          )
        },
      })
    }

    if (
      solicitud.accionesPermitidas.tabla.includes(AccionPermitida.ELIMINAR) &&
      tabBandeja === TAB_BANDEJA_PENDIENTES
    ) {
      acciones.push({
        name: 'eliminar',
        label: 'Eliminar',
        icono: 'delete',
        onClick: () => {
          confirmRef.current?.open({
            message: `Estás seguro de eliminar la solicitud, se perderá toda la información que registraste. ¿Deseas continuar?`,
            title: 'Eliminar solicitud',
            onAccept: async () => {
              await eliminarSolicitud(solicitud.idHojaRuta)
              await obtenerSolicitudes({
                limite,
                pagina: 1,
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
      solicitud.accionesPermitidas?.tabla?.includes(
        AccionPermitida.CERRAR_SOLICITUD
      )
    ) {
      acciones.push({
        name: 'cerrar',
        icono: 'lock',
        label: 'Cerrar Solicitud',
        color: 'error',
        variant: 'outlined',
        tipoAccion: 'boton',
        disabled: procesandoAccion,
        onClick: async () => {
          const { sePuedeCerrar, mostrarAdvertencia, advertencia } =
            await verificarCierreSolicitud(solicitud.idHojaRuta)
          if (!sePuedeCerrar) return
          confirmRef.current?.open({
            title: 'Cerrar hoja de ruta',
            message: mostrarAdvertencia ? advertencia : undefined,
            formEnabled: true,
            onAccept: async (datosConfirmacion) => {
              const success = await cerrarSolicitud(
                solicitud.idHojaRuta,
                datosConfirmacion.mensaje || ''
              )
              if (!success) return
              await obtenerSolicitudes({
                limite,
                pagina: 1,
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
              solicitud.idHojaRuta,
              result.etiqueta.value,
              cargoSeleccionado // TODO: verificar que no solo sea cargo
            )
            if (!success) return
            obtenerSolicitudes({
              limite,
              pagina,
              filtros,
              tabBandeja,
              orden: ordenFiltrado(ordenCriterios).join(','),
              modo,
            })
          },
        })
      },
    })

    return acciones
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
            ? ordenCriteriosAtendidos
            : ordenCriterios,
        onSelectItemOrdenacion: (ordenCriterios) => {
          if (tabBandeja === TAB_BANDEJA_PENDIENTES) {
            setOrdenCriterios(ordenCriterios)
          } else if (tabBandeja === TAB_BANDEJA_ATENDIDOS) {
            setOrdenCriteriosAtendidos(ordenCriterios)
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

    if (
      (permisos.create && tabBandeja === TAB_BANDEJA_PENDIENTES) ||
      rolUsuario?.idRol === IdRolEnum.VENTANILLA
    ) {
      acciones.push({
        name: 'nueva_solicitud',
        icono: 'add',
        label: 'Recepcionar',
        tipoAccion: 'boton',
        disabled: loading,
        onClick: () => {
          cambiarDeRuta('/admin/recepcionar')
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
        items={[{ label: 'Pendientes' }, { label: 'Atendidas' }]}
        acciones={armarAccionesTabla()}
      />
    )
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

  const renderModoTabla = () => {
    const renderColumanAcciones = (hojaRuta: HojaRutaCRUDType) => {
      const acciones = armarAccionesSolicitud(hojaRuta)
      return (
        <GrupoAcciones
          name={'acciones-solicitud'}
          acciones={acciones}
          loading={loading}
        />
      )
    }

    const renderColumnaCite = (hojaRuta: HojaRutaCRUDType) => {
      return (
        <>
          <CiteCustom
            tipo={'hojaRuta'}
            cite={hojaRuta.cite}
            citePadre={hojaRuta.citeHojaRutaPadre}
            tieneBorde={true}
            tipoCopia={'chip'}
          />

          {renderEtiquetas(hojaRuta)}

          <AsuntoCustom contenido={hojaRuta.asunto} maxWidth={'300px'} />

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
        </>
      )
    }

    const renderColumnaRemitente = (hojaRuta: HojaRutaCRUDType) => {
      if (!hojaRuta.remitente) return <></>
      return (
        <RemitenteCustom
          tipoSolicitante={hojaRuta.remitente.tipoSolicitante}
          persona={hojaRuta.remitente.nombrePersona}
          fecha={obtenerFecha(hojaRuta.remitente.fechaCreacion, 'DD/MM/YYYY')}
          entidad={hojaRuta.remitente.titulo}
        />
      )
    }

    const renderColumnaDerivadoPor = (hojaRuta: HojaRutaCRUDType) => {
      if (!hojaRuta.valorDerivadoPor) return <></>
      return (
        <UsuarioCustom
          persona={hojaRuta.valorDerivadoPor.nombrePersona}
          participante={
            hojaRuta.valorDerivadoPor.tipoParticipante === 'ENTIDAD'
              ? hojaRuta.valorDerivadoPor.nombreParticipante
              : 'Ciudadano Digital'
          }
          proveido={hojaRuta.valorDerivadoPor.proveido}
          fecha={hojaRuta.valorDerivadoPor.fechaDerivacion}
        />
      )
    }

    const renderColumnaDerivadoA = (hojaRuta: HojaRutaCRUDType) => {
      if (!hojaRuta.valorDerivadoA) return <></>
      return (
        <UsuarioCustom
          persona={hojaRuta.valorDerivadoA.nombrePersona}
          participante={hojaRuta.valorDerivadoA.nombreParticipante}
          proveido={hojaRuta.valorDerivadoA.proveido}
          fecha={hojaRuta.valorDerivadoA.fechaDerivacion}
        />
      )
    }

    const renderColumnaRecepcion = (hojaRuta: HojaRutaCRUDType) => {
      if (!hojaRuta.nombreVentanillaRecepcion) return <></>
      return (
        <UsuarioCustom
          persona={hojaRuta.nombreVentanillaRecepcion}
          iconoPersona={'person'}
        />
      )
    }

    const contenidoTabla: Array<Array<ReactNode>> = solicitudes.map(
      (solicitud) => {
        if (tabBandeja === TAB_BANDEJA_PENDIENTES) {
          return [
            renderColumnaCite(solicitud),
            renderColumnaRemitente(solicitud),
            renderColumnaDerivadoPor(solicitud),
            renderColumnaRecepcion(solicitud),
            renderColumanAcciones(solicitud),
          ]
        }
        if (tabBandeja === TAB_BANDEJA_ATENDIDOS) {
          return [
            renderColumnaCite(solicitud),
            renderColumnaRemitente(solicitud),
            renderColumnaDerivadoPor(solicitud),
            renderColumnaDerivadoA(solicitud),
            renderColumanAcciones(solicitud),
          ]
        }
        return []
      }
    )

    return (
      <>
        <CustomDataTable
          titulo={'Solicitudes'}
          ocultarBarraTitulo
          descripcion={'Gestor de Solicitudes'}
          cargando={loading}
          columnas={
            tabBandeja === TAB_BANDEJA_PENDIENTES
              ? ordenCriterios
              : tabBandeja === TAB_BANDEJA_ATENDIDOS
                ? ordenCriteriosAtendidos
                : []
          }
          contenidoTabla={contenidoTabla}
          paginacion={renderPaginacion()}
          cambioOrdenCriterios={(ordenCriterios) => {
            if (tabBandeja === TAB_BANDEJA_PENDIENTES) {
              setOrdenCriterios(ordenCriterios)
            } else if (tabBandeja === TAB_BANDEJA_ATENDIDOS) {
              setOrdenCriteriosAtendidos(ordenCriterios)
            }
            obtenerSolicitudes({
              limite,
              pagina,
              filtros,
              tabBandeja,
              orden: ordenFiltrado(ordenCriterios).join(','),
              modo,
            })
          }}
        />
      </>
    )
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
          {solicitudes.map((solicitud, solicitudIndex) => {
            return (
              <Fragment key={solicitudIndex}>
                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={4}
                  lg={3}
                  container
                  justifyContent={'space-between'}
                >
                  <CardSolicitud
                    solicitud={solicitud}
                    tabValue={tabBandeja}
                    acciones={armarAccionesSolicitud(solicitud)}
                    ocultarCheckSeleccion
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
    return (
      <Box>
        <Paginacion
          pagina={pagina}
          limite={limite}
          total={total}
          cambioPagina={(nuevaPagina) => {
            obtenerSolicitudes({
              limite,
              pagina: nuevaPagina,
              tabBandeja,
              filtros,
              orden,
              modo,
            })
          }}
          cambioLimite={(nuevoLimite) => {
            obtenerSolicitudes({
              limite: nuevoLimite,
              pagina: 1,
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

  const renderEtiquetas = (hojaRuta: HojaRutaCRUDType) => {
    if (hojaRuta.etiquetas.length === 0) return
    return (
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          maxWidth: '700px',
          gap: 0.3,
          mt: 1,
        }}
      >
        {hojaRuta.etiquetas?.map((idEtiqueta) => {
          return (
            <Box key={idEtiqueta}>
              <EtiquetaLabel
                idEtiqueta={idEtiqueta}
                accionSeleccionar={() => {
                  cambiarDeRuta(`/admin/ventanilla-etiquetas/${idEtiqueta}`)
                }}
                accionEliminar={async () => {
                  const success = await accionRemoverEtiqueta(
                    hojaRuta.idHojaRuta,
                    idEtiqueta,
                    cargoSeleccionado
                  )
                  if (!success) return
                  // TODO: enviar sin filtros ni nada
                  await obtenerSolicitudes({
                    limite,
                    pagina,
                    filtros,
                    tabBandeja,
                    orden: ordenFiltrado(ordenCriterios).join(','),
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

  // #region VISTA PRINCIPAL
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
          solicitudes.length === 0 &&
          !mostrarFiltro &&
          tabBandeja === TAB_BANDEJA_PENDIENTES && (
            <RecursoNoDisponible
              mensaje={`No tiene solicitudes pendientes`}
              rutaImagen="/img/intercambio.png"
            />
          )}

        {!loading &&
          solicitudes.length === 0 &&
          !mostrarFiltro &&
          tabBandeja === TAB_BANDEJA_ATENDIDOS && (
            <RecursoNoDisponible
              mensaje={`No tiene solicitudes atendidas`}
              rutaImagen="/img/intercambio.png"
            />
          )}

        {!loading && solicitudes.length === 0 && mostrarFiltro && (
          <RecursoNoDisponible
            mensaje="No se encontraron solicitudes"
            rutaImagen="/img/londra-error.png"
          />
        )}

        {!loading && total > 10 && modoCardActivado() && renderPaginacion()}
      </MainContainer>

      <ConfirmDialog ref={confirmRef} />

      {hojaRutaSeleccionado.idHojaRuta && (
        <TabSeguimientoHojaRuta
          idHojaRuta={hojaRutaSeleccionado.idHojaRuta}
          mostrarTitulo={false}
          abrirModal={abrirModalSeguimiento}
          cerrarSeguimientoHR={cerrarModalAprobacionHR}
        />
      )}

      <FormAsignarEtiqueta ref={asignarEtiquetaRef} />
    </>
  )
}

export const TablaSolicitudesComponent = forwardRef(TableSolicitudesComponent)
