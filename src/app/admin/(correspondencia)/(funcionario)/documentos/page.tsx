'use client'
import { MainContainer } from '@/components/containers'
import { delay, siteName } from '@/utils'
import { useDocumentoQueryParams } from '@/context/DocumentoQueryParamsProvider'
import { TabNavegacionV2 } from '@/components/TabNavegacion/TabNavegacionV2'
import { AccionItem, ParamClasificacion } from '@/types/hojaRutaTypes'
import {
  Accordion,
  AccordionDetails,
  Box,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { usePathname, useSearchParams } from 'next/navigation'
import { ReactNode, useEffect, useRef, useState } from 'react'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { useAuth } from '@/context/AuthProvider'
import { ParamModoVistaPresentacion } from '@/app/inicio/types/loginTypes'
import { Constantes } from '@/config/Constantes'
import { useSession } from '@/hooks'
import { AccionPermitidaDoc, DocumentoType } from './types/documentosTypes'
import { ordenFiltrado } from '@/utils/orden'
import { FiltroRepositorioDocumentos } from './ui/FiltroRepositorioDocumentos'
import { SkeletonCardDocumentos } from '../../(compartidos)/card-documento/SkeletonCardDocumento'
import { CardRepositorioDocumento } from '../../(compartidos)/card-documento/CardRepositorioDocumento'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { Paginacion } from '@/components/datatable/Paginacion'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { ModalFlujoDocumento } from './ui/seguimiento/ModalFlujoDocumento'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { AsuntoCustom } from '@/components/etiquetaContenido/AsuntoCustom'
import { EtiquetaCustom } from '@/components/etiquetaContenido/etiquetaCustom'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { TipoAsignacionCargo } from '@/app/admin/(administracion)/usuarios/types/cargoType'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import ModalCompartir, {
  ModalAbrirCompartir,
} from '@/components/compartir/ModalCompartir'
import { obtenerFecha } from '@/utils/fechas'
import { ParamTipoCompartir } from '@/types/compartirTypes'
import { CloudDone } from '@mui/icons-material'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'

export type TablaDocumentosRef = {
  handleAccionBuscar?: () => void
}

const TAB_BANDEJA_MIS_DOCUMENTOS = 0
const TAB_BANDEJA_REPOSITORIO = 1
const TAB_BANDEJA_ACCESOS = 2

export default function TiposDocumentoPage() {
  const {
    limite,
    pagina,
    filtros,
    tabBandeja,
    orden,
    obtenerOrden,
    actualizarQueryParams,
    inicializarQueryParams,
    switchMostrarFiltro,
    mostrarFiltro,
    cambiarMostrarFiltroSecundario,
    mostrarFiltroSecundario,
  } = useDocumentoQueryParams()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const { sesionPeticionDatos } = useSession()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const {
    cargoSeleccionado,
    rotarDocAutomaticoSeleccionado,
    actualizarModo,
    modoVistaTablaSeleccionado,
  } = useAuth()

  const [ordenCriteriosMisDocumentos, setOrdenCriteriosMisDocumentos] =
    useState<Array<CriterioOrdenType>>([])

  const [ordenCriteriosRepositorio, setOrdenCriteriosRepositorio] = useState<
    Array<CriterioOrdenType>
  >([])

  const [ordenCriteriosAccesos, setOrdenCriteriosAccesos] = useState<
    Array<CriterioOrdenType>
  >([])

  const [loading, setLoading] = useState<boolean>(true)
  const [documentos, setDocumentos] = useState<DocumentoType[]>([])
  const [total, setTotal] = useState<number>(0)
  const [documentoSeleccionado, setDocumentoSeleccionado] = useState<{
    idDocumento: string | null
    cite: string | null
  } | null>({
    idDocumento: null,
    cite: null,
  })

  const [abrirModalSeguimiento, setAbrirModalSeguimiento] = useState(false)
  const abrirModalFlujoDocumento = (idDocumento: string, cite: string) => {
    setDocumentoSeleccionado({ idDocumento, cite })
    setAbrirModalSeguimiento(true)
  }
  const modoCard =
    modoVistaTablaSeleccionado === ParamModoVistaPresentacion.CARD
  const modoLista =
    modoVistaTablaSeleccionado === ParamModoVistaPresentacion.LIST
  //COMPARTIR
  const modalRef = useRef<ModalAbrirCompartir>(null)

  const abrirModalCompartirDocumento = (idDocumento: string, cite: string) => {
    if (modalRef.current) {
      modalRef.current.abrirModalCompartir(idDocumento, cite)
    }
  }

  const cerrarModalFlujoDocumento = async () => {
    setAbrirModalSeguimiento(false)
    await delay(500)
    setDocumentoSeleccionado(null)
  }

  useEffect(() => {
    const queryParams = inicializarQueryParams(searchParams, pathname)
    obtenerDocumentos({
      limite: Number(queryParams.limite),
      pagina: Number(queryParams.pagina),
      tabBandeja: queryParams.tabBandeja,
      filtros: queryParams.filtros,
      orden: queryParams.orden,
    })
    setOrdenCriteriosMisDocumentos([
      {
        campo: 'cite',
        nombre: 'Documento',
        ordenar: false,
      },
      {
        campo: 'hojaRuta',
        nombre: 'Hoja de ruta',
        ordenar: false,
      },
      {
        campo: 'fechaCreacion',
        nombre: 'Fecha de creación',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'fechaCreacion'),
      },
      { campo: 'accionRealizada', nombre: 'Acción realizada', ordenar: false },
      {
        campo: 'estado',
        nombre: 'Estado',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'estado'),
      },
      { campo: 'acciones', nombre: 'Acciones', width: '180px' },
    ])
    setOrdenCriteriosRepositorio([
      {
        campo: 'cite',
        nombre: 'Documento',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'cite'),
      },
      {
        campo: 'hojaRuta',
        nombre: 'Hoja de ruta',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'hojaRuta'),
      },
      {
        campo: 'fechaCreacion',
        nombre: 'Fecha de creación',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'fechaCreacion'),
      },
      {
        campo: 'estado',
        nombre: 'Estado',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'estado'),
      },
      { campo: 'acciones', nombre: 'Acciones', width: '180px' },
    ])
    setOrdenCriteriosAccesos([
      {
        campo: 'cite',
        nombre: 'Documento',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'cite'),
      },
      {
        campo: 'hojaRuta',
        nombre: 'Hoja de ruta',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'hojaRuta'),
      },
      {
        campo: 'fechaCreacion',
        nombre: 'Fecha de creación',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'fechaCreacion'),
      },
      { campo: 'creadoPor', nombre: 'Creado por', ordenar: false },
      { campo: 'accionRealizada', nombre: 'Acción realizada', ordenar: false },
      {
        campo: 'estado',
        nombre: 'Estado',
        ordenar: true,
        orden: obtenerOrden(queryParams, 'estado'),
      },
      { campo: 'acciones', nombre: 'Acciones', width: '180px' },
    ])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargoSeleccionado])

  const obtenerDocumentos = async (options: {
    limite: number
    pagina: number
    tabBandeja: number
    filtros: { [key: string]: string }
    orden: string | null
  }) => {
    setLoading(true)

    const { esCorrecto, datos } = await sesionPeticionDatos<{
      total: number
      filas: DocumentoType[]
    }>({
      tipo: 'GET',
      url: `${Constantes.baseUrl}/documentos/${
        options.tabBandeja === TAB_BANDEJA_MIS_DOCUMENTOS
          ? 'mis-documentos'
          : options.tabBandeja === TAB_BANDEJA_REPOSITORIO
            ? 'repositorio'
            : options.tabBandeja === TAB_BANDEJA_ACCESOS
              ? 'accesos'
              : 'otro'
      }`,
      params: {
        limite: options.limite,
        pagina: options.pagina,
        orden: options.orden,
        ...options.filtros,
        realizarAccionComo: cargoSeleccionado,
      },
    })
    setLoading(false)
    if (!esCorrecto || !datos) return
    setDocumentos(datos.filas)
    setTotal(datos.total)
    actualizarQueryParams(
      {
        limite: String(options.limite),
        pagina: String(options.pagina),
        tabBandeja: options.tabBandeja,
        filtros: options.filtros,
        orden: options.orden,
        abrirModal: null,
        menAprobacion: null,
        varAprobacion: null,
      },
      pathname
    )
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

    if (modoCard) {
      acciones.push({
        tipoAccion: 'ordenacion',
        name: 'ordenar',
        icono: 'sort',
        label: 'Ordenar',
        itemsOrdenacion:
          tabBandeja === TAB_BANDEJA_MIS_DOCUMENTOS
            ? ordenCriteriosMisDocumentos
            : tabBandeja === TAB_BANDEJA_REPOSITORIO
              ? ordenCriteriosRepositorio
              : ordenCriteriosAccesos,
        onSelectItemOrdenacion: (ordenCriterios) => {
          if (tabBandeja === TAB_BANDEJA_MIS_DOCUMENTOS)
            setOrdenCriteriosMisDocumentos(ordenCriterios)
          if (tabBandeja === TAB_BANDEJA_REPOSITORIO)
            setOrdenCriteriosRepositorio(ordenCriterios)
          // setOrdenCriterios(ordenCriterios)
          if (tabBandeja === TAB_BANDEJA_ACCESOS)
            setOrdenCriteriosAccesos(ordenCriterios)
          obtenerDocumentos({
            limite,
            pagina,
            tabBandeja,
            filtros,
            orden: ordenFiltrado(ordenCriterios).join(','),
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
        obtenerDocumentos({
          limite,
          pagina,
          tabBandeja,
          filtros,
          orden,
        })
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

    return acciones
  }

  const renderTabBandeja = () => {
    return (
      <TabNavegacionV2
        flexWrap={true}
        tituloPrincipal={`Documentos${cargoSeleccionado === TipoAsignacionCargo.INTERINO ? ' - Interino' : ''}`}
        justifyContent="left"
        scrollable={true}
        loading={false}
        itemSeleccionado={tabBandeja}
        onChange={(tabIndex) => {
          obtenerDocumentos({
            limite,
            pagina: 1,
            tabBandeja: tabIndex,
            filtros,
            orden,
          })
          return Promise.resolve(true)
        }}
        items={[
          { label: 'Mis documentos' },
          { label: 'Repositorio' },
          { label: 'Autorizados' },
        ]}
        acciones={armarAccionesTabla()}
      />
    )
  }

  const renderFiltros = () => {
    return (
      <FiltroRepositorioDocumentos
        titulo1={'Documentos'}
        titulo2={'Hojas de Ruta'}
        filtros={filtros}
        mostrarFiltro={mostrarFiltro}
        cambiarMostrarFiltroSecundario={cambiarMostrarFiltroSecundario}
        mostrarFiltroSecundario={mostrarFiltroSecundario}
        tabBandeja={tabBandeja}
        cargando={loading}
        onChange={(nuevoFiltro) => {
          const sinCambios =
            JSON.stringify(nuevoFiltro) === JSON.stringify(filtros)
          if (sinCambios) {
            return
          }
          obtenerDocumentos({
            limite,
            pagina: 1,
            tabBandeja,
            filtros: nuevoFiltro,
            orden,
          })
        }}
      />
    )
  }

  const renderModoCard = () => {
    if (loading) {
      return <SkeletonCardDocumentos cantidad={10} animationWave={false} />
    } else {
      return (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))',
            pt: 1,
            pb: 1,
          }}
        >
          {documentos.map((documento: DocumentoType, documentoIndex) => {
            return (
              documento && (
                <div key={documentoIndex}>
                  <CardRepositorioDocumento
                    ajusteAutomatico={true}
                    cerrarReversoAutomatico={rotarDocAutomaticoSeleccionado}
                    data={documento}
                    accionesMenu={armarAccionesDocumento(documento)}
                  />
                </div>
              )
            )
          })}
        </Box>
      )
    }
  }

  const armarAccionesDocumento = (documento: DocumentoType) => {
    const acciones: AccionItem[] = []
    const { tabla } = documento.accionesPermitidas || {}
    if (tabla?.includes(AccionPermitidaDoc.VER)) {
      acciones.push({
        name: 'verDocumento',
        icono: 'visibility',
        label: 'Ver documento',
        onClick: () => {
          cambiarDeRuta(`/admin/documentos/${documento.id}`)
        },
      })
    }
    if (tabla?.includes(AccionPermitidaDoc.SEGUIMIENTO)) {
      acciones.push({
        name: 'verFlujo',
        icono: 'timeline',
        label: 'Seguimiento',
        onClick: () => {
          abrirModalFlujoDocumento(documento.id, documento.cite)
        },
      })
    }

    if (tabla?.includes(AccionPermitidaDoc.COMPARTIR)) {
      acciones.push({
        name: `compartir`,
        label: 'Usuarios compartidos',
        iconoSvg: 'usuarioCompartir',
        color: modoCard ? 'primary' : undefined,
        onClick: () => {
          abrirModalCompartirDocumento(documento.id, documento.cite)
        },
      })
    }

    return acciones
  }

  const formatString = (str: string) => {
    if (!str) return ''
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
  }

  const renderModoTabla = () => {
    const renderColumnaDocumento = (documento: DocumentoType) => {
      const mostrarInfoCompartido =
        (documento.cantidadUsuariosCompartidos ?? 0) > 0 &&
        documento.accionesPermitidas?.tabla?.includes(
          AccionPermitidaDoc.COMPARTIR
        ) === true
      return (
        <Box>
          {mostrarInfoCompartido && (
            <CloudDone
              sx={{
                position: 'absolute',
                left: -16,
                top: 4,
                fontSize: '14px',
                color: '#FF9EB8',
              }}
            ></CloudDone>
          )}
          <CiteCustom
            maxWidth={'280px'}
            tipo={'documento'}
            cite={documento.cite}
            tieneBorde={true}
            tipoCopia={'chip'}
          />
          <AsuntoCustom contenido={documento.asunto} maxWidth="100%" />

          <EtiquetaCustom
            label={'Tipo'}
            contenido={documento.tipo}
            maxWidth="100%"
          />

          {documento.clasificacion && (
            <EtiquetaCustom
              label={'Clasificación'}
              contenido={
                documento.clasificacion === ParamClasificacion.PUBLICO
                  ? 'Público'
                  : formatString(documento.clasificacion)
              }
              maxWidth="100%"
            />
          )}
        </Box>
      )
    }

    const renderColumnaHojaRuta = (documento: DocumentoType) => {
      return (
        <Box>
          <CiteCustom
            maxWidth={'280px'}
            tipo={'hojaRuta'}
            cite={documento.hojaRuta.cite}
            citePadre={documento.hojaRuta.citeHojaRutaPadre}
            tieneBorde={true}
            tipoCopia={'chip'}
          />

          <AsuntoCustom contenido={documento.hojaRuta.asunto} maxWidth="100%" />
        </Box>
      )
    }

    const renderColumnaFechaCreacion = (documento: DocumentoType) => {
      return (
        <Typography sx={{ p: 1 }} variant={'body2'}>
          {obtenerFecha(documento.fechaCreacion, 'DD/MM/YYYY')}
        </Typography>
      )
    }

    const renderColumnaAccionRealizada = (documento: DocumentoType) => {
      return (
        <Typography variant={'body2'}>{documento.tipoParticipacion}</Typography>
      )
    }

    const renderColumnaEstado = (documento: DocumentoType) => {
      return <SelectorEstados estadoActual={documento.estado} />
    }

    const renderColumnaAcciones = (documento: DocumentoType) => {
      const acciones = armarAccionesDocumento(documento)
      return (
        <GrupoAcciones
          name={documento.id}
          acciones={acciones}
          loading={loading}
        />
      )
    }

    const renderColumnaCreadoPor = (documento: DocumentoType) => {
      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            pl: 1,
          }}
        >
          {documento.creadoPor ? (
            <UsuarioCustomV2
              srcFotoPerfil={documento.creadoPor.srcFoto}
              variantTitulo={'subtitle2'}
              titulo={documento.creadoPor.nombreCompleto}
              titulo2={documento.creadoPor.cargo}
              genero={documento.creadoPor.genero}
              id={documento.creadoPor.id}
            />
          ) : (
            <Typography variant={'body2'}>Sin información</Typography>
          )}
        </Box>
      )
    }

    const contenidoTabla: Array<Array<ReactNode>> = documentos.map(
      (documento) => {
        if (tabBandeja == TAB_BANDEJA_MIS_DOCUMENTOS) {
          return [
            renderColumnaDocumento(documento),
            renderColumnaHojaRuta(documento),
            renderColumnaFechaCreacion(documento),
            renderColumnaAccionRealizada(documento),
            renderColumnaEstado(documento),
            renderColumnaAcciones(documento),
          ]
        }
        if (tabBandeja === TAB_BANDEJA_REPOSITORIO) {
          return [
            renderColumnaDocumento(documento),
            renderColumnaHojaRuta(documento),
            renderColumnaFechaCreacion(documento),
            renderColumnaEstado(documento),
            renderColumnaAcciones(documento),
          ]
        }
        if (tabBandeja === TAB_BANDEJA_ACCESOS) {
          return [
            renderColumnaDocumento(documento),
            renderColumnaHojaRuta(documento),
            renderColumnaFechaCreacion(documento),
            renderColumnaCreadoPor(documento),
            renderColumnaAccionRealizada(documento),
            renderColumnaEstado(documento),
            renderColumnaAcciones(documento),
          ]
        }
        return []
      }
    )

    return (
      <>
        <CustomDataTable
          ocultarBarraTitulo
          cargando={loading}
          ocultarMensajeSinRegistro
          columnas={
            tabBandeja === TAB_BANDEJA_MIS_DOCUMENTOS
              ? ordenCriteriosMisDocumentos
              : tabBandeja === TAB_BANDEJA_REPOSITORIO
                ? ordenCriteriosRepositorio
                : ordenCriteriosAccesos
          }
          contenidoTabla={contenidoTabla}
          paginacion={renderPaginacion()}
          cambioOrdenCriterios={(ordenCriterios) => {
            tabBandeja === TAB_BANDEJA_MIS_DOCUMENTOS
              ? setOrdenCriteriosMisDocumentos(ordenCriterios)
              : tabBandeja === TAB_BANDEJA_REPOSITORIO
                ? setOrdenCriteriosRepositorio(ordenCriterios)
                : tabBandeja === TAB_BANDEJA_ACCESOS
                  ? setOrdenCriteriosAccesos(ordenCriterios)
                  : []
            obtenerDocumentos({
              limite,
              pagina,
              filtros,
              tabBandeja,
              orden: ordenFiltrado(ordenCriterios).join(','),
              // modo,
            })
          }}
        />
      </>
    )
  }

  const renderPaginacion = () => {
    return (
      <Box>
        <Paginacion
          pagina={pagina}
          limite={limite}
          total={total}
          cambioPagina={(nuevaPagina) => {
            obtenerDocumentos({
              limite,
              pagina: nuevaPagina,
              filtros,
              tabBandeja,
              orden,
            })
          }}
          cambioLimite={(nuevoLimite) => {
            obtenerDocumentos({
              limite: nuevoLimite,
              pagina: 1,
              filtros,
              tabBandeja,
              orden,
            })
          }}
        />
      </Box>
    )
  }

  return (
    <MainContainer>
      <title>{`Documentos - ${siteName()}`}</title>

      <Accordion expanded={mostrarFiltro}>
        <Box display={'flex'} alignItems={'center'} width={'100%'}>
          <Box width={'100%'}>{renderTabBandeja()}</Box>
        </Box>
        <AccordionDetails sx={{ m: 0, p: 0 }}>
          {renderFiltros()}
        </AccordionDetails>
      </Accordion>

      {modoCard && renderModoCard()}

      {modoLista && renderModoTabla()}

      {!loading && total > 10 && modoCard && renderPaginacion()}

      {!loading && documentos.length === 0 && !mostrarFiltro && (
        <Box>
          <RecursoNoDisponible
            mensaje={`Sin registros`}
            rutaImagen="/img/intercambio.png"
          />
        </Box>
      )}

      {!loading && documentos.length === 0 && mostrarFiltro && modoCard && (
        <Box>
          <RecursoNoDisponible
            mensaje="No se encontraron solicitudes"
            rutaImagen="/img/londra-error.png"
          />
        </Box>
      )}
      <CustomDialog
        isOpen={abrirModalSeguimiento}
        handleClose={cerrarModalFlujoDocumento}
        title={documentoSeleccionado?.cite || 'Sin cite'}
        subtitle={'Seguimiento de documento'}
        icon={xs ? undefined : 'assignment'}
        maxWidth={'md'}
        altoMaximo={xs ? false : true}
        fullScreen={xs ? true : false}
      >
        {documentoSeleccionado?.idDocumento && (
          <ModalFlujoDocumento
            idDocumento={documentoSeleccionado.idDocumento}
          />
        )}
      </CustomDialog>

      <ModalCompartir
        ref={modalRef}
        theme={theme}
        tipo={ParamTipoCompartir.DOCUMENTO}
      />
    </MainContainer>
  )
}
