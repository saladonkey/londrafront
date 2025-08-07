import React, {
  forwardRef,
  Fragment,
  ReactElement,
  ReactNode,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { CardDocumento } from '../../../card-documento/CardDocumento'
import {
  AccionItem,
  AccionPermitida,
  DocumentoInfo,
  EstadoDocumento,
  ParamClasificacion,
  SolicitudesExternasSalidaEstado,
} from '@/types/hojaRutaTypes'
import { usePathname } from 'next/navigation'
import { useHojaRuta } from '@/context/HojaRutaProvider'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import {
  Accordion,
  AccordionDetails,
  Badge,
  Box,
  Chip,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { FiltroDocumentos } from '../../../filtro-documentos/FiltroDocumentos'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { Constantes, MENSAJE_HOJA_RUTA_SIN_CITE } from '@/config/Constantes'
import { ordenFiltrado } from '@/utils/orden'
import { Paginacion } from '@/components/datatable/Paginacion'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { delay } from '@/utils'
import { ModalFlujoDocumento } from '@/app/admin/(correspondencia)/(funcionario)/documentos/ui/seguimiento/ModalFlujoDocumento'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { useDocumento } from '@/context/DocumentoProvider'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import {
  FormNuevoDocumento,
  NuevoDocRef,
} from '@/app/admin/(correspondencia)/(compartidos)'
import { AsuntoCustom } from '@/components/etiquetaContenido/AsuntoCustom'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import {
  ParamsConsultaType,
  QueryParamsType,
  useQueryParams,
} from '@/context/QueryParamsProvider'
import { useSession } from '@/hooks'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { obtenerFecha } from '@/utils/fechas'
import { EtiquetaCustom } from '@/components/etiquetaContenido/etiquetaCustom'
import { useAuth } from '@/context/AuthProvider'
import { ParamModoVistaPresentacion } from '@/context/BaseQueryParamsProvider'
import { Icono } from '@/components/Icono'
import { armarLabelEstadoEnvio } from '../PanelRevisionDocumento'

export type TablaDocumentosRef = {
  refresh: (
    paramsConsulta: Partial<ParamsConsultaType>,
    _valorInicial: QueryParamsType
  ) => void
}

type Props = {
  documentos: DocumentoInfo[]
  total: number
  criteriosOrden: CriterioOrdenType[]
  panelIzquierdoEsMenor?: boolean
  refrescarTabla: (opciones: {
    filas?: DocumentoInfo[]
    total?: number
    criterios?: CriterioOrdenType[]
  }) => void
}

const TablaDocumentosComponent = (
  {
    refrescarTabla,
    documentos,
    total,
    criteriosOrden,
    panelIzquierdoEsMenor,
  }: Props,
  ref: React.Ref<TablaDocumentosRef>
): ReactElement => {
  const { hojaRuta, accionEliminarDocumento, abrirPanelDerecho, panelDerecho } =
    useHojaRuta()

  const { cargarDocumentoParaVer, obtenerDocumentoFORM } = useDocumento()

  const {
    limite,
    pagina,
    filtros,
    filtroVisible,
    switchFiltroVisible,
    loading,
    consultaTabla,
  } = useQueryParams<DocumentoInfo>()
  const { actualizarModo, modoVistaTablaSeleccionado } = useAuth()
  const modoCard =
    modoVistaTablaSeleccionado === ParamModoVistaPresentacion.CARD
  const modoLista =
    modoVistaTablaSeleccionado === ParamModoVistaPresentacion.LIST
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const pathname = usePathname()
  const { sesionPeticionDatos } = useSession()

  const [indexSeleccionado, setIndexSeleccionado] = useState<
    number | undefined
  >(undefined)

  const { cambiarDeRuta } = useProgresoLinealPagina()
  const eliminarRef = useRef<ConfirmRef>(null)
  const nuevoDocRef = useRef<NuevoDocRef>(null)

  const consultaListarDocumentos = (
    paramsConsulta: Partial<ParamsConsultaType> = {},
    _valorInicial: QueryParamsType = {}
  ) => {
    consultaTabla(paramsConsulta, _valorInicial, pathname, async (opt) => {
      const requestResult = await sesionPeticionDatos<{
        total: number
        filas: DocumentoInfo[]
      }>({
        tipo: 'get',
        url: `${Constantes.baseUrl}/documentos/hoja-ruta/${opt.idHojaRuta}`,
        params: {
          pagina: opt.pagina,
          limite: opt.limite,
          ...opt.filtros,
          orden: opt.orden,
          realizarAccionComo: opt.cargo,
        },
      })
      if (requestResult.esCorrecto && requestResult.datos) {
        refrescarTabla({
          filas: requestResult.datos.filas,
          total: requestResult.datos.total,
        })

        const documentoSeleccionado = obtenerDocumentoFORM()
        setIndexSeleccionado(() => {
          const index = requestResult.datos?.filas.findIndex(
            (doc) => doc.id === documentoSeleccionado?.id
          )
          return index !== undefined && index >= 0 ? index : undefined
        })
      }
      return requestResult
    })
  }

  const armarAccionesDocumento = (doc: DocumentoInfo, index?: number) => {
    const acciones: AccionItem[] = []
    if (!doc) return []
    const accionesPermitidasTablaDoc = doc.accionesPermitidas?.tabla || []

    accionesPermitidasTablaDoc.forEach((accion) => {
      if (accion === AccionPermitida.EDITAR) {
        acciones.push({
          name: 'editar',
          icono: 'edit',
          label: 'Editar',
          onClick: () => {
            localStorage.setItem('_vista', 'FORM')
            delay(500)
            cambiarDeRuta(`/admin/documentos/${doc.id}/editar`)
          },
        })
      }
      if (accion === AccionPermitida.EDITAR_SOLICITUD && hojaRuta) {
        acciones.push({
          name: 'editar_solicitud',
          icono: 'edit',
          label: 'Editar solicitud',
          onClick: () => {
            cambiarDeRuta(`/admin/recepcionar/${hojaRuta.id}`)
          },
        })
      }
      if (accion === AccionPermitida.VER) {
        acciones.push({
          name: 'ver',
          icono: 'visibility',
          label: 'Ver documento',
          onClick: () => {
            cargarDocumentoParaVer(doc.id)
            setIndexSeleccionado(index)
            if (!panelDerecho) {
              abrirPanelDerecho()
            }
          },
        })
      }
      if (accion === AccionPermitida.SEGUIMIENTO) {
        acciones.push({
          name: 'seguimiento',
          icono: 'timeline_icon',
          label: 'Seguimiento',
          onClick: () => {
            abrirModalFlujoDocumento(doc.id)
          },
        })
      }
      if (accion === AccionPermitida.ELIMINAR) {
        acciones.push({
          name: 'eliminar',
          icono: 'delete',
          label: 'Eliminar',
          onClick: () => {
            eliminarRef.current?.open({
              message: '¿Esta seguro de eliminar el documento?',
              onAccept: async () => {
                const success = await accionEliminarDocumento(doc.id)
                if (!success) return

                const tieneCite =
                  hojaRuta?.cite && hojaRuta.cite !== MENSAJE_HOJA_RUTA_SIN_CITE

                if (tieneCite) {
                  consultaListarDocumentos({
                    pagina: 1,
                  })
                } else {
                  cambiarDeRuta(`/admin/hojas-ruta`)
                }
              },
            })
          },
        })
      }
    })

    return acciones
  }

  const [idDocumentoSeleccionado, setIdDocumentoSeleccionado] = useState<
    string | null
  >(null)
  const [abrirModalFlujo, setAbrirModalFlujo] = useState(false)
  const abrirModalFlujoDocumento = (idDocumento: string) => {
    setIdDocumentoSeleccionado(idDocumento)
    setAbrirModalFlujo(true)
  }
  const cerrarModalFlujoDocumento = async () => {
    setAbrirModalFlujo(false)
    await delay(500)
    setIdDocumentoSeleccionado(null)
  }

  const armarAccionesTabla = () => {
    const acciones: AccionItem[] = []

    acciones.push({
      name: 'buscar',
      icono: 'search',
      label: 'Buscar',
      disabled: loading,
      onClick: switchFiltroVisible,
    })

    acciones.push({
      name: 'actualizar',
      icono: 'refresh',
      label: 'Actualizar',
      onClick: () => {
        consultaListarDocumentos()
      },
    })

    if (modoCard) {
      acciones.push({
        name: 'activar_modo_lista',
        icono: 'view_module',
        label: 'Ver en modo tabla',
        onClick: () => actualizarModo(ParamModoVistaPresentacion.LIST),
        disabled: loading,
      })
    }

    if (modoLista) {
      acciones.push({
        name: 'activar_modo_card',
        icono: 'grid_view_icon',
        label: 'Ver en modo card',
        onClick: () => actualizarModo(ParamModoVistaPresentacion.CARD),
        disabled: loading,
      })
    }

    if (
      hojaRuta &&
      hojaRuta.accionesPermitidas?.visor?.includes(
        AccionPermitida.CREAR_DOCUMENTO
      )
    ) {
      acciones.push({
        name: 'nuevo_documento',
        icono: 'add',
        label: xs ? 'Nuevo' : 'Nuevo documento',
        tipoAccion: panelDerecho ? undefined : 'boton',
        onClick: () => {
          nuevoDocRef.current?.open({
            data: {
              hojaRuta: {
                id: hojaRuta.id,
                cite: hojaRuta.cite,
                asunto: hojaRuta.asunto,
              },
            },
            soloLectura: true,
            onComplete: (result) => {
              if (!hojaRuta) return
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

    return acciones
  }

  const renderTituloTabla = () => {
    return (
      <TituloTabla
        tituloPrincipal="Documentos"
        tituloSecundario="Gestor de documentos"
        acciones={armarAccionesTabla()}
        cantidadAccionesVisible={9}
        loading={loading}
        flexWrap
      />
    )
  }

  const renderFiltros = () => {
    return (
      <FiltroDocumentos
        filtros={filtros}
        mostrarFiltro={filtroVisible}
        cargando={loading}
        onChange={(nuevoFiltro, sonIguales) => {
          if (sonIguales(nuevoFiltro, filtros)) return
          consultaListarDocumentos({
            pagina: 1,
            filtros: nuevoFiltro,
          })
        }}
      />
    )
  }

  const renderModoCard = () => {
    return (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(158px, 1fr))',
          '&:after': {
            content: '""',
            gridColumn: '1 / -1',
          },
        }}
      >
        {documentos.map((documento, documentoIndex) => {
          const seleccionado = obtenerDocumentoFORM()?.id === documento.id
          return (
            <Fragment key={documentoIndex}>
              <Box p={1}>
                {documento && (
                  <CardDocumento
                    data={documento}
                    accionesMenu={armarAccionesDocumento(documento)}
                    accionSeleccionar={() => {
                      if (
                        [
                          EstadoDocumento.BORRADOR,
                          EstadoDocumento.OBSERVADO,
                          EstadoDocumento.ASOCIACION_RECHAZADA,
                        ].includes(documento.estado)
                      ) {
                        localStorage.setItem('_vista', 'FORM')
                        delay(500)
                        cambiarDeRuta(
                          `/admin/documentos/${documento.id}/editar`
                        )
                      } else {
                        setIndexSeleccionado(documentoIndex)
                        cargarDocumentoParaVer(documento.id)
                        abrirPanelDerecho()
                      }
                    }}
                    seleccionado={seleccionado}
                    ocultarAdjuntos
                  />
                )}
              </Box>
            </Fragment>
          )
        })}
      </Box>
    )
  }
  const renderModoTabla = () => {
    const renderColumnaAcciones = (documento: DocumentoInfo, index: number) => {
      const acciones = armarAccionesDocumento(documento, index)
      return (
        <GrupoAcciones
          name={documento.id}
          acciones={acciones}
          loading={loading}
        />
      )
    }

    const renderColumnaCite = (documento: DocumentoInfo, index: number) => {
      // const seleccionado = obtenerDocumentoFORM()?.id === documento.id

      const accionAbrirDocumento = (index?: number) => {
        const accionesDoc = armarAccionesDocumento(documento, index)
        const btnEditar = accionesDoc.find((accion) => accion.name === 'editar')
        if (btnEditar && !btnEditar.disabled && btnEditar.onClick) {
          return btnEditar.onClick()
        }
        const btnVer = accionesDoc.find((accion) => accion.name === 'ver')
        if (btnVer && !btnVer.disabled && btnVer.onClick) {
          return btnVer.onClick()
        }
      }

      const solicitudExternaResumen = documento.estadoSolicitudExterna
        ? {
            estado: armarLabelEstadoEnvio(documento.estadoSolicitudExterna),
            colorEstado: (documento.estadoSolicitudExterna ===
            SolicitudesExternasSalidaEstado.ENVIADO
              ? 'info'
              : documento.estadoSolicitudExterna ===
                  SolicitudesExternasSalidaEstado.ACEPTADO
                ? 'success'
                : documento.estadoSolicitudExterna ===
                    SolicitudesExternasSalidaEstado.RECHAZADO
                  ? 'error'
                  : 'default') as 'info' | 'success' | 'error' | 'default',
            icono:
              documento.estadoSolicitudExterna ===
              SolicitudesExternasSalidaEstado.ENVIADO
                ? 'send'
                : 'apartment',
          }
        : null

      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            width: 'fit-content',
          }}
        >
          <Box>
            <Box display={'flex'} flexDirection={'row'}>
              {documento.requiereAtencion && (
                <Badge
                  color="warning"
                  variant="dot"
                  badgeContent=" "
                  sx={{
                    mt: 'auto',
                    mb: 'auto',
                    mr: 1.5,
                  }}
                />
              )}
              {solicitudExternaResumen && (
                <Box
                  sx={{
                    mr: 1.5,
                  }}
                >
                  <Box>
                    <Chip
                      label={`${solicitudExternaResumen.estado}`}
                      size="small"
                      icon={
                        <Icono color="inherit" fontSize="small">
                          {solicitudExternaResumen.icono}
                        </Icono>
                      }
                      sx={{ px: 2 }}
                      color={solicitudExternaResumen.colorEstado}
                    />
                  </Box>
                </Box>
              )}
              <CiteCustom
                maxWidth={'280px'}
                tipo={'documento'}
                cite={documento.cite}
                tieneBorde={true}
                bordeDegradado={0.4}
                tipoCopia={'chip'}
                {...(documento.requiereAtencion && { fontWeight: '600' })}
              />
            </Box>

            {documento.asunto && (
              <AsuntoCustom
                maxWidth="100%"
                // colorContenido={seleccionado ? 'primary' : 'inherit'}
                {...(documento.requiereAtencion && { fontWeight: '600' })}
                tooltip={'Haz click aquí para abrir el documento'}
                accionCorrecta={accionAbrirDocumento.bind(null, index)}
                contenido={documento.asunto}
              />
            )}
          </Box>
        </Box>
      )
    }

    const renderColumnaEstado = (documento: DocumentoInfo) => {
      return <SelectorEstados estadoActual={documento.estado} />
    }

    const formatString = (str: string) => {
      if (!str) return ''
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
    }

    const contenidoTabla: Array<Array<ReactNode>> = documentos.map(
      (documento, index) => {
        return [
          renderColumnaCite(documento, index),
          <>
            <Box
              sx={{
                ...(documento.requiereAtencion && { fontWeight: '600' }),
              }}
            >
              {documento.tipoDocumento}

              {documento.clasificacion === ParamClasificacion.SECRETO && (
                <EtiquetaCustom
                  label={'Clasificación'}
                  contenido={formatString(documento.clasificacion)}
                  maxWidth="100%"
                />
              )}
            </Box>
          </>,
          <>
            <Box
              sx={{
                ...(documento.requiereAtencion && { fontWeight: '600' }),
              }}
            >
              {obtenerFecha(documento.fechaCreacion, 'DD/MM/YYYY')}
            </Box>
          </>,
          renderColumnaEstado(documento),
          renderColumnaAcciones(documento, index),
        ]
      }
    )

    return (
      <>
        <CustomDataTable
          indexTarget={indexSeleccionado}
          soloCards={panelIzquierdoEsMenor}
          ocultarPadding={panelIzquierdoEsMenor}
          titulo={'Documentos'}
          ocultarBarraTitulo
          descripcion={'Gestor de Documentos'}
          cargando={loading}
          columnas={criteriosOrden}
          contenidoTabla={contenidoTabla}
          paginacion={renderPaginacion()}
          ocultarMensajeSinRegistro
          cambioOrdenCriterios={(nuevoOrdenCriterios) => {
            refrescarTabla({
              criterios: nuevoOrdenCriterios,
            })
            consultaListarDocumentos({
              pagina: 1,
              orden: ordenFiltrado(nuevoOrdenCriterios).join(','),
            })
          }}
        />
      </>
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
            consultaListarDocumentos({
              pagina: nuevaPagina,
            })
          }}
          cambioLimite={(nuevoLimite) => {
            consultaListarDocumentos({
              limite: nuevoLimite,
              pagina: 1,
            })
          }}
        />
      </Box>
    )
  }

  const tableHandler: () => TablaDocumentosRef = () => ({
    refresh: (paramsConsulta, _valorInicial) => {
      consultaListarDocumentos(paramsConsulta, _valorInicial)
    },
  })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, tableHandler, [])

  return (
    <>
      <Box>
        <Accordion expanded={filtroVisible}>
          <Box display={'flex'} alignItems={'center'} width={'100%'}>
            <Box width={'100%'}>{renderTituloTabla()}</Box>
          </Box>
          <AccordionDetails sx={{ m: 0, p: 0 }}>
            {renderFiltros()}
          </AccordionDetails>
        </Accordion>

        {modoCard && renderModoCard()}

        {modoLista && renderModoTabla()}

        {modoCard && total > 10 && renderPaginacion()}

        {!loading && documentos.length === 0 && !filtroVisible && (
          <RecursoNoDisponible
            mensaje={`Sin registros`}
            rutaImagen="/img/intercambio.png"
          />
        )}

        {!loading && documentos.length === 0 && filtroVisible && (
          <RecursoNoDisponible
            mensaje="No se encontraron solicitudes"
            rutaImagen="/img/londra-error.png"
          />
        )}
      </Box>
      <ConfirmDialog ref={eliminarRef} />
      <CustomDialog
        isOpen={abrirModalFlujo}
        handleClose={cerrarModalFlujoDocumento}
        title={'Seguimiento de documento'}
        maxWidth={'md'}
        altoMaximo={xs ? false : true}
        fullScreen={xs ? true : false}
      >
        {idDocumentoSeleccionado && (
          <ModalFlujoDocumento idDocumento={idDocumentoSeleccionado} />
        )}
      </CustomDialog>
      <FormNuevoDocumento
        ref={nuevoDocRef}
        mensajeDocumento={'Hoja de ruta actual'}
      />
    </>
  )
}

export const TablaDocumentos = forwardRef(TablaDocumentosComponent)
