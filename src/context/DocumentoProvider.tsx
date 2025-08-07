'use client'
import {
  ItemName,
  useComponentList,
} from '@/app/admin/(configuracion)/tipos-documento/componentes'
import { Constantes } from '@/config/Constantes'
import { useAlerts, useSession } from '@/hooks'
import {
  DocumentoConValores,
  DocumentoForm,
  DocumentoInfo,
} from '@/types/hojaRutaTypes'
import {
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useState,
} from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { useAuth } from './AuthProvider'
import { ParticipanteSeleccionadoItem } from '@/app/inicio/types/loginTypes'
import { sesionPeticionDatosPDF } from '@/utils/consultas'
import { ParamModoVistaPresentacion } from './BaseQueryParamsProvider'
import { TutorialCrearEditarDocumento } from '@/app/admin/(correspondencia)/(compartidos)/visor-hoja-ruta/paneles/ui/TutorialCrearEditarDocumento'
import { imprimir } from '@/utils/imprimir'
import { useCompartir } from './CompartirProvider'
import { ParamTipoCompartir } from '@/types/compartirTypes'
import { delay } from '@/utils'
import { DocumentoExternoConValores } from '@/app/admin/(correspondencia)/(funcionario)/documentos-externos/[id]/types/documentosExternosTypes'
import { SolicitudesExternasSalidaEstado } from '@/app/admin/(correspondencia)/(funcionario)/documentos/types/documentosTypes'
import { SeguimientoDocumentoResponse } from '@/types/seguimientoDocumentoTypes'

type AccionOpt = {
  mostrarMensajeExito?: boolean
}

interface UIContextType {
  cargarDocumentoParaLLenarDatos: (
    idDocumento: string,
    docGuardado: DocumentoConValores | null
  ) => void
  cargarDocumentoParaVer: (idDocumento: string) => void
  cargarDocumentoPDF: (idDocumento: string) => void
  cargarNuevoDocumentoParaLLenarDatos: (
    idPlantilla: string,
    idHojaRutaAsociar?: string,
    asuntoNuevaHojaRuta?: string,
    idDocumentoDuplicar?: string
  ) => void
  cargarDocumentoExterno: (idDocumento: string, citeExterno?: string) => void
  obtenerDocumentoFORM: () => DocumentoConValores | null
  obtenerDocumentoHTML: () => string
  obtenerDocumentoPDF: () => string
  activarVistaPDF: (doc: DocumentoConValores) => void
  activarVistaHTML: (doc: DocumentoConValores) => void
  vistaFORM: boolean
  vistaPDF: boolean
  vistaHTML: boolean
  cargandoDocumento: boolean
  procesandoAccion: boolean
  accionCrearDocumento: (
    datos: DocumentoForm,
    idPlantilla: string,
    opt?: AccionOpt
  ) => Promise<{ id: string } | null>
  accionModificarDocumento: (
    idDocumento: string,
    datos: DocumentoForm,
    vista: 'FORM' | 'HTML' | 'PDF',
    forzarActualizacion: boolean,
    opt?: AccionOpt
  ) => Promise<boolean>
  verificarDuplicarDocumento: (idDocumento: string) => Promise<boolean>
  accionEnviarDocumentoParaRevision: (idDocumento: string) => Promise<boolean>
  accionGuardarEnviarDocumentoParaRevision: (opt: {
    idDocumento: string
    idPlantilla?: string
    idHojaRuta?: string
    asuntoHojaRuta?: string
    datos: DocumentoForm
  }) => Promise<boolean>
  accionDarVistoBueno: (idDocumento: string) => Promise<boolean>
  accionObservarDocumento: (
    idDocumento: string,
    obs: string
  ) => Promise<boolean>
  accionEnviarDocumentoExterno: (
    idDocumento: string,
    idHojaRuta: string
  ) => Promise<boolean>
  accionAsociarOtraHojaRuta: (
    idHojaRuta: string,
    idDocumento: string
  ) => Promise<boolean>
  accionAsociarNuevaHojaRuta: (
    asunto: string,
    idDocumento: string
  ) => Promise<boolean>
  obtenerParametrosDocumento: (etiquetaPosicion: string) => unknown
  participanteSeleccionado?: ParticipanteSeleccionadoItem | null
  tieneFlujoInvisible: boolean
  consultaObtenerDocumentosPorHojaRuta: (
    idHojaRuta: string,
    opt: {
      pagina: number
      limite: number
      filtros: { [key: string]: string }
      orden: string | null
      modo: ParamModoVistaPresentacion
    }
  ) => Promise<void>
  documentos: DocumentoInfo[]
  total: number
  cargandoListaDocumentos: boolean
  abrirTutorialAyuda: () => void
  actualizarPermisos: () => Promise<void>
  consultaAdjuntoExterno: (idAdjuntoExterno: string) => void
  documentoExterno: DocumentoExternoConValores | null
  pdfSeleccionado?: string
  parametrosDoc: { [name: string]: unknown }
  documentoGuardado: any
  consultaCargarSeguimiento: (idDocumento: string) => void
  datosSeguimiento: SeguimientoDocumentoResponse | null
  cargandoSeguimiento: boolean
  mostrarSeguimiento: boolean
  mostrarOcultarSeguimiento: () => void
}

