'use client'
import { Constantes } from '@/config/Constantes'
import { useSession } from '@/hooks'
import {
  AdjuntoInfo,
  DerivarAType,
  DocumentoInfo,
  HojaRutaInfo,
  PestaniaInfo,
  ArchivoInfo,
} from '@/types/hojaRutaTypes'
import { sesionPeticionDatosPDF } from '@/utils/consultas'
import { useMediaQuery, useTheme } from '@mui/material'
import dayjs from 'dayjs'
import {
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useState,
} from 'react'
import { useAuth } from './AuthProvider'

type AccionOpt = {
  abrirPrimerDocumento?: boolean
}
export enum TiposOpcionesShow {
  expandidoDatosGenerales = 'expandidoDatosGenerales',
  expandidoEtiquetas = 'expandidoEtiquetas',
  expanderDatosRemitente = 'expanderDatosRemitente',
  expandidoReferencias = 'expandidoReferencias',
  expandidoHRagrupadas = 'expandidoHRagrupadas',
}

interface UIContextType {
  hojaRuta: HojaRutaInfo | null
  cargarHojaRuta: (
    idHojaRuta: string,
    opt?: AccionOpt
  ) => Promise<HojaRutaInfo | null>
  modalVistaPrevia: boolean
  abrirModalVistaPrevia: () => void
  cerrarModalVistaPrevia: () => void
  seleccionarDocumento: (documento: DocumentoInfo, idPlantilla?: string) => void
  abrirDocumento: (documento: DocumentoInfo) => void
  cerrarDocumento: (idDocumento: string) => void
  abrirAdjunto: (idAdjunto: string, documento: DocumentoInfo) => void
  cerrarAdjunto: (idAdjunto: string) => void
  seleccionarAdjunto: (idAdjunto: string, documento: DocumentoInfo) => void
  cargandoVistaPrevia: boolean
  obtenerDocumentoSeleccionado: () => DocumentoInfo | null
  obtenerAdjuntoSeleccionado: () => AdjuntoInfo | null
  obtenerDocumentoHTML: (idDocumento: string) => string
  obtenerAdjuntoPDF: (idAdjunto: string) => string
  obtenerDocumentoPDF: (idDocumento: string) => string
  cambiarVistaPDF: () => void
  cambiarVistaHTML: () => void
  vistaPDF: boolean
  vistaHTML: boolean
  pestanias: PestaniaInfo[]
  cargandoHojaRuta: boolean
  procesandoAccion: boolean
  accionDerivarSolicitud: (
    idHojaRuta: string,
    derivarA: DerivarAType
  ) => Promise<boolean>
  accionDerivarHojaRuta: (
    idHojaRuta: string,
    derivarA: DerivarAType
  ) => Promise<boolean>
  accionEliminarDocumento: (idDocumento: string) => Promise<boolean>
  resumenSeleccionado: boolean
  seleccionarResumen: () => void
  abrirPanelDerecho: () => void
  cerrarPanelDerecho: () => void
  cerrarPanelIzquierdo: () => void
  abrirPanelIzquierdo: () => void
  panelDerecho: boolean
  panelIzquierdo: boolean
  actualizarAsunto: (asunto: string) => void
  actualizarEtiquetas: (etiquetas: string[]) => void
  verificarCierreSolicitud: (idDocumento: string) => Promise<{
    sePuedeCerrar: boolean
    mostrarAdvertencia: boolean
    advertencia?: string
  }>
  cerrarSolicitud: (
    idHojaRuta: string,
    justificacion: string
  ) => Promise<boolean>
  verificarCierreHojaRuta: (idDocumento: string) => Promise<{
    sePuedeCerrar: boolean
    mostrarAdvertencia: boolean
    advertencia?: string
  }>
  cerrarHojaRuta: (
    idHojaRuta: string,
    justificacion: string
  ) => Promise<boolean>
  showOptions?: { [key: string]: boolean }
  setShowOptions?: (showOptions: { [key: string]: boolean }) => void
  sincronizarAdjuntosPeticion: (idHojaRuta: string) => Promise<void>
  archivosPendientesDescarga: string[]
}

const UIContext = createContext<UIContextType>({} as UIContextType)
const useHojaRuta = () => useContext(UIContext)

