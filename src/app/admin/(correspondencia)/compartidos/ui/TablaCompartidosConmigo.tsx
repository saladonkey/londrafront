'use client'
import { MainContainer } from '@/components/containers'
import { siteName } from '@/utils'
import { useDocumentoQueryParams } from '@/context/DocumentoQueryParamsProvider'
import { TabNavegacionV2 } from '@/components/TabNavegacion/TabNavegacionV2'
import { AccionItem, ParamClasificacion } from '@/types/hojaRutaTypes'
import {
  Accordion,
  AccordionDetails,
  Box,
  Grid,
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
import { SkeletonCardDocumentos } from '../../(compartidos)/card-documento/SkeletonCardDocumento'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { Paginacion } from '@/components/datatable/Paginacion'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { AsuntoCustom } from '@/components/etiquetaContenido/AsuntoCustom'
import { EtiquetaCustom } from '@/components/etiquetaContenido/etiquetaCustom'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import ModalCompartir, {
  ModalAbrirCompartir,
} from '@/components/compartir/ModalCompartir'
import { obtenerFecha } from '@/utils/fechas'
import {
  ParamTipoCompartir,
  UsuarioAsignacionCompartidoType,
} from '@/types/compartirTypes'
import { ordenFiltrado } from '@/utils/orden'
import { DocHRcompartidosType } from '../types/documentosCompartidosType'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'

import { FiltroRepositorioCompartidos } from './FIltroRepositorioCompartidos'
import ModalDocCompartidoConmigo, {
  ModalAbrirVistaPrevia,
} from './documento-compartido/ModalDocCompartidoConmigo'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { useDocumento } from '@/context/DocumentoProvider'
import { ModoCardCompartido } from './ModoCardCompartido'
import { SkeletonCardSolicitud } from '../../(compartidos)/card-solicitud/SkeletonCardSolicitud'

export type TablaDocumentosRef = {
  handleAccionBuscar?: () => void
}

const TAB_BANDEJA_DOCUMENTOS = 0
const TAB_BANDEJA_HOJAS_RUTA = 1

export const TablaCompartidosConmigo = () => {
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
  } = useDocumentoQueryParams()
  const { cargarDocumentoParaVer } = useDocumento()
  const searchParams = useSearchParams()
  const { cambiarDeRuta } = useProgresoLinealPagina()

  const pathname = usePathname()
  const { sesionPeticionDatos } = useSession()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const {
    cargoSeleccionado,
    // rotarDocAutomaticoSeleccionado,
    modoVistaTablaSeleccionado,
    actualizarModo,
  } = useAuth()
  const modoCard =
    modoVistaTablaSeleccionado === ParamModoVistaPresentacion.CARD
  const modoLista =
    modoVistaTablaSeleccionado === ParamModoVistaPresentacion.LIST
  const [ordenCriteriosDocumentos, setOrdenCriteriosDocumentos] = useState<
    Array<CriterioOrdenType>
  >([])

  const [ordenCriteriosHojasRuta, setOrdenCriteriosHojasRuta] = useState<
    Array<CriterioOrdenType>
  >([])

  const [loading, setLoading] = useState<boolean>(true)
  const [documentos, setDocumentos] = useState<DocHRcompartidosType[]>([])
  const [total, setTotal] = useState<number>(0)

  const modalRef = useRef<ModalAbrirCompartir>(null)
  const modalVistaPreviaRef = useRef<ModalAbrirVistaPrevia>(null)

  useEffect(() => {
    const queryParams = inicializarQueryParams(searchParams, pathname)
    obtenerCompartidosConmigo({
      limite: Number(queryParams.limite),
      pagina: Number(queryParams.pagina),
      tabBandeja: queryParams.tabBandeja,
      filtros: queryParams.filtros,
      orden: queryParams.orden,
    })
    setOrdenCriteriosDocumentos([
      {
        campo: 'compartidoPor',
        nombre: 'Compartido por',
        ordenar: false,
      },
      {
        campo: 'cite',
        nombre: 'Documento',
        ordenar: false,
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
    setOrdenCriteriosHojasRuta([
      {
        campo: 'compartidoPor',
        nombre: 'Compartido por',
        ordenar: false,
      },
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

  const obtenerCompartidosConmigo = async (options: {
    limite: number
    pagina: number
    tabBandeja: number
    filtros: { [key: string]: string }
    orden: string | null
  }) => {
    setLoading(true)
    const tipoPeticion =
      options.tabBandeja === TAB_BANDEJA_DOCUMENTOS
        ? 'documentos'
        : options.tabBandeja === TAB_BANDEJA_HOJAS_RUTA
          ? 'hojas-ruta'
          : undefined
    if (!tipoPeticion) return
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      total: number
      filas: DocHRcompartidosType[]
    }>({
      url: `${Constantes.baseUrl}/compartir/${tipoPeticion}`,
      params: {
        realizarAccionComo: cargoSeleccionado,
        limite: options.limite,
        pagina: options.pagina,
        orden: options.orden,
        ...options.filtros,
      },
      tipo: 'GET',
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
          tabBandeja === TAB_BANDEJA_DOCUMENTOS
            ? ordenCriteriosDocumentos
            : tabBandeja === TAB_BANDEJA_HOJAS_RUTA
              ? ordenCriteriosHojasRuta
              : undefined,
        onSelectItemOrdenacion: (ordenCriterios) => {
          if (tabBandeja === TAB_BANDEJA_DOCUMENTOS)
            setOrdenCriteriosDocumentos(ordenCriterios)
          if (tabBandeja === TAB_BANDEJA_HOJAS_RUTA)
            setOrdenCriteriosHojasRuta(ordenCriterios)
          obtenerCompartidosConmigo({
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
        obtenerCompartidosConmigo({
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
        tituloPrincipal={`${tabBandeja === TAB_BANDEJA_DOCUMENTOS ? 'Documentos' : 'Hojas de ruta'} 
                          compartidos conmigo`}
        justifyContent="left"
        scrollable={true}
        loading={false}
        itemSeleccionado={tabBandeja}
        onChange={(tabIndex) => {
          obtenerCompartidosConmigo({
            limite,
            pagina: 1,
            tabBandeja: tabIndex,
            filtros,
            orden,
          })
          return Promise.resolve(true)
        }}
        items={[{ label: 'Documentos' }, { label: 'Hojas de ruta' }]}
        acciones={armarAccionesTabla()}
      />
    )
  }

  const renderFiltros = () => {
    return (
      <FiltroRepositorioCompartidos
        filtros={filtros}
        mostrarFiltro={mostrarFiltro}
        tabBandeja={tabBandeja}
        cargando={loading}
        onChange={(nuevoFiltro) => {
          const sinCambios =
            JSON.stringify(nuevoFiltro) === JSON.stringify(filtros)
          if (sinCambios) {
            return
          }
          obtenerCompartidosConmigo({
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

  const armarAccionesUsuario = (data: DocHRcompartidosType) => {
    const acciones: AccionItem[] = []
    const icono =
      tabBandeja == TAB_BANDEJA_DOCUMENTOS ? 'visibility' : 'folder_shared'

    acciones.push({
      name: `ver-compartido-${data.id}-${tabBandeja}`,
      label: `Ver ${tabBandeja === TAB_BANDEJA_DOCUMENTOS ? 'documento' : 'hoja de ruta'}`,
      icono: icono,
      onClick: () => {
        if (tabBandeja == TAB_BANDEJA_DOCUMENTOS) {
          cargarDocumentoParaVer(data.id)
          if (modalVistaPreviaRef.current) {
            modalVistaPreviaRef.current.abrirModalDocCompartido({
              id: data.id,
              tipo: data.tipo,
              cite: data.cite,
            })
          }
        } else {
          cambiarDeRuta(`/admin/compartidos/hojas-ruta/${data.id}/documentos`)
        }
      },
    })

    return acciones
  }

  const renderModoCard = () => {
    if (loading) {
      const skeletonMap: Record<string, JSX.Element> = {
        [TAB_BANDEJA_HOJAS_RUTA]: (
          <SkeletonCardDocumentos cantidad={10} animationWave={false} />
        ),
        [TAB_BANDEJA_DOCUMENTOS]: (
          <SkeletonCardSolicitud cantidad={12} animationWave={true} />
        ),
      }
      return skeletonMap[tabBandeja] || null
    }

    const renderCard = (data: DocHRcompartidosType, index: number) => {
      const acciones = armarAccionesUsuario(data)
      return (
        <ModoCardCompartido
          key={index}
          tabBandeja={tabBandeja}
          acciones={acciones}
          theme={theme}
          data={data}
          xs={xs}
        />
      )
    }

    const isDocumentosTab = tabBandeja === TAB_BANDEJA_DOCUMENTOS

    return isDocumentosTab ? (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))',
          pt: 1,
          pb: 1,
        }}
      >
        {documentos.map((data, index) => renderCard(data, index))}
      </Box>
    ) : (
      <Grid container sx={{ mt: 2 }} justifyContent="flex-start">
        {documentos.map((data, index) => (
          <Grid
            key={index}
            item
            xs={12}
            sm={6}
            md={4}
            lg={3}
            container
            justifyContent="space-between"
          >
            {renderCard(data, index)}
          </Grid>
        ))}
      </Grid>
    )
  }

  const formatString = (str: string) => {
    if (!str) return ''
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
  }

  const renderModoTabla = () => {
    const renderColumnaCompartidoPor = (
      usuario: UsuarioAsignacionCompartidoType
    ) => {
      return (
        <Box minWidth={'200px'}>
          <UsuarioCustomV2
            id={usuario.idUsuario}
            titulo={usuario.nombre}
            titulo2={usuario.cargo}
            genero={usuario.genero}
            srcFotoPerfil={usuario.srcFoto}
          />
        </Box>
      )
    }

    const renderColumnaDocumentoHojaRuta = (data: DocHRcompartidosType) => {
      return (
        <Box>
          <CiteCustom
            maxWidth={'280px'}
            tipo={'documento'}
            cite={data.cite}
            tieneBorde={true}
            tipoCopia={'chip'}
          />
          {data.asunto && (
            <AsuntoCustom contenido={data.asunto} maxWidth="100%" />
          )}

          {data.tipo && (
            <EtiquetaCustom
              label={'Tipo'}
              contenido={data.tipo}
              maxWidth="100%"
            />
          )}

          {data.clasificacion && (
            <EtiquetaCustom
              label={'Clasificación'}
              contenido={
                data.clasificacion === ParamClasificacion.PUBLICO
                  ? 'Público'
                  : formatString(data.clasificacion)
              }
              maxWidth="100%"
            />
          )}
        </Box>
      )
    }

    const renderColumnaFechaCreacion = (data: DocHRcompartidosType) => {
      return (
        <Typography sx={{ p: 1 }} variant={'body2'}>
          {obtenerFecha(data.fechaCreacion, 'DD/MM/YYYY')}
        </Typography>
      )
    }

    const renderColumnaEstado = (data: DocHRcompartidosType) => {
      return <SelectorEstados estadoActual={data.estado} />
    }

    const renderColumnaAcciones = (data: DocHRcompartidosType) => {
      const acciones = armarAccionesUsuario(data)
      return (
        <GrupoAcciones name={data.id} acciones={acciones} loading={loading} />
      )
    }

    const contenidoTabla: Array<Array<ReactNode>> = documentos.map(
      (documento) => {
        if (tabBandeja == TAB_BANDEJA_DOCUMENTOS) {
          return [
            renderColumnaCompartidoPor(documento.compartidoPor),
            renderColumnaDocumentoHojaRuta(documento),
            renderColumnaFechaCreacion(documento),
            renderColumnaEstado(documento),
            renderColumnaAcciones(documento),
          ]
        }
        if (tabBandeja === TAB_BANDEJA_HOJAS_RUTA) {
          return [
            renderColumnaCompartidoPor(documento.compartidoPor),
            renderColumnaDocumentoHojaRuta(documento),
            renderColumnaFechaCreacion(documento),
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
            tabBandeja === TAB_BANDEJA_DOCUMENTOS
              ? ordenCriteriosDocumentos
              : tabBandeja === TAB_BANDEJA_HOJAS_RUTA
                ? ordenCriteriosHojasRuta
                : []
          }
          contenidoTabla={contenidoTabla}
          paginacion={renderPaginacion()}
          cambioOrdenCriterios={(ordenCriterios) => {
            tabBandeja === TAB_BANDEJA_DOCUMENTOS
              ? setOrdenCriteriosDocumentos(ordenCriterios)
              : tabBandeja === TAB_BANDEJA_HOJAS_RUTA
                ? setOrdenCriteriosHojasRuta(ordenCriterios)
                : []
            obtenerCompartidosConmigo({
              limite,
              pagina,
              filtros,
              tabBandeja,
              orden: ordenFiltrado(ordenCriterios).join(','),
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
            obtenerCompartidosConmigo({
              limite,
              pagina: nuevaPagina,
              filtros,
              tabBandeja,
              orden,
            })
          }}
          cambioLimite={(nuevoLimite) => {
            obtenerCompartidosConmigo({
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
      <title>{`Compartidos - ${siteName()}`}</title>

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

      {!loading && total === 0 && mostrarFiltro && (
        <Box>
          <RecursoNoDisponible
            mensaje={`No se encontraron ${tabBandeja === TAB_BANDEJA_DOCUMENTOS ? 'documentos' : 'hojas de ruta'}`}
            rutaImagen="/img/intercambio.png"
          />
        </Box>
      )}

      {!loading && total > 10 && modoCard && renderPaginacion()}

      {!loading && total === 0 && !mostrarFiltro && (
        <Box>
          <RecursoNoDisponible
            mensaje={`Aún no se ha compartido nada contigo`}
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

      <ModalCompartir
        ref={modalRef}
        theme={theme}
        tipo={ParamTipoCompartir.DOCUMENTO}
      />

      <ModalDocCompartidoConmigo ref={modalVistaPreviaRef} />
    </MainContainer>
  )
}