const UIContext = createContext<UIContextType>({} as UIContextType)
const useDocumento = () => useContext(UIContext)

const DocumentoProvider: FC<PropsWithChildren<any>> = ({ children }) => {
  const { accionActualizarPermisosCompartir } = useCompartir()
  const { sesionPeticionDatos } = useSession()
  const { rolUsuario, usuario, participanteSeleccionado, cargoSeleccionado } =
    useAuth()
  const [tieneFlujoInvisible, setTieneFlujoInvisible] = useState(false)
  const [cargandoDocumento, setCargandoDocumento] = useState(false)
  const [procesandoAccion, setProcesandoAccion] = useState(false)
  const [parametrosDoc, setParametrosDoc] = useState<{
    [name: string]: unknown
  }>({})

  const [documentoGuardado, setDocumentoGuardado] =
    useState<DocumentoConValores | null>(null)
  const useFormReturn = useForm<DocumentoForm>({
    defaultValues: { doc: '' },
    mode: 'onChange',
  }) // form
  const [documentoHTML, setDocumentoHTML] = useState<string>('') // html
  const [documentoPDF, setDocumentoPDF] = useState<string>('') // base64
  const [idHojaRutaAsociar, setIdHojaRutaAsociar] = useState<string>()
  const [asuntoNuevaHojaRuta, setAsuntoNuevaHojaRuta] = useState<string>()

  const [vistaFORM, setVistaFORM] = useState(false)
  const [vistaHTML, setVistaHTML] = useState(false)
  const [vistaPDF, setVistaPDF] = useState(false)

  const [total, setTotal] = useState<number>(0)
  const [documentos, setDocumentos] = useState<DocumentoInfo[]>([])
  const [cargandoListaDocumentos, setCargandoListaDocumentos] = useState(false)

  const [mostrarTutorial, setMostrarTutorial] = useState<boolean>(false)
  const [documentoExterno, setDocumentoExterno] =
    useState<DocumentoExternoConValores | null>(null)
  const [pdfSeleccionado, setPdfSeleccionado] = useState<string | undefined>()
  const [base64AdjuntosExternos, setBase64AdjuntosExternos] = useState<{
    [key: string]: string
  }>({})

  const { Alerta } = useAlerts()

  const [mostrarSeguimiento, setMostrarSeguimiento] = useState(false)
  const [cargandoSeguimiento, setCargandoSeguimiento] = useState(false)
  const [datosSeguimiento, setDatoSeguimiento] =
    useState<SeguimientoDocumentoResponse | null>(null)

  const cargarTieneFlujoInvisible = (documento: DocumentoConValores) => {
    let tieneFlujoInvisible = false
    const todosComponentes = documento.plantilla?.componentes || {}
    for (const name of Object.keys(todosComponentes)) {
      const etiqueta = todosComponentes[name].etiqueta
      if (etiqueta === ItemName.flujoAprobacionInvisible) {
        tieneFlujoInvisible = true
      }
    }
    setTieneFlujoInvisible(tieneFlujoInvisible)
  }

  const cargarParametros = async (
    documento: DocumentoConValores,
    soloLectura: boolean
  ) => {
    // PARA EVITAR CONSULTAS REPETITIVAS
    if (Object.keys(parametrosDoc).length > 0 && !parametrosDoc.soloLectura) {
      return
    }

    const todosComponentes = documento.plantilla?.componentes || {}
    const newParams: { [name: string]: unknown } = {}
    for (const etiqueta of Object.keys(useComponentList)) {
      for (const name of Object.keys(todosComponentes)) {
        if (todosComponentes[name].etiqueta === etiqueta) {
          const valorComp = documento.valores
            ? documento.valores[name]
            : undefined
          const useComponentReturn = useComponentList[etiqueta]()
          if (useComponentReturn.consultaObtenerParametros) {
            newParams[name] =
              await useComponentReturn.consultaObtenerParametros(valorComp, {
                soloLectura,
                rolUsuario,
                usuario,
                participanteSeleccionado: participanteSeleccionado,
                cargoSeleccionado: cargoSeleccionado,
                idHojaRuta: documento.hojaRuta.id,
              })
          }
        }
      }
    }
    newParams.soloLectura = soloLectura // FLAG para indicar si se cargaron los parametros
    setParametrosDoc(newParams)
  }

  const consultaObtenerDocumentosPorHojaRuta = async (
    idHojaRuta: string,
    opt: {
      pagina: number
      limite: number
      filtros: { [key: string]: string }
      orden: string | null
      modo: ParamModoVistaPresentacion
    }
  ) => {
    setCargandoListaDocumentos(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      total: number
      filas: DocumentoInfo[]
    }>({
      url: `${Constantes.baseUrl}/documentos/hoja-ruta/${idHojaRuta}`,
      params: {
        pagina: opt.pagina,
        limite: opt.limite,
        ...opt.filtros,
        orden: opt.orden,
        realizarAccionComo: cargoSeleccionado,
      },
    })
    setCargandoListaDocumentos(false)
    if (!esCorrecto || !datos) return
    setDocumentos(datos.filas)
    setTotal(datos.total)
  }

  /**
   * Cargar los datos de un documento para editar, revisar y visualizar documentos
   *
   * CASO 1: { idDocumento, vista } -> PARA VISUALIZARLO (vista=HTML|PDF) o EDITARLO (vista=FORM)
   * CASO 2: { idDocumento, vista, soloLectura } -> PARA evitar consultas innecesarias (NO CARGA PARÁMETROS)
   *
   * CASO 3: { idPlantilla } -> PARA UN NUEVO REGISTRO
   * CASO 4: { idPlantilla, idHojaRutaAsociar } -> PARA UN NUEVO REGISTRO ASOCIADO A UNA HOJA DE RUTA EXISTENTE
   * CASO 5: { idPlantilla, asuntoNuevaHojaRuta } -> PARA UN NUEVO REGISTRO CON NUEVA HOJA DE RUTA
   *
   * CASO 6: { idDocumentoDuplicar } -> PARA UN NUEVO REGISTRO
   * CASO 7: { idDocumentoDuplicar, idHojaRutaAsociar } -> PARA UN NUEVO REGISTRO ASOCIADO A UNA HOJA DE RUTA EXISTENTE
   * CASO 8: { idDocumentoDuplicar, asuntoNuevaHojaRuta } -> PARA UN NUEVO REGISTRO CON NUEVA HOJA DE RUTA
   *
   * @param opt
   * @returns
   */
  const consultaObtenerDocumento = async (opt: {
    idDocumento?: string
    idPlantilla?: string
    vista: 'FORM' | 'HTML' | 'PDF'
    soloLectura: boolean
    idHojaRutaAsociar?: string
    asuntoNuevaHojaRuta?: string
    idDocumentoDuplicar?: string
    docGuardado: DocumentoConValores | null
  }) => {
    let doc: DocumentoConValores | null = opt.docGuardado || null
    // DOCUMENTO EXISTENTE
    if (opt.idDocumento) {
      doc = await consultaObtenerDocumentoFORM({
        idDocumento: opt.idDocumento,
        soloLectura: opt.soloLectura,
        docGuardado: opt.docGuardado,
      })
    }

    // NUEVO DOCUMENTO
    if (opt.idPlantilla) {
      doc = await consultaObtenerParaNuevoDocumentoFORM({
        idPlantilla: opt.idPlantilla,
        idHojaRutaAsociar: opt.idHojaRutaAsociar,
        idDocumentoDuplicar: opt.idDocumentoDuplicar,
        asuntoNuevaHojaRuta: opt.asuntoNuevaHojaRuta,
        soloLectura: opt.soloLectura,
        docGuardado: opt.docGuardado,
      })
    }

    if (!doc) return

    if (opt.vista === 'FORM') activarVistaFORM()
    if (opt.vista === 'HTML') activarVistaHTML(doc)
    if (opt.vista === 'PDF') activarVistaPDF(doc)
  }

  const consultaDocumentoExterno = async (
    idDocumento: string,
    citeExterno?: string
  ) => {
    if (base64AdjuntosExternos[idDocumento]) {
      setPdfSeleccionado(idDocumento)
      return setBase64AdjuntosExternos({
        ...base64AdjuntosExternos,
        [idDocumento]: base64AdjuntosExternos[idDocumento],
      })
    }
    setCargandoDocumento(true)
    const { esCorrecto, datos } =
      await sesionPeticionDatos<DocumentoExternoConValores>({
        url: `${Constantes.baseUrl}/documentos-externos/documento/${idDocumento}`,
        tipo: 'get',
        params: {
          citeExterno,
          realizarAccionComo: cargoSeleccionado,
        },
      })
    setCargandoDocumento(false)
    if (!esCorrecto || !datos) return null
    setDocumentoExterno(datos)

    setDocumentoPDF(datos.datosDocumento.docInfo.base64)
    setPdfSeleccionado(idDocumento)
    setBase64AdjuntosExternos({
      ...base64AdjuntosExternos,
      [idDocumento]: datos.datosDocumento.docInfo.base64,
    })

    setVistaFORM(false)
    setVistaHTML(false)
    setVistaPDF(true)
  }

  const consultaAdjuntoExterno = async (idAdjunto: string) => {
    if (base64AdjuntosExternos[idAdjunto]) {
      setPdfSeleccionado(idAdjunto)
      return setDocumentoPDF(base64AdjuntosExternos[idAdjunto])
    }
    setCargandoDocumento(true)
    setDocumentoPDF('')
    const { esCorrecto, datos } = await sesionPeticionDatos<{ base64: string }>(
      {
        url: `${Constantes.baseUrl}/documentos-externos/adjunto/${idAdjunto}`,
        tipo: 'get',
        params: {
          realizarAccionComo: cargoSeleccionado,
        },
      }
    )
    setCargandoDocumento(false)
    if (!esCorrecto || !datos) return null

    setDocumentoPDF(datos.base64)
    setPdfSeleccionado(idAdjunto)
    setBase64AdjuntosExternos({
      ...base64AdjuntosExternos,
      [idAdjunto]: datos.base64,
    })

    setVistaFORM(false)
    setVistaHTML(false)
    setVistaPDF(true)
  }

  const armarConfiguracionDoc = () => {
    let configuracion: any = null
    const doc = useFormReturn.getValues().doc
    if (doc && typeof doc === 'object' && doc.configuracion) {
      configuracion = doc.configuracion
    }

    if (configuracion) return configuracion
    return undefined
  }

  const accionCrearDocumento = async (
    datosForm: DocumentoForm,
    idPlantilla: string,
    opt?: AccionOpt
  ) => {
    const mostrarMensajeExito =
      typeof opt?.mostrarMensajeExito !== 'undefined'
        ? opt.mostrarMensajeExito
        : true

    const valores = datosForm.doc ? datosForm.doc.valores : null
    if (!valores) return null
    const configuracion = armarConfiguracionDoc()
    setProcesandoAccion(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      documento: string
      hojaRuta: string
    }>({
      url: idHojaRutaAsociar
        ? `${Constantes.baseUrl}/hojas-ruta/solicitar-asociacion-nuevo-documento`
        : `${Constantes.baseUrl}/hojas-ruta/con-documento`,
      tipo: 'POST',
      body: {
        idPlantilla,
        idHojaRuta: idHojaRutaAsociar,
        asunto: asuntoNuevaHojaRuta,
        valores,
        configuracion,
        realizarAccionComo: cargoSeleccionado,
      },
      mostrarMensajeExito,
    })

    // ELIMINAR ASUNTO DE HR DE LOCAL STORAGE
    if (!idHojaRutaAsociar) {
      localStorage.removeItem('asuntoHR')
    }

    setProcesandoAccion(false)
    if (!esCorrecto || !datos) return null
    return { id: datos.documento }
  }

  const accionModificarDocumento = async (
    idDocumento: string,
    datosForm: DocumentoForm,
    vista: 'FORM' | 'HTML' | 'PDF',
    forzarActualizacion: boolean,
    opt?: AccionOpt
  ) => {
    const tieneCambios =
      JSON.stringify(documentoGuardado) !== JSON.stringify(datosForm.doc)

    if (!tieneCambios && !forzarActualizacion) {
      if (vista === 'FORM') {
        activarVistaFORM()
      }
      if (vista === 'HTML') {
        datosForm.doc && activarVistaHTML(datosForm.doc)
      }
      if (vista === 'PDF') {
        datosForm.doc && activarVistaPDF(datosForm.doc)
      }
      return true
    }

    const mostrarMensajeExito =
      typeof opt?.mostrarMensajeExito !== 'undefined'
        ? opt.mostrarMensajeExito
        : true

    const valores = datosForm.doc ? datosForm.doc.valores : null
    if (!valores) return false

    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/documentos/${idDocumento}`,
      tipo: 'PUT',
      body: {
        idDocumento,
        valores,
        realizarAccionComo: cargoSeleccionado,
      },
      mostrarMensajeExito,
    })
    setProcesandoAccion(false)

    if (esCorrecto) {
      await consultaObtenerDocumento({
        idDocumento,
        vista,
        soloLectura: vista !== 'FORM',
        docGuardado: null,
      })
    }
    return esCorrecto
  }

  const accionGuardarEnviarDocumentoParaRevision = async (opt: {
    idDocumento: string
    idPlantilla?: string
    datos: DocumentoForm
  }) => {
    const valores = opt.datos.doc ? opt.datos.doc.valores : null
    if (!valores) return false

    const configuracion = armarConfiguracionDoc()
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/documentos/${opt.idDocumento}/guardar-enviar`,
      tipo: 'POST',
      body: {
        idPlantilla: opt.idPlantilla,
        valores,
        configuracion,
        realizarAccionComo: cargoSeleccionado,
        idHojaRuta: idHojaRutaAsociar,
        asuntoHojaRuta: asuntoNuevaHojaRuta,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (esCorrecto) {
      setDocumentoPDF('')
      setDocumentoHTML('')
    }
    return esCorrecto
  }

  const verificarDuplicarDocumento = async (idDocumento: string) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/documentos/verificar-duplicar-documento/${idDocumento}`,
      tipo: 'GET',
      mostrarMensajeExito: false,
      mostrarMensajeError: true,
      params: {
        realizarAccionComo: cargoSeleccionado,
      },
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const accionEnviarDocumentoParaRevision = async (idDocumento: string) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/documentos/${idDocumento}/enviar`,
      tipo: 'POST',
      mostrarMensajeExito: true,
      body: {
        realizarAccionComo: cargoSeleccionado,
      },
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const accionDarVistoBueno = async (idDocumento: string) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/documentos/${idDocumento}/aprobar`,
      tipo: 'POST',
      mostrarMensajeExito: true,
      body: {
        realizarAccionComo: cargoSeleccionado,
      },
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const accionObservarDocumento = async (idDocumento: string, obs: string) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/documentos/${idDocumento}/observar`,
      tipo: 'POST',
      body: {
        observacion: obs,
        realizarAccionComo: cargoSeleccionado,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const accionEnviarDocumentoExterno = async (
    idDocumento: string,
    idHojaRuta: string
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      estado: SolicitudesExternasSalidaEstado
    }>({
      url: `${Constantes.baseUrl}/documentos/externo/${idDocumento}/enviar`,
      tipo: 'POST',
      mostrarMensajeExito: true,
      body: {
        realizarAccionComo: cargoSeleccionado,
        idHojaRuta,
      },
    })
    setProcesandoAccion(false)

    if (
      datos &&
      (datos.estado === SolicitudesExternasSalidaEstado.ACEPTADO ||
        datos.estado === SolicitudesExternasSalidaEstado.ENVIADO)
    ) {
      // SI SE OBTIENE EL ERROR SE RECARGA LA VISTA PARA QUE YA NO
      // APAREZCA LA ACCIÓN ENVIAR O REENVIAR
      await consultaObtenerDocumento({
        idDocumento,
        vista: 'HTML',
        soloLectura: true,
        docGuardado: null,
      })
    }

    return esCorrecto
  }

  const accionAsociarOtraHojaRuta = async (
    idHojaRuta: string,
    idDocumento: string
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/documentos/asociar-otra-hoja-ruta/${idDocumento}`,
      tipo: 'POST',
      body: {
        idHojaRuta,
        realizarAccionComo: cargoSeleccionado,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const accionAsociarNuevaHojaRuta = async (
    asunto: string,
    idDocumento: string
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/documentos/asociar-nueva-hoja-ruta/${idDocumento}`,
      tipo: 'POST',
      body: {
        asunto,
        realizarAccionComo: cargoSeleccionado,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const consultaObtenerDocumentoFORM = async (opt: {
    idDocumento: string
    soloLectura: boolean
    docGuardado: DocumentoConValores | null
  }): Promise<DocumentoConValores | null> => {
    setCargandoDocumento(true)
    const { esCorrecto, datos } = opt.docGuardado
      ? { esCorrecto: true, datos: opt.docGuardado }
      : await sesionPeticionDatos<DocumentoConValores>({
          url: `${Constantes.baseUrl}/documentos/${opt.idDocumento}/datos-plantilla`,
          tipo: 'get',
          params: {
            valores: true,
            realizarAccionComo: cargoSeleccionado,
          },
        })
    setCargandoDocumento(false)
    if (!esCorrecto || !datos) {
      useFormReturn.reset({ doc: '' })
      return null
    }
    await cargarParametros(datos, opt.soloLectura)
    cargarTieneFlujoInvisible(datos)
    useFormReturn.reset({ doc: datos })
    setDocumentoGuardado(datos)
    return datos
  }

  const consultaObtenerParaNuevoDocumentoFORM = async (opt: {
    idPlantilla: string
    soloLectura: boolean
    idHojaRutaAsociar?: string
    asuntoNuevaHojaRuta?: string
    idDocumentoDuplicar?: string
    docGuardado: DocumentoConValores | null
  }): Promise<DocumentoConValores | null> => {
    setCargandoDocumento(true)
    const { esCorrecto, datos } = opt.docGuardado
      ? { esCorrecto: true, datos: opt.docGuardado }
      : await sesionPeticionDatos<DocumentoConValores>({
          url: `${Constantes.baseUrl}/documentos/0/datos-plantilla`,
          tipo: 'get',
          params: {
            plantilla: opt.idPlantilla,
            idHojaRuta: opt.idHojaRutaAsociar,
            valores: true,
            duplicar: opt.idDocumentoDuplicar,
            realizarAccionComo: cargoSeleccionado,
          },
        })
    setCargandoDocumento(false)
    if (!esCorrecto || !datos) return null
    await cargarParametros(datos, opt.soloLectura)
    cargarTieneFlujoInvisible(datos)
    useFormReturn.reset({ doc: datos })
    setDocumentoGuardado(datos)
    setIdHojaRutaAsociar(opt.idHojaRutaAsociar)
    setAsuntoNuevaHojaRuta(opt.asuntoNuevaHojaRuta)
    return datos
  }

  const consultaObtenerDocumentoHTML = async (idDocumento: string) => {
    setCargandoDocumento(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<string>({
      url: `${Constantes.baseUrl}/documentos/${idDocumento}/html-temporal`,
      params: {
        realizarAccionComo: cargoSeleccionado,
      },
      tipo: 'get',
    })
    setCargandoDocumento(false)
    if (!esCorrecto || !datos) return
    setDocumentoHTML(datos)
  }

  const consultaObtenerDocumentoPDFTemporal = async (idDocumento: string) => {
    setCargandoDocumento(true)
    const { esCorrecto, datos, mensaje } = await sesionPeticionDatosPDF({
      url: `${Constantes.baseUrl}/documentos/${idDocumento}/pdf-temporal?realizarAccionComo=${cargoSeleccionado}`,
      formatoRespuesta: 'base64',
    })
    setCargandoDocumento(false)
    if (!esCorrecto || !datos?.base64) {
      Alerta({
        mensaje: mensaje || 'No se pudo obtener el documento PDF',
        variant: 'error',
      })
      setDocumentoPDF('')
      return
    }
    setDocumentoPDF(datos.base64)
  }

  const consultaObtenerDocumentoPDF = async (url: string) => {
    setCargandoDocumento(true)
    const urlPeticion = `${url}?realizarAccionComo=${cargoSeleccionado}`
    const { esCorrecto, datos } = await sesionPeticionDatosPDF({
      url: urlPeticion,
      formatoRespuesta: 'base64',
    })
    setCargandoDocumento(false)
    if (!esCorrecto || !datos?.base64) return
    setDocumentoPDF(datos.base64)
  }

  const cargarDocumentoParaVer = (idDocumento: string) => {
    consultaObtenerDocumento({
      idDocumento,
      vista: 'HTML',
      soloLectura: true,
      docGuardado:
        documentoGuardado && documentoGuardado.id === idDocumento
          ? documentoGuardado.solicitudExterna
            ? null // fuerza el refresco para todos los documentos de tipo solicitud externa
            : documentoGuardado
          : null,
    })
  }

  const cargarDocumentoParaLLenarDatos = (
    idDocumento: string,
    docGuardado: DocumentoConValores | null
  ) => {
    consultaObtenerDocumento({
      idDocumento,
      vista: 'FORM',
      soloLectura: false,
      docGuardado,
    })
  }

  const cargarDocumentoPDF = (idDocumento: string) => {
    consultaObtenerDocumento({
      idDocumento,
      vista: 'PDF',
      soloLectura: true,
      docGuardado:
        documentoGuardado && documentoGuardado.id === idDocumento
          ? documentoGuardado
          : null,
    })
  }

  const cargarNuevoDocumentoParaLLenarDatos = (
    idPlantilla: string,
    idHojaRutaAsociar?: string,
    asuntoNuevaHojaRuta?: string,
    idDocumentoDuplicar?: string
  ) => {
    consultaObtenerDocumento({
      idPlantilla,
      vista: 'FORM',
      soloLectura: false,
      idHojaRutaAsociar,
      asuntoNuevaHojaRuta,
      idDocumentoDuplicar,
      docGuardado: documentoGuardado,
    })
  }

  const cargarDocumentoExterno = (
    idDocumento: string,
    citeExterno?: string
  ) => {
    consultaDocumentoExterno(idDocumento, citeExterno)
  }

  const activarVistaFORM = () => {
    setVistaFORM(true)
    setVistaHTML(false)
    setVistaPDF(false)
    localStorage.setItem('_vista', 'FORM')
  }

  const activarVistaHTML = (doc: DocumentoConValores) => {
    consultaObtenerDocumentoHTML(doc.id)
    setVistaFORM(false)
    setVistaHTML(true)
    setVistaPDF(false)
    localStorage.setItem('_vista', 'HTML')
  }

  const activarVistaPDF = (doc: DocumentoConValores) => {
    if (doc.archivoGenerado) {
      consultaObtenerDocumentoPDF(doc.archivoGenerado.url)
    } else {
      consultaObtenerDocumentoPDFTemporal(doc.id)
    }
    setVistaFORM(false)
    setVistaHTML(false)
    setVistaPDF(true)
    localStorage.setItem('_vista', 'PDF')
  }

  const obtenerDocumentoFORM = () => {
    return useFormReturn.getValues().doc || null
  }

  const obtenerDocumentoHTML = () => {
    return documentoHTML
  }

  const obtenerDocumentoPDF = () => {
    return documentoPDF
  }

  const obtenerParametrosDocumento = (fieldName: string) => {
    return parametrosDoc[fieldName]
  }

  const abrirTutorialAyuda = () => {
    setMostrarTutorial(true)
  }

  const finalizarTutorialAyuda = () => {
    setMostrarTutorial(false)
  }

  const actualizarPermisos = async () => {
    const doc = useFormReturn.getValues().doc
    if (doc && typeof doc === 'object' && doc.configuracion) {
      const { configuracion, id } = doc
      const { permisoParaCompartir } = configuracion
      if (permisoParaCompartir && id && id !== '0') {
        const esCorrecto = await accionActualizarPermisosCompartir(
          permisoParaCompartir,
          id,
          ParamTipoCompartir.DOCUMENTO,
          true
        )
        await delay(700)
        imprimir(
          esCorrecto
            ? ': Actualizando permisos de compartir'
            : ': No se pudo actualizar los permisos de compartir'
        )
      }
    }
  }

  const consultaCargarSeguimiento = async (idDocumento: string) => {
    setCargandoSeguimiento(true)
    const { esCorrecto, datos } =
      await sesionPeticionDatos<SeguimientoDocumentoResponse>({
        url: `${Constantes.baseUrl}/seguimiento/documentos/${idDocumento}`,
        params: {
          realizarAccionComo: cargoSeleccionado,
        },
      })
    setCargandoSeguimiento(false)
    if (!esCorrecto || !datos) {
      return
    }
    setDatoSeguimiento(datos)
  }

  const mostrarOcultarSeguimiento = () => {
    setMostrarSeguimiento(!mostrarSeguimiento)
  }

  return (
    <>
      <UIContext.Provider
        value={{
          cargarDocumentoParaLLenarDatos,
          cargarDocumentoParaVer,
          cargarDocumentoPDF,
          cargarNuevoDocumentoParaLLenarDatos,
          cargarDocumentoExterno,
          obtenerDocumentoFORM,
          obtenerDocumentoHTML,
          obtenerDocumentoPDF,
          activarVistaPDF,
          activarVistaHTML,
          vistaFORM,
          vistaPDF,
          vistaHTML,
          cargandoDocumento,
          procesandoAccion,
          accionCrearDocumento,
          accionModificarDocumento,
          accionEnviarDocumentoParaRevision,
          accionGuardarEnviarDocumentoParaRevision,
          accionDarVistoBueno,
          accionObservarDocumento,
          accionEnviarDocumentoExterno,
          accionAsociarOtraHojaRuta,
          accionAsociarNuevaHojaRuta,
          obtenerParametrosDocumento,
          verificarDuplicarDocumento,
          participanteSeleccionado,
          tieneFlujoInvisible,
          consultaObtenerDocumentosPorHojaRuta,
          documentos,
          total,
          cargandoListaDocumentos,
          abrirTutorialAyuda,
          actualizarPermisos,
          consultaAdjuntoExterno,
          documentoExterno,
          pdfSeleccionado,
          parametrosDoc,
          documentoGuardado,
          consultaCargarSeguimiento,
          datosSeguimiento,
          cargandoSeguimiento,
          mostrarSeguimiento,
          mostrarOcultarSeguimiento,
        }}
      >
        {mostrarTutorial && (
          <TutorialCrearEditarDocumento
            abrirTour={mostrarTutorial}
            finalizarTour={finalizarTutorialAyuda}
          />
        )}
        <FormProvider {...useFormReturn}>{children}</FormProvider>
      </UIContext.Provider>
    </>
  )
}

export { useDocumento, DocumentoProvider }
