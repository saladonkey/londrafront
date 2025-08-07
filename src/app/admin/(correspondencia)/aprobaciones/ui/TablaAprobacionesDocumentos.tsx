import React, {
  Fragment,
  ReactElement,
  ReactNode,
  Ref,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { AccionItem, DocumentoInfo } from '@/types/hojaRutaTypes'
import { useSearchParams } from 'next/navigation'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import {
  Accordion,
  AccordionDetails,
  Box,
  Checkbox,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { Constantes } from '@/config/Constantes'
import { ordenFiltrado } from '@/utils/orden'
import { Paginacion } from '@/components/datatable/Paginacion'
import { useDocumentoQueryParams } from '@/context/DocumentoQueryParamsProvider'
import { useAuth } from '@/context/AuthProvider'
import {
  AccionPermitidaDoc,
  DocumentoType,
} from '../../(funcionario)/documentos/types/documentosTypes'
import { FiltroRepositorioDocumentos } from '../../(funcionario)/documentos/ui/FiltroRepositorioDocumentos'
import { TabNavegacionV2 } from '@/components/TabNavegacion/TabNavegacionV2'
import { ValidezLegal } from '@/app/admin/(configuracion)/tipos-documento/constants'
import { useAlerts, useSession } from '@/hooks'
import { InterpreteMensajes, delay, guardarCookie, obtenerUrl } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import useFirmador from '@/hooks/useFirmador'
import { BackdropVista } from '@/components/progreso/Backdrop'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { ModalAprobacionDocumento } from './ModalAprobacionDocumento'
import { ModalFlujoDocumento } from '../../(funcionario)/documentos/ui/seguimiento/ModalFlujoDocumento'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { AsuntoCustom } from '@/components/etiquetaContenido/AsuntoCustom'
import { EtiquetaCustom } from '@/components/etiquetaContenido/etiquetaCustom'
import { obtenerFecha } from '@/utils/fechas'

export type TablaRepositorioDocumentosRef = {
  handleAccionBuscar?: () => void
}

type TableModel = DocumentoInfo

const TABS = [{ label: 'Pendientes aprobación' }, { label: 'Pendientes firma' }]

type Props = {
  onActionAddClick?: () => void
  onActionSeleccionar?: (row: TableModel) => void
  ocultarBarraTitulo?: boolean
  mobile?: boolean
}

const TablaAprobacionesDocumentosComponent = (
  props: Props,
  ref: Ref<TablaRepositorioDocumentosRef>
): ReactElement => {
  const { ocultarBarraTitulo } = props
  const {
    limite,
    pagina,
    tabBandeja,
    mostrarFiltro,
    cambiarMostrarFiltro,
    mostrarFiltroSecundario,
    cambiarMostrarFiltroSecundario,
    filtros,
    orden,
    actualizarQueryParams,
    inicializarQueryParams,
    obtenerOrden,
  } = useDocumentoQueryParams()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState<boolean>(false)
  const eliminarRef = useRef<ConfirmRef>(null)
  const [total, setTotal] = useState<number>(0)
  const [, setOrdenCriterios] = useState<Array<CriterioOrdenType>>([])
  const theme = useTheme()
  const { Alerta } = useAlerts()
  const { obtenerEstado: obtenerEstadoFirmatic, firmarDocumentosLote } =
    useFirmador()
  const { sesionPeticion, sesionPeticionDatos } = useSession()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const { usuario, cargoSeleccionado, obtenerConfigGlobal } = useAuth()
  const [datosSeleccionado, setDatosSeleccionado] = useState<DocumentoType[]>(
    []
  )
  const [irAprobaciones, setIrAprobaciones] = useState<boolean>(false)
  const [firmaEnProceso, setFirmaEnProceso] = useState<boolean>(false)
  const [documentosData, setDocumentosData] = useState<DocumentoType[]>([])
  const [documentoAprobacion, setDocumentoAprobacion] = useState<
    DocumentoType | undefined | null
  >()
  const [modalAprobacion, setModalAprobacion] = useState(false)

  const TAMANIO_MAXIMO_PETICION_APROBACIONES_MEGABYTES =
    obtenerConfigGlobal().tamanioMaximoFilesAprobaciones

  const verificarHabilitacionFirma = (itemRow: DocumentoType) => {
    return (
      datosSeleccionado.map((i: any) => i.id).includes(itemRow.id) ||
      itemRow.estado !== 'REVISADO'
    )
  }

  const [totalAprobacionesMegaBytes, setTotalAprobacionesMegaBytes] =
    useState<number>(0)

  const firmarEnLote = async () => {
    if (datosSeleccionado.length === 0) {
      Alerta({
        mensaje: 'Debe seleccionar uno o más documentos',
        variant: 'warning',
      })
      return
    }
    const idDocumentos = datosSeleccionado
      .filter((item: any) => item.validezLegal === ValidezLegal.FIRMA_DIGITAL)
      .map((item: any) => item.id)
    if (idDocumentos.length === 0) {
      Alerta({
        mensaje: 'Debe seleccionar documentos válidos',
        variant: 'warning',
      })
      return
    }
    await obtenerDatosFirma(idDocumentos)
  }

  const aprobarEnLote = async () => {
    if (datosSeleccionado.length === 0) {
      Alerta({
        mensaje: 'Debe seleccionar uno o más documentos',
        variant: 'warning',
      })
      return
    }
    const idDocumentos = datosSeleccionado
      .filter(
        (item: any) => item.validezLegal === ValidezLegal.CIUDADANIA_DIGITAL
      )
      .map((item: any) => item.id)
    if (idDocumentos.length === 0) {
      Alerta({
        mensaje: 'Debe seleccionar documentos válidos',
        variant: 'warning',
      })
      return
    }
    const path = `${window.location.pathname}${window.location.search ? `${window.location.search}` : ''}`
    guardarCookie('pathAprobarCD', path)
    await aprobarDocumentosLote(idDocumentos)
  }

  const aprobarDocumentosLote = async (idDocumentos: string[]) => {
    setFirmaEnProceso(true)
    setIrAprobaciones(true)
    try {
      const baseUrl = `${Constantes.baseUrl}/aprobaciones/interno/aprobar-multiple`
      const respuesta = await sesionPeticion({
        url: `${baseUrl}`,
        tipo: 'POST',
        body: idDocumentos,
      })
      if (respuesta.finalizado && respuesta.datos) {
        window.location.href = respuesta.datos.link
      }
      setDatosSeleccionado([])
      setTotalAprobacionesMegaBytes(0)
    } catch (e) {
      imprimir(`Error al aprobar documentos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setIrAprobaciones(false)
      setFirmaEnProceso(false)
    }
  }

  const obtenerDatosFirma = async (idDocumentos: string[]) => {
    setFirmaEnProceso(true)
    setIrAprobaciones(true)
    try {
      const firmaticActivo = await obtenerEstadoFirmatic()
      if (!firmaticActivo) {
        throw new Error('El servicio de firma no está disponible')
      }
      const baseUrl = `${obtenerUrl(Constantes.baseUrl)}documentos/firma`
      const datosBase64 = await sesionPeticion({
        url: `${baseUrl}/generacion/lote`,
        tipo: 'POST',
        body: { idDocumentos },
      })
      if (!datosBase64.finalizado)
        throw new Error('No se pudo obtener datos para firmar')
      const { idDocumentoName, firmaBase64 } = datosBase64.datos
      // TODO: Quitar validación solo para local y test(QA) de forma temporal
      if (
        !Constantes.baseUrl?.includes('.agcs.agetic.gob.bo/') &&
        !Constantes.baseUrl?.includes('.dev.agetic.gob.bo/') &&
        Constantes.appEnv === 'production'
      ) {
        firmaBase64.ci = usuario?.persona.nroDocumento
      }
      const datosFirmados = await firmarDocumentosLote(firmaBase64)
      const registroFirma = await sesionPeticion({
        url: `${baseUrl}/registro/lote`,
        tipo: 'PATCH',
        body: {
          ...datosFirmados,
          idDocumentoName,
        },
      })
      await delay(250)
      Alerta({
        mensaje: InterpreteMensajes(registroFirma),
        variant: 'success',
      })
      await obtenerDocumentos({
        limite,
        pagina,
        filtros,
        orden,
        tabBandeja,
      })
    } catch (e) {
      imprimir(`Error al obtener datos para firmar`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setIrAprobaciones(false)
      setFirmaEnProceso(false)
    }
  }

  const abrirModalAprobacion = (documento: DocumentoType) => {
    setDocumentoAprobacion(documento)
    setModalAprobacion(true)
  }

  //para el modal de aprobación
  const cerrarModalAprobacion = async () => {
    setModalAprobacion(false)
    await delay(500)
    setDocumentoAprobacion(undefined)
  }

  const obtenerDocumentos = async (opt: {
    pagina: number
    limite: number
    filtros: { [key: string]: string }
    orden: string | null
    tabBandeja: number
  }) => {
    setLoading(true)
    const baseUrl = `${Constantes.baseUrl}/documentos/repositorio`
    const rutas = [
      `${baseUrl}/pendientes-aprobacion`,
      `${baseUrl}/pendientes-firma`,
    ]

    const { esCorrecto, datos } = await sesionPeticionDatos<{
      total: number
      filas: DocumentoType[]
    }>({
      url: `${rutas[opt.tabBandeja ? opt.tabBandeja : 0]}`,
      params: {
        pagina: opt.pagina,
        limite: opt.limite,
        ...opt.filtros,
        orden: opt.orden,
        realizarAccionComo: cargoSeleccionado,
      },
    })
    setLoading(false)
    if (!esCorrecto || !datos) return null
    setDocumentosData(datos.filas)

    setTotal(datos.total)
    actualizarQueryParams({
      limite: String(opt.limite),
      pagina: String(opt.pagina),
      tabBandeja: opt.tabBandeja,
      filtros: opt.filtros,
      orden: opt.orden,
      //para abrir el modal de aprobación de forma automática después de una firma
      abrirModal: null,
      menAprobacion: null,
      varAprobacion: null,
    })
    return datos.filas
  }

  const obtenerDocumentoPorId = async (idDocumento: string) => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      total: number
      filas: DocumentoType[]
    }>({
      url: `${Constantes.baseUrl}/documentos/repositorio/pendientes-aprobacion`,
      params: {
        idDocumento: idDocumento,
        realizarAccionComo: cargoSeleccionado,
      },
    })
    setLoading(false)
    if (!esCorrecto || !datos) return null

    if (datos.filas[0]) {
      return datos.filas[0]
    } else {
      return null
    }
  }

  const handleAccionBuscar = () => {
    const nuevoMostrarFiltro = !mostrarFiltro
    cambiarMostrarFiltro(nuevoMostrarFiltro)

    const nuevosFiltros: { [key: string]: string } = nuevoMostrarFiltro
      ? { ...filtros }
      : {}
    const sinCambios = JSON.stringify(nuevosFiltros) === JSON.stringify(filtros)
    if (sinCambios) {
      return
    }
    obtenerDocumentos({
      limite,
      pagina,
      tabBandeja,
      filtros: nuevosFiltros,
      orden,
    })
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleAccionBuscarCallback = useCallback(handleAccionBuscar, [
    mostrarFiltro,
    cambiarMostrarFiltro,
  ])

  const handleAccionActualizar = () => {
    obtenerDocumentos({
      limite,
      pagina,
      tabBandeja,
      filtros,
      orden,
    })
  }

  const [documentoSeleccionado, setDocumentoSeleccionado] = useState<{
    idDocumento: string | null
    cite: string | null
  }>({
    idDocumento: null,
    cite: null,
  })

  const [abrirModalFlujo, setAbrirModalFlujo] = useState(false)
  const abrirModalFlujoDocumento = (idDocumento: string, cite: string) => {
    setDocumentoSeleccionado({ idDocumento: idDocumento, cite: cite })
    setAbrirModalFlujo(true)
  }
  const cerrarModalFlujoDocumento = async () => {
    setAbrirModalFlujo(false)
    await delay(500)
    setDocumentoSeleccionado({ idDocumento: null, cite: null })
  }

  const verificarPesoDocumentosAprobaciones = (
    documento: DocumentoType,
    seleccionado: boolean
  ) => {
    const tamanioMegaBytes =
      Number(
        datosSeleccionado.reduce(
          (acc, documento) => acc + (documento.tamanioMegaBytes || 0),
          0
        )
      ) +
      (seleccionado
        ? Number(documento.tamanioMegaBytes || 0)
        : -Number(documento.tamanioMegaBytes || 0))

    if (tamanioMegaBytes > TAMANIO_MAXIMO_PETICION_APROBACIONES_MEGABYTES) {
      Alerta({
        mensaje: `El tamaño total de los documentos seleccionados supera el límite permitido de ${TAMANIO_MAXIMO_PETICION_APROBACIONES_MEGABYTES} MB, elimine uno o más documentos.`,
        variant: 'warning',
      })
      return false
    }
    setTotalAprobacionesMegaBytes(Number(tamanioMegaBytes.toFixed(2)))
    return true
  }

  const handleAccionSeleccionar = (
    documento: DocumentoType,
    seleccionado: boolean
  ) => {
    if (tabBandeja === 0) {
      const pesoPermitido = verificarPesoDocumentosAprobaciones(
        documento,
        seleccionado
      )
      if (!pesoPermitido) {
        return
      }
    }

    if (seleccionado) {
      setDatosSeleccionado((prev) => [...prev, documento])
    } else {
      const nuevaSeleccion = datosSeleccionado.filter(
        (item) => item.id !== documento.id
      )
      setDatosSeleccionado(nuevaSeleccion)
    }
  }

  // #region RENDERIZADO
  const armarAccionesTabla = () => {
    const acciones: AccionItem[] = []

    if (
      tabBandeja === 0 &&
      (datosSeleccionado.length > 0 || totalAprobacionesMegaBytes > 0)
    ) {
      acciones.push({
        name: 'aprobar-lote',
        label: `Total ${totalAprobacionesMegaBytes} MB de ${TAMANIO_MAXIMO_PETICION_APROBACIONES_MEGABYTES} MB`,
        tipoAccion: 'texto',
        disabled: datosSeleccionado.length === 0,
      })
    }

    acciones.push({
      name: 'buscar',
      icono: 'search',
      label: 'Buscar',
      disabled: loading,
      onClick: handleAccionBuscar,
    })

    acciones.push({
      name: 'actualizar',
      icono: 'refresh',
      label: 'Actualizar',
      disabled: loading,
      onClick: handleAccionActualizar,
    })

    if (tabBandeja === 1) {
      acciones.push({
        name: 'firma-lote',
        icono: 'done_all',
        label: 'Firmar documentos',
        tipoAccion: 'boton',
        onClick: () => firmarEnLote(),
        disabled: datosSeleccionado.length === 0,
      })
    }

    if (tabBandeja === 0) {
      acciones.push({
        name: 'aprobar-lote',
        icono: 'fingerprint',
        label: 'Aprobar documentos',
        tipoAccion: 'boton',
        onClick: () => aprobarEnLote(),
        disabled: datosSeleccionado.length === 0,
      })
    }

    return acciones
  }

  const renderTituloTabla = () => {
    return (
      <>
        <BackdropVista
          color={'inherit'}
          titulo={
            !firmaEnProceso
              ? 'Redireccionando a aprobaciones, espere por favor...'
              : 'Firmando documentos, espere por favor...'
          }
          cargando={irAprobaciones}
        />
        <TabNavegacionV2
          tituloPrincipal="Documentos para aprobar y firmar"
          justifyContent="left"
          flexWrap={true}
          scrollable={true}
          loading={loading}
          itemSeleccionado={tabBandeja}
          onChange={async (tabIndex) => {
            await obtenerDocumentos({
              limite,
              pagina,
              tabBandeja: tabIndex,
              filtros,
              orden,
            })
            setDatosSeleccionado([])
            setTotalAprobacionesMegaBytes(0)
            return Promise.resolve(true)
          }}
          items={TABS}
          acciones={armarAccionesTabla()}
        />
      </>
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

  const renderModoTabla = () => {
    const ordenCriterios: Array<CriterioOrdenType> = [
      { campo: 'cite', nombre: 'Documento', ordenar: false },
      { campo: 'hojaRuta', nombre: 'Hoja de ruta', ordenar: false },

      {
        campo: 'fechaCreacion',
        nombre: 'Fecha creación',
        ordenar: true,
      },
      {
        campo: 'accionRealizada',
        nombre: 'Accion Realizada',
        ordenar: false,
      },
      { campo: 'acciones', nombre: 'Acciones', width: '180px' },
    ]

    if (tabBandeja === 0) {
      ordenCriterios.unshift({
        campo: 'check',
        nombre: '',
        ordenar: false,
        component: (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'left',
              padding: '0px',
              width: '100%',
              height: '100%',
            }}
          >
            <Checkbox
              checked={
                documentosData.length > 0 &&
                documentosData.every((item) =>
                  datosSeleccionado.some((item2) => item.id === item2.id)
                )
              }
              indeterminate={
                documentosData.some((item) =>
                  datosSeleccionado.some((item2) => item.id === item2.id)
                ) &&
                !documentosData.every((item) =>
                  datosSeleccionado.some((item2) => item.id === item2.id)
                )
              }
              onChange={(e, seleccionado) => {
                if (seleccionado) {
                  const totalDocumentosMegas = Number(
                    documentosData.reduce(
                      (acc, documento) =>
                        acc + (documento.tamanioMegaBytes || 0),
                      0
                    )
                  )

                  if (
                    totalDocumentosMegas >
                    TAMANIO_MAXIMO_PETICION_APROBACIONES_MEGABYTES
                  ) {
                    Alerta({
                      mensaje: `El tamaño total de los todos los documentos a seleccionar supera el límite permitido de ${TAMANIO_MAXIMO_PETICION_APROBACIONES_MEGABYTES} MB, seleccione uno a uno los documentos.`,
                      variant: 'warning',
                    })
                    return
                  }

                  setDatosSeleccionado((prev) => [
                    ...new Set([...prev, ...documentosData]),
                  ])
                  setTotalAprobacionesMegaBytes(
                    Number(totalDocumentosMegas.toFixed(2))
                  )
                } else {
                  const documentosSeleccionadosEliminar = documentosData.filter(
                    (documento) =>
                      datosSeleccionado.some((doc) => doc.id === documento.id)
                  )

                  const megasEliminar = Number(
                    documentosSeleccionadosEliminar.reduce(
                      (acc, documento) =>
                        acc + (documento.tamanioMegaBytes || 0),
                      0
                    )
                  )

                  setDatosSeleccionado((prev) =>
                    prev.filter(
                      (doc) =>
                        !documentosSeleccionadosEliminar.some(
                          (documento) => documento.id === doc.id
                        )
                    )
                  )
                  setTotalAprobacionesMegaBytes((prev) =>
                    Number((prev - megasEliminar).toFixed(2))
                  )
                }
              }}
            />
          </Box>
        ),
      })
    }

    const renderColumnaCheck = (documento: DocumentoType) => {
      const seleccionado = datosSeleccionado.some(
        (doc: DocumentoType) => doc.id === documento.id
      )
      return (
        <Checkbox
          checked={seleccionado}
          disabled={
            (documento.tamanioMegaBytes || 0) >
              TAMANIO_MAXIMO_PETICION_APROBACIONES_MEGABYTES ||
            (!seleccionado &&
              Number(
                totalAprobacionesMegaBytes + (documento.tamanioMegaBytes || 0)
              ) > TAMANIO_MAXIMO_PETICION_APROBACIONES_MEGABYTES)
          }
          onChange={(e, seleccionado) => {
            handleAccionSeleccionar(documento, seleccionado)
          }}
        />
      )
    }

    const renderColumnaDocumento = (documento: DocumentoType) => {
      return (
        <Box>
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
        <Typography variant={'body2'}>
          {obtenerFecha(documento.fechaCreacion, 'DD/MM/YYYY')}
        </Typography>
      )
    }
    const renderColumnaAccionRealizada = (documento: DocumentoType) => {
      return (
        <Typography variant={'body2'} minWidth={'150px'} maxWidth={'200px'}>
          {documento.tipoParticipacion}
        </Typography>
      )
    }

    const renderColumnaAcciones = (documento: DocumentoType) => {
      return (
        <Box key={`${documento.id}-acciones`}>
          {documento.validezLegal === ValidezLegal.CIUDADANIA_DIGITAL && (
            <IconoTooltip
              id={`${documento.id}-aprobar-documento`}
              titulo={'Aprobar con Ciudadanía'}
              color={'success'}
              accion={() => {
                abrirModalAprobacion(documento)
              }}
              icono={'fingerprint'}
              name={'Aprobar con Ciudadanía'}
            />
          )}
          {documento.validezLegal === ValidezLegal.FIRMA_DIGITAL && (
            <IconoTooltip
              id={`${documento.id}-firmar-documento`}
              titulo={'Firmar digitalmente'}
              color={'primary'}
              accion={() => obtenerDatosFirma([documento.id])}
              desactivado={verificarHabilitacionFirma(documento)}
              icono={'done_all'}
              name={'Firmar digitalmente'}
            />
          )}

          {documento.accionesPermitidas.tabla.includes(
            AccionPermitidaDoc.SEGUIMIENTO
          ) && (
            <IconoTooltip
              id={`${documento.id}-verFlujo-seguimiento`}
              titulo={'Seguimiento'}
              color={'primary'}
              accion={() =>
                abrirModalFlujoDocumento(documento.id, documento.cite)
              }
              icono={'timeline'}
              name={'Seguimiento'}
            />
          )}
        </Box>
      )
    }

    const contenidoTabla: Array<Array<ReactNode>> = documentosData.map(
      (documento) => {
        return [
          ...(tabBandeja === 0 ? [renderColumnaCheck(documento)] : []),
          renderColumnaDocumento(documento),
          renderColumnaHojaRuta(documento),
          renderColumnaFechaCreacion(documento),
          renderColumnaAccionRealizada(documento),
          renderColumnaAcciones(documento),
        ]
      }
    )

    return (
      <>
        <CustomDataTable
          ocultarBarraTitulo
          cargando={loading}
          ocultarMensajeSinRegistro
          columnas={ordenCriterios}
          contenidoTabla={contenidoTabla}
          paginacion={renderPaginacion()}
          seleccionable={tabBandeja === 1}
          seleccionados={(indices) => {
            if (tabBandeja === 0) {
              return
            }
            setDatosSeleccionado(
              documentosData.filter((value, index) => indices.includes(index))
            )
          }}
          cambioOrdenCriterios={(ordenCriterios) => {
            setOrdenCriterios(ordenCriterios)
            obtenerDocumentos({
              limite,
              pagina,
              tabBandeja,
              filtros,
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
            obtenerDocumentos({
              limite,
              pagina: nuevaPagina,
              tabBandeja,
              filtros,
              orden,
            })
          }}
          cambioLimite={(nuevoLimite) => {
            obtenerDocumentos({
              limite: nuevoLimite,
              pagina: 1,
              tabBandeja,
              filtros,
              orden,
            })
          }}
        />
      </Box>
    )
  }

  const alertaFirma = (
    mensaje: string,
    variant: string,
    finalizado?: boolean
  ) => {
    const variantValido:
      | 'default'
      | 'error'
      | 'success'
      | 'warning'
      | 'info'
      | undefined =
      variant === 'default' ||
      variant === 'error' ||
      variant === 'success' ||
      variant === 'warning' ||
      variant === 'info'
        ? variant
        : undefined

    setTimeout(
      () =>
        Alerta({
          mensaje:
            finalizado &&
            variantValido !== 'error' &&
            variantValido !== 'warning'
              ? 'El documento fue aprobado y ya no se encuentra en la bandeja de aprobaciones y firmas.'
              : mensaje,
          variant: variantValido,
        }),
      1500
    )
  }

  const retornoDeFirmaDigital = async (
    dataDocumentos: DocumentoType[] | null,
    idAbrirModal: string,
    menAprobacion: string,
    varAprobacion: string
  ) => {
    imprimir('\n📄🖊️​​​ Retorno de firma digital.')
    const documentoSeleccionado =
      dataDocumentos?.find((documento) => documento.id === idAbrirModal) || null
    if (documentoSeleccionado) {
      imprimir(`​✅​  ${menAprobacion}`)
      abrirModalAprobacion(documentoSeleccionado)
      alertaFirma(menAprobacion, varAprobacion)
    } else {
      //SI NO EXISTE EN LA PRIMERA PAGINA BUSCAMOS EN ID CON FILTRO de ID
      const documentoNoEncontrado = await obtenerDocumentoPorId(idAbrirModal)
      if (documentoNoEncontrado && documentoNoEncontrado.id === idAbrirModal) {
        abrirModalAprobacion(documentoNoEncontrado)
        alertaFirma(menAprobacion, varAprobacion)
      } else {
        alertaFirma(menAprobacion, varAprobacion, true)
        imprimir(menAprobacion)
      }
    }
  }

  useEffect(() => {
    const queryParams = inicializarQueryParams(searchParams)
    const obtenerDocumentosInicial = async () => {
      const dataDocumentos = await obtenerDocumentos({
        limite: Number(queryParams.limite),
        pagina: Number(queryParams.pagina),
        tabBandeja: Number(queryParams.tabBandeja),
        orden,
        filtros: queryParams.filtros,
      })

      //despues de firmar un documento...
      if (
        queryParams.abrirModal &&
        queryParams.menAprobacion &&
        queryParams.varAprobacion
      ) {
        retornoDeFirmaDigital(
          dataDocumentos,
          queryParams.abrirModal,
          queryParams.menAprobacion,
          queryParams.varAprobacion
        )
      }
    }
    obtenerDocumentosInicial()

    setOrdenCriterios([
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
    ])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargoSeleccionado])

  const refHandler: () => TablaRepositorioDocumentosRef = () => ({
    handleAccionBuscar: () => handleAccionBuscarCallback(),
  })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, refHandler, [handleAccionBuscarCallback])

  // #region VISTA PRINCIPAL
  return (
    <>
      <Accordion expanded={mostrarFiltro}>
        {!ocultarBarraTitulo && (
          <Box display={'flex'} alignItems={'center'} width={'100%'}>
            <Box width={'100%'}>{renderTituloTabla()}</Box>
          </Box>
        )}
        <AccordionDetails sx={{ m: 0, p: 0 }}>
          {renderFiltros()}
        </AccordionDetails>
      </Accordion>

      {renderModoTabla()}

      {!loading && documentosData.length === 0 && !mostrarFiltro && (
        <Box>
          <RecursoNoDisponible
            mensaje={`Sin registros`}
            rutaImagen="/img/intercambio.png"
          />
        </Box>
      )}

      <ConfirmDialog ref={eliminarRef} />

      <CustomDialog
        isOpen={modalAprobacion}
        handleClose={cerrarModalAprobacion}
        title={'Revisar documento'}
        maxWidth={'lg'}
        fullScreen={xs || sm}
        altoMaximo={!(xs || sm)}
      >
        <ModalAprobacionDocumento
          idDocumentoPrincipal={documentoAprobacion?.id || ''}
          accionCorrecta={async () => {}}
          accionCancelar={cerrarModalAprobacion}
        />
      </CustomDialog>

      <CustomDialog
        isOpen={abrirModalFlujo}
        handleClose={cerrarModalFlujoDocumento}
        icon={xs ? undefined : 'assignment'}
        title={documentoSeleccionado.cite || 'Cite'}
        subtitle={'Seguimiento de documento'}
        maxWidth={'md'}
        altoMaximo={!xs}
        fullScreen={xs}
      >
        {documentoSeleccionado.idDocumento && (
          <ModalFlujoDocumento
            idDocumento={documentoSeleccionado.idDocumento}
          />
        )}
      </CustomDialog>
    </>
  )
}

export const TablaAprobacionesDocumentos = forwardRef(
  TablaAprobacionesDocumentosComponent
)
