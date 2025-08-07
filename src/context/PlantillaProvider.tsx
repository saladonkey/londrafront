'use client'
import { Constantes, DEFAULT_PAGE_CONFIG } from '@/config/Constantes'
import { useSession } from '@/hooks'
import {
  ComponenteInfo,
  ComponentePlantillaInfo,
  EstadoPlantilla,
  PlantillaForm,
  PlantillaInfo,
} from '@/types/plantillaTypes'
import { sesionPeticionDatosPDF } from '@/utils/consultas'
import {
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useState,
} from 'react'
import { FormProvider, useFieldArray, useForm } from 'react-hook-form'
import { EstadoTipoDocumento } from '@/app/admin/(configuracion)/tipos-documento/constants'
import { TutorialPanelEdicionPlantilla } from '@/app/admin/(correspondencia)/(compartidos)/visor-hoja-ruta/paneles/ui/TutorialPanelEdicionPlantilla'

export const SECCION_INFO_PLANTILLA = 0
export const SECCION_COMPONENTES = 1
export const SECCION_PROPIEDADES = 2

type AccionOpt = {
  mostrarMensajeExito?: boolean
}

interface UIContextType {
  cargarPlantillaParaEditar: (
    idPlantilla: string,
    plantillaGuardada: PlantillaInfo | null
  ) => void
  cargarNuevaPlantillaParaEditar: () => void
  cargarPlantillaParaVer: (idPlantilla: string) => void
  cargarPlantillaPDF: (idPlantilla: string) => void
  obtenerPlantillaFORM: () => PlantillaInfo | ''
  obtenerPlantillaPDF: () => string
  obtenerPlantillaHTML: () => string
  activarVistaFORM: () => void
  activarVistaPDF: (plantilla: PlantillaInfo) => void
  activarVistaHTML: (plantilla: PlantillaInfo) => void
  modalComponentes: boolean
  abrirModalComponentes: () => void
  cerrarModalComponentes: () => void
  vistaFORM: boolean
  vistaPDF: boolean
  vistaHTML: boolean
  cargandoPlantilla: boolean
  procesandoAccion: boolean
  componentes: Array<ComponenteInfo>
  agregarItemPlantilla: (etiqueta: string) => void
  removerItemPlantilla: (posicion: number) => void
  moverItemPlantilla: (posicionInicial: number, posicionFinal: number) => void
  accionCrearPlantilla: (
    datos: PlantillaForm,
    opt?: AccionOpt
  ) => Promise<{ id: string } | null>
  accionCrearYPublicarPlantilla: (
    datos: PlantillaForm,
    opt?: AccionOpt
  ) => Promise<{ id: string } | null>
  accionModificarPlantilla: (
    idPlantilla: string,
    datos: PlantillaForm,
    vista: 'FORM' | 'HTML' | 'PDF' | undefined,
    forzarActualizacion: boolean,
    opt?: AccionOpt
  ) => Promise<boolean>
  accionPublicarPlantilla: (idPlantilla: string) => Promise<boolean>
  accionDespublicarPlantilla: (idPlantilla: string) => Promise<boolean>
  itemSeleccionado: number
  seleccionarItem: (posicion: number) => void
  abrirPanelComponentes: () => void
  cerrarPanelComponentes: () => void
  panelComponentes: boolean
  abrirTutorialAyuda: () => void
  seccionSeleccionada: number
  cambiarSeccion: (nuevaSeccion: number) => void
  seleccionarTabInfoPlantilla: () => void
  seleccionarTabComponentes: () => void
  seleccionarTabPropiedades: () => void
  plantillaPublicada: boolean
  plantillaGuardada: any
}

const UIContext = createContext<UIContextType>({} as UIContextType)
const usePlantilla = () => useContext(UIContext)

