'use client'
import { useAlerts, useSession } from '@/hooks'
import {
  CANTIDAD_MAXIMA_SOLICITUDES_BORRADOR_PARA_VDIGITAL,
  Constantes,
  IdRolEnum,
} from '@/config/Constantes'
import { Fragment, ReactNode, useEffect, useRef, useState } from 'react'
import {
  Accordion,
  AccordionDetails,
  Box,
  Grid,
  Skeleton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { MainContainer } from '@/components/containers'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { Paginacion } from '@/components/datatable/Paginacion'
import { useSearchParams } from 'next/navigation'
import { FiltroSolicitudes } from '../../(compartidos)'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import {
  AccionItem,
  AccionPermitida,
  EstadoHojaRuta,
  HojaRutaCRUDType,
} from '@/types/hojaRutaTypes'
import { CardSolicitudCiudadano } from '../../(compartidos)/card-solicitud/CardSolicitudCiudadano'
import { ParamModoVistaPresentacion } from '@/context/BaseQueryParamsProvider'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { ordenFiltrado } from '@/utils/orden'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { SkeletonCardSolicitud } from '../../(compartidos)/card-solicitud/SkeletonCardSolicitud'
import { useSolicitudCiudadanoQueryParams } from '@/context/SolicitudCiudadanoQueryParamsProvider'
import { delay, siteName } from '@/utils'
import { CustomDialog } from '@/components/modales/CustomDialog'
import SolicitudCiudadaniaAprobacion from './confirmar/[id]/ui/SolicitudCiudadaniaAprobacion'
import { Icono } from '@/components/Icono'
import { ModalSeguimientoCiudadano } from './[id]/seguimiento/ModalSeguimientoCiudadano'
import { useAuth } from '@/context/AuthProvider'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { TextoTruncado } from '@/components/etiquetaContenido/TextoTruncado'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { EtiquetaCustom } from '@/components/etiquetaContenido/etiquetaCustom'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { obtenerFecha } from '@/utils/fechas'

export default function Page() {
  const { usuario, rolUsuario } = useAuth()
  const [isMounted, setIsMounted] = useState(false)

  const {
    inicializarQueryParams,
    limite,
    pagina,
    filtros,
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
  } = useSolicitudCiudadanoQueryParams()
  const searchParams = useSearchParams()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { sesionPeticionDatos } = useSession()
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const { Alerta } = useAlerts()

  const [loading, setLoading] = useState<boolean>(false)
  const eliminarConfirmRef = useRef<ConfirmRef>(null)
  const [total, setTotal] = useState<number>(0)
  const [solicitudes, setSolicitudes] = useState<HojaRutaCRUDType[]>([])
  const [modalAprobacion, setModalAprobacion] = useState(false)
  const [idSolicitudSeleccionado, setIdSolicitudSeleccionado] = useState('')
  const [mensajeAdvertenciaAprobacion, setMensajeAdvertenciaAprobacion] =
    useState<string | null>(null)

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([])

  const [ordenCriteriosEntidades, setOrdenCriteriosEntidades] = useState<
    Array<CriterioOrdenType>
  >([])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    const init = () => {
      if (!rolUsuario) return
      if (
        !(
          rolUsuario.idRol === IdRolEnum.CIUDADANO ||
          rolUsuario.idRol === IdRolEnum.ENTIDAD_PUBLICA
        )
      ) {
        return
      }
      const queryParams = inicializarQueryParams(searchParams)
      obtenerSolicitudes({
        limite: Number(queryParams.limite),
        pagina: Number(queryParams.pagina),
        filtros: queryParams.filtros,
        orden: queryParams.orden,
        modo: queryParams.modo as ParamModoVistaPresentacion,
      })

      if (
        queryParams.menAprobacion &&
        queryParams.varAprobacion &&
        queryParams.abrirModal
      ) {
        if (queryParams.varAprobacion === 'warning') {
          setMensajeAdvertenciaAprobacion(queryParams.menAprobacion)
        }
        abrirModalAprobacion(queryParams.abrirModal)
      }

      setOrdenCriterios([
        {
          campo: 'cite',
          nombre: 'Hoja de ruta',
          ordenar: true,
          orden: obtenerOrden(queryParams, 'cite'),
        },
        {
          campo: 'asunto',
          nombre: 'Asunto',
          ordenar: true,
          orden: obtenerOrden(queryParams, 'asunto'),
        },
        {
          campo: 'tipo',
          nombre: 'Tipo',
        },
        {
          campo: 'fechaSolicitud',
          nombre: 'Fecha solicitud',
          ordenar: true,
          orden: obtenerOrden(queryParams, 'fechaSolicitud'),
        },
        {
          campo: 'estado',
          nombre: 'Estado',
          ordenar: true,
          orden: obtenerOrden(queryParams, 'estado'),
        },
        { campo: 'acciones', nombre: 'Acciones', width: '180px' },
      ])

      setOrdenCriteriosEntidades([
        {
          campo: 'cite',
          nombre: 'Hoja de ruta',
          ordenar: true,
          orden: obtenerOrden(queryParams, 'cite'),
        },
        {
          campo: 'asunto',
          nombre: 'Asunto',
          ordenar: true,
          orden: obtenerOrden(queryParams, 'asunto'),
        },
        {
          campo: 'fechaSolicitud',
          nombre: 'Fecha solicitud',
          ordenar: true,
          orden: obtenerOrden(queryParams, 'fechaSolicitud'),
        },
        {
          campo: 'estado',
          nombre: 'Estado',
          ordenar: true,
          orden: obtenerOrden(queryParams, 'estado'),
        },
        { campo: 'acciones', nombre: 'Acciones', width: '180px' },
      ])
    }

    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolUsuario])

  const obtenerSolicitudes = async (opt: {
    pagina: number
    limite: number
    filtros: { [key: string]: string }
    orden: string | null
    modo: ParamModoVistaPresentacion
  }) => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      total: number
      filas: HojaRutaCRUDType[]
    }>({
      tipo: 'get',
      url: `${Constantes.baseUrl}/solicitudes-ciudadano`,
      params: {
        pagina: opt.pagina,
        limite: opt.limite,
        ...opt.filtros,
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
      filtros: opt.filtros,
      orden: opt.orden,
      modo: opt.modo,
      varAprobacion: null,
      menAprobacion: null,
      abrirModal: null,
    })
  }

  const abrirModalAprobacion = (idSolicitud: string) => {
    setIdSolicitudSeleccionado(idSolicitud)
    setModalAprobacion(true)
  }

  const cerrarModalAprobacion = async () => {
    setModalAprobacion(false)
    await delay(500)
    setIdSolicitudSeleccionado('')
  }

  const eliminarSolicitudCiudadano = async (idHojaRuta: string) => {
    setLoading(false)
    await sesionPeticionDatos({
      tipo: 'delete',
      url: `${Constantes.baseUrl}/solicitudes-ciudadano/${idHojaRuta}`,
    })
    setLoading(false)
  }

  //seguimiento hoja de ruta
  const [hojaRutaSeleccionado, setHojaRutaSeleccionado] = useState<{
    idHojaRuta: string | null
    cite: string | null
  }>({
    idHojaRuta: null,
    cite: null,
  })
  const [abrirModalSeguimiento, setAbrirModalSeguimiento] = useState(false)
  const abrirModalSeguimientoHR = (id: string, cite: string) => {
    setHojaRutaSeleccionado({ idHojaRuta: id, cite: cite })
    setAbrirModalSeguimiento(true)
  }
  const cerrarModalAprobacionHR = async () => {
    setAbrirModalSeguimiento(false)
    await delay(500)
    setHojaRutaSeleccionado({ idHojaRuta: null, cite: null })
  }

  const armarAccionesSolicitud = (solicitud: HojaRutaCRUDType) => {
    const acciones: AccionItem[] = []

    // EDITAR
    if (solicitud.accionesPermitidas.tabla.includes(AccionPermitida.EDITAR)) {
      acciones.push({
        name: 'editar',
        label: 'Editar',
        icono: 'edit',
        onClick: () => {
          cambiarDeRuta(
            `/admin/solicitudes/crear-solicitud/${solicitud.idHojaRuta}`
          )
        },
        disabled: loading,
      })
    }

    // REVISAR
    if (solicitud.accionesPermitidas.tabla.includes(AccionPermitida.VER)) {
      acciones.push({
        name: 'revisar',
        label: 'Revisar',
        icono: 'visibility',
        onClick: () => {
          cambiarDeRuta(`/admin/solicitudes/revisar/${solicitud.idHojaRuta}`)
        },
        disabled: loading,
      })
    }

    // SEGUIMIENTO
    if (
      solicitud.accionesPermitidas.tabla.includes(AccionPermitida.SEGUIMIENTO)
    ) {
      acciones.push({
        name: 'seguimiento',
        label: 'Seguimiento',
        icono: 'timeline_icon',
        onClick: () => {
          //cambiarDeRuta(`/admin/solicitudes/${solicitud.idHojaRuta}/seguimiento`)
          abrirModalSeguimientoHR(solicitud.idHojaRuta, solicitud.cite)
        },
        disabled: loading,
      })
    }

    // ELIMINAR
    if (solicitud.accionesPermitidas.tabla.includes(AccionPermitida.ELIMINAR)) {
      acciones.push({
        name: 'eliminar',
        label: 'Eliminar',
        icono: 'delete',
        onClick: () => {
          eliminarConfirmRef.current?.open({
            onAccept: async () => {
              await eliminarSolicitudCiudadano(solicitud.idHojaRuta)
              await obtenerSolicitudes({
                limite,
                pagina: 1,
                filtros,
                orden,
                modo,
              })
            },
          })
        },
        disabled: loading,
      })
    }
    return acciones
  }

  const armarAccionesTabla = () => {
    const acciones: AccionItem[] = []

    acciones.push({
      name: 'buscar',
      icono: 'search',
      label: 'Buscar',
      disabled: loading,
      onClick: switchMostrarFiltro,
    })

    if (modoCardActivado()) {
      acciones.push({
        tipoAccion: 'ordenacion',
        name: 'ordenar',
        icono: 'sort',
        label: 'Ordenar',
        itemsOrdenacion:
          rolUsuario?.idRol === IdRolEnum.CIUDADANO
            ? ordenCriterios
            : ordenCriteriosEntidades,
        onSelectItemOrdenacion: (ordenCriterios) => {
          if (rolUsuario?.idRol === IdRolEnum.CIUDADANO) {
            setOrdenCriterios(ordenCriterios)
          } else {
            setOrdenCriteriosEntidades(ordenCriterios)
          }
          obtenerSolicitudes({
            limite,
            pagina,
            filtros,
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
      disabled: loading,
      onClick: () => {
        obtenerSolicitudes({
          limite,
          pagina,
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

    acciones.push({
      name: 'nueva_solicitud',
      icono: 'add',
      label: 'Nueva solicitud',
      tipoAccion: 'boton',
      disabled: loading,
      onClick: () => {
        const totalSolicitudesPendientes =
          solicitudes.filter((solicitud) => {
            return (
              solicitud.estado === EstadoHojaRuta.NUEVO ||
              solicitud.estado === EstadoHojaRuta.CREADO
            )
          })?.length || 0
        if (
          totalSolicitudesPendientes >=
          CANTIDAD_MAXIMA_SOLICITUDES_BORRADOR_PARA_VDIGITAL
        ) {
          return Alerta({
            mensaje:
              'Tienes una solicitud sin completar en tu bandeja, por favor envíala y crea una nueva solicitud.',
            variant: 'warning',
          })
        }
        cambiarDeRuta('/admin/solicitudes/crear-solicitud')
      },
    })

    return acciones
  }

  const skeletonPanelPrincipal = () => {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          width: '100%',
          gap: 2,
          p: 2,
        }}
      >
        <Skeleton variant="rectangular" height={'10%'} width={'100%'} />
        <Skeleton variant="rectangular" height={'90%'} width={'100%'} />
      </Box>
    )
  }

  const renderTituloTabla = () => {
    return (
      <TituloTabla
        flexDirectionColumn={xs ? true : false}
        flexWrap={true}
        tituloPrincipal="Solicitudes"
        tituloSecundario="Gestor de solicitudes"
        loading={loading}
        acciones={armarAccionesTabla()}
        cantidadAccionesVisible={9}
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
          mostrarFiltroEstado={true}
          onChange={(nuevoFiltro) => {
            const sinCambios =
              JSON.stringify(nuevoFiltro) === JSON.stringify(filtros)
            if (sinCambios) {
              return
            }
            obtenerSolicitudes({
              limite,
              pagina: 1,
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
        <Box ml="auto" sx={{}}>
          {acciones.map((accion, accionIndex) => {
            return (
              <IconoTooltip
                sx={{ fontSize: '1.2rem', mt: '-5px', mb: '-5px' }}
                key={accionIndex}
                titulo={accion.label}
                icono={accion.icono}
                accion={accion.onClick}
                color="secondary"
                name={accion.name}
                id={`accion_${accion.name}_${accionIndex}`}
              />
            )
          })}
        </Box>
      )
    }

    const renderColumnaCite = (hojaRuta: HojaRutaCRUDType) => {
      return (
        <>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              maxHeight: '280px',
              gap: 1,
            }}
          >
            {hojaRuta.solicitudConRespuesta && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  ml: 1,
                }}
              >
                <TooltipCustom title="Su solicitud ha sido respondida satisfactoriamente por la entidad.">
                  <Box>
                    <Icono fontSize="medium">check_circle</Icono>
                  </Box>
                </TooltipCustom>
              </Box>
            )}
            <CiteCustom
              maxWidth={'280px'}
              tipo={'hojaRuta'}
              cite={hojaRuta.cite}
              citePadre={hojaRuta.citeHojaRutaPadre}
              tieneBorde={true}
              tipoCopia={'chip'}
            />
          </Box>
        </>
      )
    }

    const renderColumnaAsunto = (hojaRuta: HojaRutaCRUDType) => {
      return <TextoTruncado text={hojaRuta.asunto} contenidoLineas={4} />
    }

    const renderColumnaTipo = (hojaRuta: HojaRutaCRUDType) => {
      if (!hojaRuta.valorDerivadoA) return <></>
      return (
        <EtiquetaCustom
          margin={'0px'}
          contenido={
            hojaRuta.tipo === 'Entidad Privada'
              ? 'Entidad Privada/Otro'
              : hojaRuta.tipo
          }
          minWidth={'120px'}
        />
      )
    }

    const renderColumnaFecha = (hojaRuta: HojaRutaCRUDType) => {
      if (!hojaRuta.valorDerivadoA) return <></>
      return (
        <EtiquetaCustom
          margin={'0px'}
          contenido={obtenerFecha(hojaRuta.fechaSolicitud, 'DD/MM/YYYY')}
          minWidth={'120px'}
        />
      )
    }

    const renderColumnaEstado = (hojaRuta: HojaRutaCRUDType) => {
      return <SelectorEstados estadoActual={hojaRuta.estado} />
    }

    const contenidoTabla: Array<Array<ReactNode>> = solicitudes.map(
      (solicitud) => {
        if (rolUsuario?.idRol === IdRolEnum.CIUDADANO) {
          return [
            renderColumnaCite(solicitud),
            renderColumnaAsunto(solicitud),
            renderColumnaTipo(solicitud),
            renderColumnaFecha(solicitud),
            renderColumnaEstado(solicitud),
            renderColumanAcciones(solicitud),
          ]
        }
        return [
          renderColumnaCite(solicitud),
          renderColumnaAsunto(solicitud),
          renderColumnaFecha(solicitud),
          renderColumnaEstado(solicitud),
          renderColumanAcciones(solicitud),
        ]
      }
    )

    return (
      <>
        <CustomDataTable
          titulo={'Solicitudes'}
          ocultarBarraTitulo
          ocultarMensajeSinRegistro={true}
          descripcion={'Gestor de Solicitudes'}
          cargando={loading}
          columnas={
            rolUsuario?.idRol === IdRolEnum.CIUDADANO
              ? ordenCriterios
              : ordenCriteriosEntidades
          }
          contenidoTabla={contenidoTabla}
          paginacion={renderPaginacion()}
          cambioOrdenCriterios={(ordenCriterios) => {
            if (rolUsuario?.idRol === IdRolEnum.CIUDADANO) {
              setOrdenCriterios(ordenCriterios)
            } else {
              setOrdenCriteriosEntidades(ordenCriterios)
            }
            obtenerSolicitudes({
              limite,
              pagina,
              filtros,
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
      return (
        <SkeletonCardSolicitud
          cardCiudadado={true}
          cantidad={12}
          animationWave={true}
        />
      )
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
                  <CardSolicitudCiudadano
                    solicitud={solicitud}
                    acciones={armarAccionesSolicitud(solicitud)}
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
              filtros,
              orden,
              modo,
            })
          }}
          cambioLimite={(nuevoLimite) => {
            obtenerSolicitudes({
              limite: nuevoLimite,
              pagina: 1,
              filtros,
              orden,
              modo,
            })
          }}
        />
      </Box>
    )
  }

  if (!isMounted || !rolUsuario) {
    return skeletonPanelPrincipal()
  }

  return (
    <>
      <MainContainer>
        <title>{`Solicitudes - ${siteName()}`}</title>
        <Accordion expanded={mostrarFiltro}>
          <Box display={'flex'} alignItems={'center'} width={'100%'}>
            <Box width={'100%'}>{renderTituloTabla()}</Box>
          </Box>
          <AccordionDetails sx={{ m: 0, p: 0 }}>
            {renderFiltros()}
          </AccordionDetails>
        </Accordion>

        {modoCardActivado() && renderModoCard()}

        {modoListActivado() && renderModoTabla()}

        {!loading && solicitudes.length === 0 && !mostrarFiltro && (
          <>
            <RecursoNoDisponible
              mensaje={
                <>
                  <Typography>
                    {`¡Hola, ${usuario?.persona.nombres ? usuario.persona.nombres : ''}
                    ${usuario?.persona.primerApellido ? usuario.persona.primerApellido : ''}
                    ${usuario?.persona.segundoApellido ? usuario.persona.segundoApellido : ''}!`}
                  </Typography>
                  <Typography>
                    {`¡Bienvenido(a) al Sistema de Correspondencia Londra!`}
                  </Typography>
                  <Typography>
                    {`Haz clic en "Nueva solicitud" para enviar tu
                    correspondencia.`}
                  </Typography>
                </>
              }
              rutaImagen="/img/intercambio.png"
            />
          </>
        )}
        {!loading && solicitudes.length === 0 && mostrarFiltro && (
          <RecursoNoDisponible
            mensaje="No se encontraron coincidencias, intenta nuevamente."
            rutaImagen="/img/londra-error.png"
          />
        )}

        {!loading && total > 10 && modoCardActivado() && renderPaginacion()}
      </MainContainer>

      <ConfirmDialog
        ref={eliminarConfirmRef}
        message="Estás seguro de eliminar la solicitud, se perderá toda la información que registraste. ¿Deseas continuar?"
        title="Eliminar solicitud"
      />

      <CustomDialog
        isOpen={modalAprobacion}
        handleClose={cerrarModalAprobacion}
        title={
          mensajeAdvertenciaAprobacion ? 'Rechazado' : 'Aprobado y enviado'
        }
        maxWidth={'sm'}
      >
        <SolicitudCiudadaniaAprobacion
          mensajeAdvertencia={mensajeAdvertenciaAprobacion}
          mostrarBorde={false}
          idSolicitud={idSolicitudSeleccionado}
        />
      </CustomDialog>

      <CustomDialog
        isOpen={abrirModalSeguimiento}
        handleClose={cerrarModalAprobacionHR}
        title={hojaRutaSeleccionado?.cite || 'Nueva hoja de ruta'}
        subtitle={'Seguimiento hoja de ruta'}
        icon={xs ? undefined : 'assignment'}
        maxWidth={'lg'}
        altoMaximo={xs ? false : true}
        fullScreen={xs ? true : false}
      >
        {hojaRutaSeleccionado.idHojaRuta && (
          <ModalSeguimientoCiudadano
            idHojaRuta={hojaRutaSeleccionado.idHojaRuta}
          />
        )}
      </CustomDialog>
    </>
  )
}
