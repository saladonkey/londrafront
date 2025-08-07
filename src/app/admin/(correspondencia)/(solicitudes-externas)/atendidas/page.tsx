'use client'
import { useSession } from '@/hooks'
import { Constantes, IdRolEnum } from '@/config/Constantes'
import { Fragment, ReactNode, useEffect, useState } from 'react'
import {
  Accordion,
  AccordionDetails,
  Box,
  Grid,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { MainContainer } from '@/components/containers'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { Paginacion } from '@/components/datatable/Paginacion'
import { useSearchParams } from 'next/navigation'
import { FiltroSolicitudes } from '../../(compartidos)'
import {
  AccionItem,
  AccionPermitida,
  HojaRutaCRUDType,
} from '@/types/hojaRutaTypes'
import { CardSolicitudCiudadano } from '../../(compartidos)/card-solicitud/CardSolicitudCiudadano'
import {
  ParamModoVistaPresentacion,
  useBaseQueryParams,
} from '@/context/BaseQueryParamsProvider'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { ordenFiltrado } from '@/utils/orden'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { SkeletonCardSolicitud } from '../../(compartidos)/card-solicitud/SkeletonCardSolicitud'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { AsuntoCustom } from '@/components/etiquetaContenido/AsuntoCustom'
import { UsuarioCustom } from '@/components/etiquetaContenido/UsuarioCustom'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { delay } from '@/utils'
import { ModalSeguimientoCiudadano } from '../solicitudes/[id]/seguimiento/ModalSeguimientoCiudadano'
import { useAuth } from '@/context/AuthProvider'

export default function Page() {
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
  } = useBaseQueryParams()
  const searchParams = useSearchParams()
  const theme = useTheme()
  const { rolUsuario } = useAuth()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { sesionPeticionDatos } = useSession()
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const [loading, setLoading] = useState<boolean>(false)
  const [total, setTotal] = useState<number>(0)
  const [solicitudes, setSolicitudes] = useState<HojaRutaCRUDType[]>([])

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([])

  useEffect(() => {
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
    setOrdenCriterios([
      {
        campo: 'cite',
        nombre: 'Hoja de ruta',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'cite'),
      },
      {
        campo: 'enviadoA',
        nombre: 'Enviado a',
      },
      {
        campo: 'fechaSolicitud',
        nombre: 'Fecha envío',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'fechaSolicitud'),
        width: '130px',
      },
      {
        campo: 'fechaAtencion',
        nombre: 'Fecha atención',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'fechaAtencion'),
        width: '150px',
      },
      {
        campo: 'estado',
        nombre: 'Estado',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'estado'),
        width: '130px',
      },
      { campo: 'acciones', nombre: 'Acciones', width: '180px' },
    ])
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
      url: `${Constantes.baseUrl}/solicitudes-ciudadano/atendidas`,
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
    })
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

    // REVISAR
    if (solicitud.accionesPermitidas.tabla.includes(AccionPermitida.VER)) {
      acciones.push({
        name: 'revisar',
        label: 'Revisar',
        icono: 'visibility',
        onClick: () => {
          cambiarDeRuta(`/admin/atendidas/revisar/${solicitud.idHojaRuta}`)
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
          abrirModalSeguimientoHR(solicitud.idHojaRuta, solicitud.cite)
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
        itemsOrdenacion: ordenCriterios,
        onSelectItemOrdenacion: (ordenCriterios) => {
          setOrdenCriterios(ordenCriterios)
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

    return acciones
  }

  const renderTituloTabla = () => {
    return (
      <TituloTabla
        tituloPrincipal="Solicitudes atendidas"
        tituloSecundario="Gesstor de solicitudes"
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
          mostrarFiltroEstado={false}
          cargando={loading}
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
          <CiteCustom tipo={'hojaRuta'} cite={hojaRuta.cite} />
          <AsuntoCustom contenido={hojaRuta.asunto} />
        </>
      )
    }

    const renderColumnaDerivadoA = (hojaRuta: HojaRutaCRUDType) => {
      if (!hojaRuta.valorDerivadoA) return <></>
      return (
        <UsuarioCustom
          persona={hojaRuta.valorDerivadoA.tipoParticipante}
          participante={hojaRuta.valorDerivadoA.nombreParticipante}
        />
      )
    }

    const renderColumnaEstado = (hojaRuta: HojaRutaCRUDType) => {
      return <SelectorEstados estadoActual={hojaRuta.estado} />
    }

    const contenidoTabla: Array<Array<ReactNode>> = solicitudes.map(
      (solicitud) => {
        return [
          renderColumnaCite(solicitud),
          renderColumnaDerivadoA(solicitud),
          <>{solicitud.fechaSolicitud}</>,
          <>{solicitud.fechaAtencion}</>,
          renderColumnaEstado(solicitud),
          renderColumanAcciones(solicitud),
        ]
      }
    )

    return (
      <>
        <CustomDataTable
          titulo={'Solicitudes atendidas'}
          ocultarBarraTitulo
          descripcion={'Gestor de Solicitudes'}
          cargando={loading}
          columnas={ordenCriterios}
          contenidoTabla={contenidoTabla}
          paginacion={renderPaginacion()}
          cambioOrdenCriterios={(ordenCriterios) => {
            setOrdenCriterios(ordenCriterios)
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

  return (
    <>
      <MainContainer>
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
          <RecursoNoDisponible
            mensaje={`No tiene solicitudes atendidas`}
            rutaImagen="/img/intercambio.png"
          />
        )}
        {!loading && solicitudes.length === 0 && mostrarFiltro && (
          <RecursoNoDisponible
            mensaje="No se encontraron solicitudes atendidas"
            rutaImagen="/img/londra-error.png"
          />
        )}

        {!loading && total > 10 && modoCardActivado() && renderPaginacion()}
      </MainContainer>

      <CustomDialog
        isOpen={abrirModalSeguimiento}
        handleClose={cerrarModalAprobacionHR}
        subtitle={hojaRutaSeleccionado?.cite || 'Nueva hoja de ruta'}
        title={'Seguimiento hoja de ruta'}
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