const HojaRutaProvider: FC<PropsWithChildren<any>> = ({ children }) => {
  const [hojaRuta, setHojaRuta] = useState<HojaRutaInfo | null>(null)
  const [cargandoHojaRuta, setCargandoHojaRuta] = useState(false)
  const [modalVistaPrevia, setModalVistaPrevia] = useState(false)
  const [resumenSeleccionado, setResumenSeleccionado] = useState(true)
  const [documentoSeleccionado, setDocumentoSeleccionado] =
    useState<DocumentoInfo | null>(null)
  const { cargoSeleccionado } = useAuth()
  const [adjuntoSeleccionado, setAdjuntoSeleccionado] = useState<AdjuntoInfo>()
  const [archivosPendientesDescarga, setArchivosPendientesDescarga] = useState<
    string[]
  >([])
  const [pestanias, setPestanias] = useState<Array<PestaniaInfo>>([])
  const [vistaPDF, setVistaPDF] = useState(false)
  const [vistaHTML, setVistaHTML] = useState(true)
  const [documentoHTML, setDocumentoHTML] = useState<{
    [key: string]: string // html
  }>({})
  const [documentoPDF, setDocumentoPDF] = useState<{
    [key: string]: string // base64
  }>({})
  const [adjuntoPDF, setAdjuntoPDF] = useState<{
    [key: string]: string
  }>({})
  const [cargandoVistaPrevia, setCargandoVistaPrevia] = useState(false)

  const { sesionPeticionDatos } = useSession()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))

  const [procesandoAccion, setProcesandoAccion] = useState(false)
  const [panelDerecho, setPanelDerecho] = useState(true)
  const [panelIzquierdo, setPanelIzquierdo] = useState(true)

  const [showOptions, setShowOptions] = useState<{ [key: string]: boolean }>()

  const consultaObtenerHojaRuta = async (
    opt: { idHojaRuta: string } & AccionOpt
  ) => {
    setCargandoHojaRuta(true)
    const { esCorrecto: esCorrectoHR, datos: datosHR } =
      await sesionPeticionDatos<HojaRutaInfo>({
        url: `${Constantes.baseUrl}/hojas-ruta/${opt.idHojaRuta}`,
        params: {
          realizarAccionComo: cargoSeleccionado,
        },
        tipo: 'get',
      })
    setCargandoHojaRuta(false)
    if (!esCorrectoHR || !datosHR) return null
    setHojaRuta(datosHR)

    // SETEANDO VALORES POR DEFECTO
    setDocumentoSeleccionado(null)
    setDocumentoHTML({})
    setVistaHTML(true)
    setVistaPDF(false)
    setDocumentoPDF({})
    setAdjuntoSeleccionado(undefined)
    setAdjuntoPDF({})
    setPestanias([])

    if (opt.abrirPrimerDocumento) {
      await abrirPrimerDocumento(datosHR)
    }

    return datosHR
  }

  const abrirPrimerDocumento = async (datosHR: HojaRutaInfo) => {
    if (datosHR.documentoPrincipal) {
      const docZero = datosHR.documentoPrincipal

      setCargandoHojaRuta(true)
      const { esCorrecto: esCorrectoDocZero, datos: datosDocZero } =
        await sesionPeticionDatos<string>({
          url: `${Constantes.baseUrl}/documentos/${docZero.id}/html-temporal`,
          params: {
            realizarAccionComo: cargoSeleccionado,
          },
          tipo: 'get',
        })
      setCargandoHojaRuta(false)
      if (!esCorrectoDocZero || !datosDocZero) return

      setDocumentoSeleccionado(docZero)
      setDocumentoHTML({
        [docZero.id]: datosDocZero,
      })
      setVistaHTML(true)
      setVistaPDF(false)
      setDocumentoPDF({})
      setAdjuntoSeleccionado(undefined)
      setAdjuntoPDF({})

      const nuevasPestanias: PestaniaInfo[] = []
      nuevasPestanias.push({
        name: `doc_${docZero.id}`,
        titulo: docZero.cite,
        fijo: true,
        seleccionado: true,
        metadatos: { doc: docZero },
      })
      setPestanias(nuevasPestanias)
    }
  }

  const consultaObtenerDocumentoHTML = async (idDocumento: string) => {
    if (idDocumento && documentoHTML[idDocumento]) {
      return documentoHTML[idDocumento]
    }

    setCargandoVistaPrevia(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<string>({
      url: `${Constantes.baseUrl}/documentos/${idDocumento}/html-temporal`,
      params: {
        realizarAccionComo: cargoSeleccionado,
      },
      tipo: 'get',
    })
    setCargandoVistaPrevia(false)
    if (!esCorrecto || !datos) return

    setDocumentoHTML({
      ...documentoHTML,
      [idDocumento]: datos,
    })
  }

  const consultaObtenerAdjuntoPDF = async (archivo: ArchivoInfo) => {
    if (adjuntoPDF[archivo.id]) return adjuntoPDF[archivo.id]

    setAdjuntoPDF({
      ...adjuntoPDF,
      [archivo.id]: '',
    })

    // ARMANDO BASE64 DEL PDF
    setCargandoVistaPrevia(true)
    const { esCorrecto, datos } = await sesionPeticionDatosPDF({
      url: archivo.url,
      formatoRespuesta: 'base64',
    })
    setCargandoVistaPrevia(false)
    if (!esCorrecto || !datos?.base64) return
    const nuevoPdfAdjunto = {
      ...adjuntoPDF,
      [archivo.id]: datos.base64,
    }

    setAdjuntoPDF(nuevoPdfAdjunto)
  }

  const consultaObtenerDocumentoPDF = async (documento: DocumentoInfo) => {
    if (documentoPDF[documento.id]) return documentoPDF[documento.id]

    // ARMANDO BASE64 DEL PDF
    if (!documento.archivoGenerado) {
      setDocumentoPDF({ ...documentoPDF, [documento.id]: '' })
      setCargandoVistaPrevia(true)
      const { esCorrecto, datos } = await sesionPeticionDatosPDF({
        url: `${Constantes.baseUrl}/documentos/${documento.id}/pdf-temporal?realizarAccionComo=${cargoSeleccionado}`,
        formatoRespuesta: 'base64',
      })
      setCargandoVistaPrevia(false)
      if (!esCorrecto || !datos?.base64) return
      setDocumentoPDF({ ...documentoPDF, [documento.id]: datos.base64 })
    }

    if (documento.archivoGenerado) {
      setDocumentoPDF({ ...documentoPDF, [documento.id]: '' })
      setCargandoVistaPrevia(true)
      const { esCorrecto, datos } = await sesionPeticionDatosPDF({
        url: documento.archivoGenerado.url,
        formatoRespuesta: 'base64',
      })
      setCargandoVistaPrevia(false)
      if (!esCorrecto || !datos?.base64) return
      setDocumentoPDF({ ...documentoPDF, [documento.id]: datos.base64 })
    }
  }

  //DERIVAR SOLICITUD
  const accionDerivarSolicitud = async (
    idSolicitud: string,
    derivarA: DerivarAType
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/solicitudes/${idSolicitud}/derivar`,
      tipo: 'POST',
      body: {
        ...derivarA,
        derivaciones: derivarA.derivaciones.map((der) => {
          return {
            ...der,
            plazoAtencion: der.plazoAtencion
              ? dayjs(der.plazoAtencion).format('YYYY-MM-DD')
              : null,
          }
        }),
        realizarAccionComo: cargoSeleccionado,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const accionDerivarHojaRuta = async (
    idHojaRuta: string,
    derivarA: DerivarAType
  ) => {
    setProcesandoAccion(true)
    const data = {
      ...derivarA,
      derivaciones: derivarA.derivaciones.map((der) => {
        return {
          ...der,
          plazoAtencion: der.plazoAtencion
            ? dayjs(der.plazoAtencion).format('YYYY-MM-DD')
            : null,
        }
      }),
      realizarAccionComo: cargoSeleccionado,
    }

    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/hojas-ruta/${idHojaRuta}/derivar`,
      tipo: 'POST',
      body: data,
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const accionEliminarDocumento = async (idDocumento: string) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/documentos/${idDocumento}`,
      tipo: 'DELETE',
      mostrarMensajeExito: true,
      body: {
        realizarAccionComo: cargoSeleccionado,
      },
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const cargarHojaRuta = async (idHojaRuta: string, opt?: AccionOpt) => {
    return await consultaObtenerHojaRuta({ idHojaRuta, ...(opt || {}) })
  }

  const abrirModalVistaPrevia = () => {
    setModalVistaPrevia(true)
  }

  const cerrarModalVistaPrevia = () => {
    setModalVistaPrevia(false)
  }

  const seleccionarDocumento = (doc: DocumentoInfo) => {
    const idDocumento = doc.id

    if (vistaHTML && !documentoHTML[doc.id]) {
      consultaObtenerDocumentoHTML(doc.id)
    }
    if (vistaPDF && !documentoPDF[doc.id]) {
      consultaObtenerDocumentoPDF(doc)
    }

    setResumenSeleccionado(false)
    setAdjuntoSeleccionado(undefined)
    setDocumentoSeleccionado(doc)

    if (pestanias.some((item) => item.metadatos.doc?.id === idDocumento)) {
      const nuevasPestanias = pestanias.map((item) => ({
        ...item,
        seleccionado: item.metadatos.doc?.id === idDocumento,
      }))
      setPestanias(nuevasPestanias)
    } else {
      let pestaniaAgregada = false
      const nuevasPestanias: PestaniaInfo[] = [
        ...pestanias.map((item) => {
          if (item.fijo) {
            return { ...item, seleccionado: false }
          } else {
            pestaniaAgregada = true
            return {
              name: `doc_${doc.id}`,
              titulo: doc.cite,
              fijo: false,
              seleccionado: true,
              metadatos: { doc },
            }
          }
        }),
      ]
      if (!pestaniaAgregada) {
        nuevasPestanias.push({
          name: `doc_${doc.id}`,
          titulo: doc.cite,
          fijo: false,
          seleccionado: true,
          metadatos: { doc },
        })
      }
      setPestanias(nuevasPestanias)
    }

    if (panelIzquierdo && (xs || sm)) {
      abrirModalVistaPrevia()
    }
  }

  const seleccionarAdjunto = (idAdjunto: string, doc: DocumentoInfo) => {
    const adj = doc.adjuntos.find((adj) => adj.id === idAdjunto)
    if (!adj) return

    const idDocumento = doc.id

    consultaObtenerAdjuntoPDF(adj)

    setResumenSeleccionado(false)
    setDocumentoSeleccionado(null)
    setAdjuntoSeleccionado({ ...adj, idDocumento })

    if (pestanias.some((item) => item.metadatos.adj?.id === idAdjunto)) {
      const nuevasPestanias = pestanias.map((item) => ({
        ...item,
        seleccionado: item.metadatos.adj?.id === idAdjunto,
      }))
      setPestanias(nuevasPestanias)
    } else {
      let pestaniaAgregada = false
      const nuevasPestanias: PestaniaInfo[] = [
        ...pestanias.map((item) => {
          if (item.fijo) {
            return { ...item, seleccionado: false }
          } else {
            pestaniaAgregada = true
            return {
              name: `adj_${adj.id}`,
              titulo: adj.nombre,
              metadatos: { adj: { ...adj, idDocumento } },
              fijo: false,
              seleccionado: true,
            }
          }
        }),
      ]
      if (!pestaniaAgregada) {
        nuevasPestanias.push({
          name: `adj_${adj.id}`,
          titulo: adj.nombre,
          metadatos: { adj: { ...adj, idDocumento } },
          fijo: false,
          seleccionado: true,
        })
      }
      setPestanias(nuevasPestanias)
    }

    if (panelIzquierdo && (xs || sm)) {
      abrirModalVistaPrevia()
    }
  }

  const seleccionarResumen = () => {
    setResumenSeleccionado(true)
    setDocumentoSeleccionado(null)
    setAdjuntoSeleccionado(undefined)
  }

  const abrirDocumento = (doc: DocumentoInfo) => {
    if (vistaHTML && !documentoHTML[doc.id]) {
      consultaObtenerDocumentoHTML(doc.id)
    }
    if (vistaPDF && !documentoPDF[doc.id]) {
      consultaObtenerDocumentoPDF(doc)
    }

    const idDocumento = doc.id

    setResumenSeleccionado(false)
    setAdjuntoSeleccionado(undefined)
    setDocumentoSeleccionado(doc)

    let pestaniaAgregada = false
    const nuevasPestanias: PestaniaInfo[] = [
      ...pestanias.map((item) => {
        if (item.metadatos.doc?.id === idDocumento) {
          pestaniaAgregada = true
          return { ...item, seleccionado: true, fijo: true }
        } else {
          return { ...item, seleccionado: false }
        }
      }),
    ]
    if (!pestaniaAgregada) {
      nuevasPestanias.push({
        name: `doc_${doc.id}`,
        titulo: doc.cite,
        fijo: true,
        seleccionado: true,
        metadatos: { doc },
      })
    }
    setPestanias(nuevasPestanias)
  }

  const cerrarDocumento = (idDocumento: string) => {
    const nuevasPestanias = pestanias.filter(
      (item) => item.metadatos.doc?.id !== idDocumento
    )
    setPestanias([...nuevasPestanias])

    if (documentoSeleccionado?.id === idDocumento) {
      setDocumentoSeleccionado(null)
      seleccionarResumen()
    }
  }

  const abrirAdjunto = (idArchivo: string, doc: DocumentoInfo) => {
    const idDocumento = doc.id
    const adj = doc.adjuntos.find((adj) => adj.id === idArchivo)
    if (!adj) return

    let pestaniaAgregada = false
    const nuevasPestanias: PestaniaInfo[] = [
      ...pestanias.map((item) => {
        if (item.metadatos.adj?.id === idArchivo) {
          pestaniaAgregada = true
          return { ...item, seleccionado: true, fijo: true }
        } else {
          return { ...item, seleccionado: false }
        }
      }),
    ]
    if (!pestaniaAgregada) {
      nuevasPestanias.push({
        name: `adj_${adj.id}`,
        titulo: adj.nombre,
        metadatos: {
          doc,
          adj: { ...adj, idDocumento },
        },
        fijo: true,
        seleccionado: true,
      })
    }
    setPestanias(nuevasPestanias)
  }

  const cerrarAdjunto = (idArchivo: string) => {
    const nuevasPestanias = pestanias.filter(
      (item) => item.metadatos.adj?.id !== idArchivo
    )
    setPestanias(nuevasPestanias)

    if (adjuntoSeleccionado?.id === idArchivo) {
      setAdjuntoSeleccionado(undefined)
      seleccionarResumen()
    }
  }

  const cambiarVistaPDF = () => {
    if (documentoSeleccionado && !documentoPDF[documentoSeleccionado.id]) {
      consultaObtenerDocumentoPDF(documentoSeleccionado)
    }

    setVistaPDF(true)
    setVistaHTML(false)
  }

  const cambiarVistaHTML = () => {
    if (documentoSeleccionado && !documentoHTML[documentoSeleccionado.id]) {
      consultaObtenerDocumentoHTML(documentoSeleccionado.id)
    }

    setVistaPDF(false)
    setVistaHTML(true)
  }

  const obtenerDocumentoSeleccionado = () => {
    return documentoSeleccionado
  }

  const obtenerAdjuntoSeleccionado = () => {
    if (!adjuntoSeleccionado) return null
    return adjuntoSeleccionado
  }

  const obtenerDocumentoHTML = (idDocumento: string) => {
    const html = documentoHTML[idDocumento]
    if (!html) return ''
    return html
  }

  const obtenerAdjuntoPDF = (idAdjunto: string) => {
    return adjuntoPDF[idAdjunto]
  }

  const obtenerDocumentoPDF = (idDocumento: string) => {
    return documentoPDF[idDocumento]
  }

  const abrirPanelDerecho = () => {
    setPanelDerecho(true)
    if (panelIzquierdo && (xs || sm)) {
      abrirModalVistaPrevia()
    }
  }

  const cerrarPanelDerecho = () => {
    setPanelDerecho(false)
    cerrarModalVistaPrevia()
  }

  const cerrarPanelIzquierdo = () => {
    setPanelIzquierdo(false)
  }

  const abrirPanelIzquierdo = () => {
    setPanelIzquierdo(true)
  }

  const actualizarAsunto = (asunto: string) => {
    if (!hojaRuta) return
    setHojaRuta({ ...hojaRuta, asunto })
  }

  const actualizarEtiquetas = (etiquetas: string[]) => {
    if (!hojaRuta) return
    const etiquetasSinDuplicados = new Set<string>()
    etiquetas.map((etiqueta) => etiquetasSinDuplicados.add(etiqueta))
    setHojaRuta({
      ...hojaRuta,
      etiquetas: Array.from(etiquetasSinDuplicados),
    })
  }

  const verificarCierreSolicitud = async (idHojaRuta: string) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      advertencia: string
      mostrarAdvertencia: boolean
    }>({
      tipo: 'get',
      url: `${Constantes.baseUrl}/solicitudes/${idHojaRuta}/verificar-cierre`,
      mostrarMensajeExito: false,
    })
    if (!esCorrecto || !datos) {
      return {
        sePuedeCerrar: false,
        mostrarAdvertencia: false,
      }
    }
    return {
      sePuedeCerrar: esCorrecto,
      mostrarAdvertencia: datos.mostrarAdvertencia,
      advertencia:
        datos.advertencia ||
        '¿Estás seguro de cerrar la solicitud? Por favor registra una justificación.',
    }
  }

  const cerrarSolicitud = async (idHojaRuta: string, justificacion: string) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/solicitudes/${idHojaRuta}/cerrar`,
      mostrarMensajeExito: true,
      body: {
        justificacion,
      },
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const verificarCierreHojaRuta = async (idHojaRuta: string) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      advertencia: string
      mostrarAdvertencia: boolean
    }>({
      tipo: 'get',
      url: `${Constantes.baseUrl}/hojas-ruta/${idHojaRuta}/verificar-cierre`,
      mostrarMensajeExito: false,
    })
    if (!esCorrecto || !datos) {
      return {
        sePuedeCerrar: false,
        mostrarAdvertencia: false,
      }
    }
    return {
      sePuedeCerrar: esCorrecto,
      mostrarAdvertencia: datos.mostrarAdvertencia,
      advertencia:
        datos.advertencia ||
        '¿Estás seguro de cerrar la hoja de ruta? Por favor registra una justificación.',
    }
  }

  const cerrarHojaRuta = async (idHojaRuta: string, justificacion: string) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/hojas-ruta/${idHojaRuta}/cerrar`,
      mostrarMensajeExito: true,
      body: {
        justificacion,
      },
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const sincronizarAdjuntosPeticion = async (idHojaRuta: string) => {
    const { datos, esCorrecto } = await sesionPeticionDatos<{
      descargasPendientes: string[]
    }>({
      url: `${Constantes.baseUrl}/hojas-ruta/${idHojaRuta}/adjuntos`,
      tipo: 'patch',
      body: {
        realizarAccionComo: cargoSeleccionado,
      },
      mostrarMensajeError: true,
      mostrarMensajeExito: false,
    })
    if (!esCorrecto && datos) {
      setArchivosPendientesDescarga(datos.descargasPendientes)
    } else {
      setArchivosPendientesDescarga([])
    }
  }

  return (
    <UIContext.Provider
      value={{
        hojaRuta,
        cargarHojaRuta,
        modalVistaPrevia,
        abrirModalVistaPrevia,
        cerrarModalVistaPrevia,
        seleccionarDocumento,
        abrirDocumento,
        cerrarDocumento,
        seleccionarAdjunto,
        obtenerAdjuntoSeleccionado,
        cargandoVistaPrevia,
        obtenerDocumentoSeleccionado,
        obtenerDocumentoHTML,
        obtenerAdjuntoPDF,
        obtenerDocumentoPDF,
        cambiarVistaPDF,
        cambiarVistaHTML,
        vistaPDF,
        vistaHTML,
        abrirAdjunto,
        cerrarAdjunto,
        pestanias,
        cargandoHojaRuta,
        procesandoAccion,
        accionDerivarSolicitud,
        accionDerivarHojaRuta,
        accionEliminarDocumento,
        resumenSeleccionado,
        seleccionarResumen,
        abrirPanelDerecho,
        cerrarPanelDerecho,
        panelDerecho,
        panelIzquierdo,
        cerrarPanelIzquierdo,
        abrirPanelIzquierdo,
        actualizarAsunto,
        actualizarEtiquetas,
        verificarCierreSolicitud,
        cerrarSolicitud,
        verificarCierreHojaRuta,
        cerrarHojaRuta,
        showOptions,
        setShowOptions,
        sincronizarAdjuntosPeticion,
        archivosPendientesDescarga,
      }}
    >
      {children}
    </UIContext.Provider>
  )
}

export { useHojaRuta, HojaRutaProvider }