const PlantillaProvider: FC<PropsWithChildren<any>> = ({ children }) => {
  const { sesionPeticionDatos } = useSession()
  const [componentes, setComponentes] = useState<ComponenteInfo[]>([])
  const [cargandoPlantilla, setCargandoPlantilla] = useState(false)
  const [procesandoAccion, setProcesandoAccion] = useState(false)
  const [modalComponentes, setModalComponentes] = useState(false)
  const [itemSeleccionado, setItemSeleccionado] = useState(-1)
  const [panelComponentes, setPanelComponentes] = useState(true)
  const [plantillaPublicada, setPlantillaPublicada] = useState(false)
  const [seccionSeleccionada, setSeccionSeleccionada] = useState(
    SECCION_INFO_PLANTILLA
  )

  const [mostrarTutorial, setMostrarTutorial] = useState<boolean>(false)
  const [plantillaGuardada, setPlantillaGuardada] =
    useState<PlantillaInfo | null>(null)

  const useFormReturn = useForm<PlantillaForm>({
    defaultValues: { plantilla: '' },
  }) // form

  const useFieldArrayReturn = useFieldArray({
    name: 'plantilla.componentesPlantilla',
    control: useFormReturn.control,
  })

  const [plantillaHTML, setPlantillaHTML] = useState<string>('') // html
  const [plantillaPDF, setPlantillaPDF] = useState<string>('') // base64

  const [vistaFORM, setVistaFORM] = useState(false)
  const [vistaHTML, setVistaHTML] = useState(false)
  const [vistaPDF, setVistaPDF] = useState(false)

  const consultaObtenerPlantillaFORM = async (opt: {
    idPlantilla: string
    soloLectura: boolean
    plantillaGuardada: PlantillaInfo | null
  }) => {
    setCargandoPlantilla(true)
    const { esCorrecto, datos } = opt.plantillaGuardada
      ? { esCorrecto: true, datos: opt.plantillaGuardada }
      : await sesionPeticionDatos<PlantillaInfo>({
          url: `${Constantes.baseUrl}/admin/documentos/plantillas/${opt.idPlantilla}`,
          tipo: 'get',
          params: {
            valores: true,
          },
        })
    setCargandoPlantilla(false)
    if (!esCorrecto || !datos) {
      useFormReturn.reset({ plantilla: '' })
      return null
    }

    setPlantillaPublicada(datos.estado === EstadoPlantilla.PUBLICADO)
    consultaObtenerComponentes(datos)
    useFormReturn.reset({ plantilla: datos })
    setPlantillaGuardada(datos)
    return datos
  }

  const consultaObtenerParaNuevaPlantillaFORM = async () => {
    const datos: PlantillaInfo = {
      id: '0',
      tipo: 'ESTANDAR',
      nombre: 'Nuevo Documento',
      sigla: 'ND',
      validezLegal: 'CIUDADANIA_DIGITAL',
      multiplesPara: false,
      componentesPlantilla: [],
      estado: 'BORRADOR',
      configPagina: DEFAULT_PAGE_CONFIG,
    }

    await consultaObtenerComponentes(datos)
    useFormReturn.reset({ plantilla: datos })
    setPlantillaGuardada(datos)
    return datos
  }

  const consultaObtenerPlantilla = async (opt: {
    idPlantilla?: string
    vista?: 'FORM' | 'HTML' | 'PDF'
    soloLectura: boolean
    plantillaGuardada: PlantillaInfo | null
  }) => {
    let plantilla: PlantillaInfo | null = opt.plantillaGuardada || null
    // DOCUMENTO EXISTENTE
    if (opt.idPlantilla) {
      plantilla = await consultaObtenerPlantillaFORM({
        idPlantilla: opt.idPlantilla,
        soloLectura: opt.soloLectura,
        plantillaGuardada: opt.plantillaGuardada,
      })
    }

    // NUEVO DOCUMENTO
    if (!opt.idPlantilla) {
      plantilla = await consultaObtenerParaNuevaPlantillaFORM()
    }

    if (!plantilla) return

    if (opt.vista === 'FORM') activarVistaFORM()
    if (opt.vista === 'HTML') activarVistaHTML(plantilla)
    if (opt.vista === 'PDF') activarVistaPDF(plantilla)
  }

  const consultaObtenerComponentes = async (plantilla: PlantillaInfo) => {
    if (componentes && componentes.length > 0) return componentes

    setCargandoPlantilla(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<ComponenteInfo[]>({
      url: `${Constantes.baseUrl}/admin/documentos/componentes`,
    })
    setCargandoPlantilla(false)
    if (!esCorrecto || !datos) return []
    const todosComponentes = plantilla.componentesPlantilla || []
    const datosConDisabled = datos.map((item) => {
      const existeComp = todosComponentes.find(
        (compPlan) => compPlan.componente.etiqueta === item.etiqueta
      )
      if (existeComp) {
        return {
          ...item,
          _disabled: existeComp?.componente.unico,
        }
      }
      return {
        ...item,
        _disabled: false,
      }
    })
    setComponentes(datosConDisabled)
    return datosConDisabled
  }

  const accionCrearPlantilla = async (
    datosForm: PlantillaForm,
    opt?: AccionOpt
  ) => {
    const mostrarMensajeExito =
      typeof opt?.mostrarMensajeExito !== 'undefined'
        ? opt.mostrarMensajeExito
        : true

    const plantilla = datosForm.plantilla
    if (!plantilla) return null

    setProcesandoAccion(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      id: string
    }>({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas`,
      tipo: 'post',
      body: {
        tipo: plantilla.tipo,
        nombre: plantilla.nombre,
        sigla: plantilla.sigla.toUpperCase(),
        validezLegal: plantilla.validezLegal,
        multiplesPara: plantilla.multiplesPara,
        componentes: plantilla.componentesPlantilla.map((item, itemIndex) => {
          return {
            etiqueta: item.componente.etiqueta,
            config: item.config,
            posicion: itemIndex,
          }
        }),
        configPagina: {
          ...plantilla.configPagina,
          margenSuperior: Number(plantilla.configPagina.margenSuperior),
          margenInferior: Number(plantilla.configPagina.margenInferior),
          margenIzquierdo: Number(plantilla.configPagina.margenIzquierdo),
          margenDerecho: Number(plantilla.configPagina.margenDerecho),
        },
      },
      mostrarMensajeExito,
    })
    setProcesandoAccion(false)
    if (!esCorrecto || !datos) {
      return null
    }
    return { id: datos.id }
  }

  const accionCrearYPublicarPlantilla = async (
    datosForm: PlantillaForm,
    opt?: AccionOpt
  ) => {
    const mostrarMensajeExito =
      typeof opt?.mostrarMensajeExito !== 'undefined'
        ? opt.mostrarMensajeExito
        : true

    const plantilla = datosForm.plantilla
    if (!plantilla) return null

    setProcesandoAccion(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      id: string
    }>({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas/crear-publicar`,
      tipo: 'post',
      body: {
        id: plantilla.id,
        tipo: plantilla.tipo,
        nombre: plantilla.nombre,
        sigla: plantilla.sigla.toUpperCase(),
        validezLegal: plantilla.validezLegal,
        multiplesPara: plantilla.multiplesPara,
        componentes: plantilla.componentesPlantilla.map((item, itemIndex) => {
          return {
            etiqueta: item.componente.etiqueta,
            config: item.config,
            posicion: itemIndex,
          }
        }),
        configPagina: {
          ...plantilla.configPagina,
          margenSuperior: Number(plantilla.configPagina.margenSuperior),
          margenInferior: Number(plantilla.configPagina.margenInferior),
          margenIzquierdo: Number(plantilla.configPagina.margenIzquierdo),
          margenDerecho: Number(plantilla.configPagina.margenDerecho),
        },
      },
      mostrarMensajeExito,
    })
    setProcesandoAccion(false)
    if (!esCorrecto || !datos) {
      return null
    }
    return { id: datos.id }
  }

  const accionModificarPlantilla = async (
    idPlantilla: string,
    datosForm: PlantillaForm,
    vista: 'FORM' | 'HTML' | 'PDF' | undefined,
    forzarActualizacion: boolean,
    opt?: AccionOpt
  ) => {
    const tieneCambios =
      JSON.stringify(plantillaGuardada) !== JSON.stringify(datosForm.plantilla)

    if (!tieneCambios && !forzarActualizacion) {
      if (vista === 'FORM') {
        activarVistaFORM()
      }
      if (vista === 'HTML') {
        datosForm.plantilla && activarVistaHTML(datosForm.plantilla)
      }
      if (vista === 'PDF') {
        datosForm.plantilla && activarVistaPDF(datosForm.plantilla)
      }
      return true
    }

    const mostrarMensajeExito =
      typeof opt?.mostrarMensajeExito !== 'undefined'
        ? opt.mostrarMensajeExito
        : true

    const plantilla = datosForm.plantilla
    if (!plantilla) return false

    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas/${idPlantilla}`,
      tipo: 'patch',
      body: {
        tipo: plantilla.tipo,
        nombre: plantilla.nombre,
        ...(plantilla.estado === EstadoTipoDocumento.BORRADOR && {
          sigla: plantilla.sigla.toUpperCase(),
        }),
        validezLegal: plantilla.validezLegal,
        multiplesPara: plantilla.multiplesPara,
        componentes: plantilla.componentesPlantilla.map((item, itemIndex) => {
          return {
            etiqueta: item.componente.etiqueta,
            config: item.config,
            posicion: itemIndex,
          }
        }),
        configPagina: {
          ...plantilla.configPagina,
          margenSuperior: Number(plantilla.configPagina.margenSuperior),
          margenInferior: Number(plantilla.configPagina.margenInferior),
          margenIzquierdo: Number(plantilla.configPagina.margenIzquierdo),
          margenDerecho: Number(plantilla.configPagina.margenDerecho),
        },
      },
      mostrarMensajeExito,
    })
    setProcesandoAccion(false)
    if (esCorrecto) {
      consultaObtenerPlantilla({
        idPlantilla,
        vista,
        soloLectura: vista != 'FORM',
        plantillaGuardada: null,
      })
    }
    return esCorrecto
  }

  const accionPublicarPlantilla = async (idPlantilla: string) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas/${idPlantilla}/publicar`,
      tipo: 'patch',
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const accionDespublicarPlantilla = async (idPlantilla: string) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas/${idPlantilla}/despublicar`,
      tipo: 'patch',
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const consultaObtenerPlantillaHTML = async (idPlantilla: string) => {
    setCargandoPlantilla(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<string>({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas/${idPlantilla}/html`,
      tipo: 'post',
    })
    setCargandoPlantilla(false)
    if (!esCorrecto || !datos) return

    setPlantillaHTML(datos)
  }

  const consultaObtenerPlantillaPDF = async (idPlantilla: string) => {
    setPlantillaPDF('')
    setCargandoPlantilla(true)
    const { esCorrecto, datos } = await sesionPeticionDatosPDF({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas/${idPlantilla}/pdf`,
      formatoRespuesta: 'base64',
      tipo: 'post',
    })
    setCargandoPlantilla(false)
    if (!esCorrecto || !datos?.base64) return
    setPlantillaPDF(datos.base64)
  }

  const cargarPlantillaParaEditar = (
    idPlantilla: string,
    plantillaGuardada: PlantillaInfo | null
  ) => {
    consultaObtenerPlantilla({
      idPlantilla,
      vista: 'FORM',
      soloLectura: false,
      plantillaGuardada,
    })
  }

  const cargarNuevaPlantillaParaEditar = () => {
    consultaObtenerPlantilla({
      vista: 'FORM',
      soloLectura: false,
      plantillaGuardada: plantillaGuardada,
    })
  }

  const cargarPlantillaParaVer = (idPlantilla: string) => {
    consultaObtenerPlantilla({
      idPlantilla,
      vista: 'HTML',
      soloLectura: true,
      plantillaGuardada:
        plantillaGuardada && plantillaGuardada.id === idPlantilla
          ? plantillaGuardada
          : null,
    })
  }

  const cargarPlantillaPDF = (idPlantilla: string) => {
    consultaObtenerPlantilla({
      idPlantilla,
      vista: 'PDF',
      soloLectura: true,
      plantillaGuardada:
        plantillaGuardada && plantillaGuardada.id === idPlantilla
          ? plantillaGuardada
          : null,
    })
  }

  const abrirModalComponentes = () => {
    setModalComponentes(true)
  }

  const cerrarModalComponentes = () => {
    setModalComponentes(false)
  }

  const activarVistaFORM = () => {
    setVistaFORM(true)
    setVistaHTML(false)
    setVistaPDF(false)
    localStorage.setItem('_vista', 'FORM')
  }

  const activarVistaHTML = (plantilla: PlantillaInfo) => {
    consultaObtenerPlantillaHTML(plantilla.id)
    setVistaFORM(false)
    setVistaHTML(true)
    setVistaPDF(false)
    localStorage.setItem('_vista', 'HTML')
  }

  const activarVistaPDF = (plantilla: PlantillaInfo) => {
    consultaObtenerPlantillaPDF(plantilla.id)
    setVistaFORM(false)
    setVistaHTML(false)
    setVistaPDF(true)
    localStorage.setItem('_vista', 'PDF')
  }

  const obtenerPlantillaFORM = () => {
    return useFormReturn.getValues().plantilla
  }

  const obtenerPlantillaHTML = () => {
    return plantillaHTML
  }

  const obtenerPlantillaPDF = () => {
    return plantillaPDF
  }

  const agregarItemPlantilla = (etiqueta: string) => {
    const plantilla = useFormReturn.getValues('plantilla')
    if (!plantilla) return

    const comp = componentes.find((comp) => comp.etiqueta === etiqueta)
    if (!comp) return

    const nuevoItem: ComponentePlantillaInfo = {
      id: '',
      config: { ...comp.configInicial },
      posicion: plantilla.componentesPlantilla
        ? plantilla.componentesPlantilla.length
        : 0,
      componente: { ...comp },
    }
    useFieldArrayReturn.append(nuevoItem)

    // ACTUALIZA VALOR UNICO DE COMPONENTES
    const nuevosComponentes = componentes.map((comp) => {
      if (comp.etiqueta === etiqueta) {
        return { ...comp, _disabled: comp.unico }
      }
      return { ...comp }
    })
    setComponentes(nuevosComponentes)
  }

  const removerItemPlantilla = (posicion: number) => {
    const plantilla = useFormReturn.getValues('plantilla')
    if (!plantilla) return

    useFieldArrayReturn.remove(posicion)

    // ACTUALIZA VALOR UNICO DE COMPONENTES
    const compEliminar = useFieldArrayReturn.fields[posicion]
    const existeAlgunOtroComponente = useFieldArrayReturn.fields.some(
      (item, index) =>
        index !== posicion &&
        item.componente.etiqueta === compEliminar.componente.etiqueta
    )

    const nuevosComponentes = componentes.map((comp) => {
      if (comp.etiqueta !== compEliminar.componente.etiqueta) {
        return { ...comp }
      }
      if (existeAlgunOtroComponente) {
        return { ...comp }
      }
      return { ...comp, _disabled: false }
    })
    setComponentes(nuevosComponentes)
  }

  const moverItemPlantilla = (
    posicionInicial: number,
    posicionFinal: number
  ) => {
    useFieldArrayReturn.move(posicionInicial, posicionFinal)
  }

  const seleccionarItem = (posicion: number) => {
    const nuevoItemSeleccionado = itemSeleccionado === posicion ? -1 : posicion
    setItemSeleccionado(nuevoItemSeleccionado)
    if (nuevoItemSeleccionado > -1) {
      seleccionarTabPropiedades()
    }
  }

  const abrirPanelComponentes = () => {
    setPanelComponentes(true)
  }

  const cerrarPanelComponentes = () => {
    setPanelComponentes(false)
  }

  const abrirTutorialAyuda = () => {
    abrirPanelComponentes()
    setMostrarTutorial(true)
  }

  const finalizarTutorialAyuda = () => {
    setMostrarTutorial(false)
  }

  const seleccionarTabInfoPlantilla = () => {
    setSeccionSeleccionada(SECCION_INFO_PLANTILLA)
  }

  const seleccionarTabComponentes = () => {
    setSeccionSeleccionada(SECCION_COMPONENTES)
  }

  const seleccionarTabPropiedades = () => {
    setSeccionSeleccionada(SECCION_PROPIEDADES)
  }

  const cambiarSeccion = (nuevaSeccion: number) => {
    if (nuevaSeccion === SECCION_INFO_PLANTILLA) {
      seleccionarTabInfoPlantilla()
    }
    if (nuevaSeccion === SECCION_COMPONENTES) {
      seleccionarTabComponentes()
    }
    if (nuevaSeccion === SECCION_PROPIEDADES) {
      seleccionarTabPropiedades()
    }
  }

  return (
    <>
      <UIContext.Provider
        value={{
          cargarPlantillaParaEditar,
          cargarNuevaPlantillaParaEditar,
          cargarPlantillaParaVer,
          cargarPlantillaPDF,
          obtenerPlantillaFORM,
          obtenerPlantillaHTML,
          obtenerPlantillaPDF,
          activarVistaFORM,
          activarVistaPDF,
          activarVistaHTML,
          modalComponentes,
          abrirModalComponentes,
          cerrarModalComponentes,
          vistaFORM,
          vistaPDF,
          vistaHTML,
          cargandoPlantilla,
          procesandoAccion,
          componentes,
          agregarItemPlantilla,
          removerItemPlantilla,
          moverItemPlantilla,
          accionCrearPlantilla,
          accionCrearYPublicarPlantilla,
          accionModificarPlantilla,
          accionPublicarPlantilla,
          accionDespublicarPlantilla,
          itemSeleccionado,
          seleccionarItem,
          abrirPanelComponentes,
          cerrarPanelComponentes,
          panelComponentes,
          abrirTutorialAyuda,
          seccionSeleccionada,
          seleccionarTabInfoPlantilla,
          seleccionarTabComponentes,
          seleccionarTabPropiedades,
          cambiarSeccion,
          plantillaPublicada,
          plantillaGuardada,
        }}
      >
        {mostrarTutorial && (
          <TutorialPanelEdicionPlantilla
            abrirTour={mostrarTutorial}
            finalizarTour={finalizarTutorialAyuda}
            abrirSeccionComponentes={seleccionarTabComponentes}
            abrirSeccionPlantilla={seleccionarTabInfoPlantilla}
          />
        )}
        <FormProvider {...useFormReturn}>{children}</FormProvider>
      </UIContext.Provider>
    </>
  )
}

export { usePlantilla, PlantillaProvider }
