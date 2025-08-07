'use client'
import React, { useEffect, useRef, useState } from 'react'
import { MainContainer } from '@/components/containers'
import { delay, InterpreteMensajes, removeUnderscore, siteName } from '@/utils'
import {
  Box,
  Button,
  Card,
  CircularProgress,
  Grid,
  Hidden,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import DropdownTreeSelect from 'react-dropdown-tree-select'
import 'react-dropdown-tree-select/dist/styles.css'
import { FormInputDropdownMultiple, optionType } from '@/components/form'
import { useForm } from 'react-hook-form'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { useDebouncedCallback } from 'use-debounce'
import { useAuth } from '@/context/AuthProvider'
import { Icono } from '@/components/Icono'
import { useThemeContext } from '@/themes/ThemeRegistry'
import {
  guardarPermisosDocumentos,
  guardarPermisosDocumentosType,
  permisosDocumentosCRUDType,
  tipoPermisosDocumentos,
} from './types/permisosDocumentosType'
import { useAlerts, useSession } from '@/hooks'
import {
  Constantes,
  IDGestorCorrespondenciaCero,
  IDVentanillaDigital,
  LIMITE_DATOS_AUTOCOMPLETE,
} from '@/config/Constantes'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { VistaModalResumenPermisos } from './ui/modalResumenPermisos'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { imprimir } from '@/utils/imprimir'
import { RegionalType } from '@/app/admin/(administracion)/unidades/types/ventanillasCRUDTypes'
import { RegionalEstado } from '@/app/admin/(administracion)/unidades/types/unidadOrganizacionalCRUDType'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { AlertDialog } from '@/components/modales/AlertDialog'
import './styles/style.css'
import Divider from '@mui/material/Divider'
import Image from 'next/image'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'
import { Dot } from '@/components/dot/Dot'
import { VistaModalAsignarTiposDoc } from './ui/modalAsignarTipoDocumentos'
import { ParamClasificacion } from '@/types/hojaRutaTypes'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

export type TipoPermisosDocumentosType =
  | 'UNIDAD'
  | 'USUARIO'
  | 'VENTANILLA'
  | 'GESTOR_CORRESPONDENCIA'
  | 'VENTANILLA_DIGITAL'

const optionsAsignarPermisos = [
  {
    value: tipoPermisosDocumentos.UNIDAD,
    label: 'Unidades',
    icon: 'corporate_fare',
  },
  {
    value: tipoPermisosDocumentos.USUARIOS,
    label: 'Usuarios',
    icon: 'group',
  },
]

export type PermisosDocumentosCRUDType = {
  tipoAsignacion: string
  tipoDocumentos: string[]
  asignarA: null | optionType
  permisosAsignar: guardarPermisosDocumentosType[]
  regional: string
}

export default function PermisosDocumentosPage() {
  const { control, setValue, getValues, trigger } =
    useForm<PermisosDocumentosCRUDType>({
      defaultValues: {
        tipoAsignacion: '',
        asignarA: null,
        permisosAsignar: [],
        regional: '',
        tipoDocumentos: [],
      },
    })

  const {
    esEntidadTipoRegional,
    regionalSeleccionada: regionalSeleccionadaAdmin,
  } = useAuth()
  const { sesionPeticion } = useSession()

  const theme = useTheme()
  const { themeMode } = useThemeContext()

  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const clasificacion = Object.values(ParamClasificacion)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  const [textoSelect, setTextoSelect] = useState<string>('')
  const [textoConfirmacion, setTextoConfirmacion] = useState<string>('')

  const [textoTituloPermisos, setTextoTituloPermisos] = useState<string>('')

  const inputRef = useRef<HTMLDivElement>(null)
  const [modalResumen, setModalResumen] = useState<boolean>(false)
  const [modalRestablecer, setModalRestablecer] = useState<boolean>(false)
  const [cambiosParaGuardar, setCambiosParaGuardar] = useState<boolean>(false)

  const [modalTipoDoc, setModalTipoDoc] = useState<boolean>(false)

  const [loadingSelect, setLoadingSelect] = useState<boolean>(false)
  const [loadingPermisosAsignados, setLoadingPermisosAsignados] =
    useState<boolean>(false)

  const [mostrarPermisosAsignados, setMostrarPermisosAsignados] =
    useState<boolean>(false)

  const [alertaRestablecerPermisos, setMostrarAlertaRestablecerPermisos] =
    useState<boolean>(false)

  const [dataGruposAsignar, setDataGruposAsignar] = useState<
    {
      id: string
      nombre: string
    }[]
  >([])

  const [
    mostrarAlertaCambioTipoAsignacion,
    setMostrarAlertaCambioTipoAsignacion,
  ] = useState<boolean>(false)

  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const [loadingSelectRegional, setLoadingSelectRegional] =
    useState<boolean>(false)
  const [regionalSeleccionada, setRegionalSeleccionada] =
    useState<RegionalType | null>(null)
  const [regionalesData, setRegionalesData] = useState<RegionalType[]>([])

  useEffect(() => {
    setRegionalSeleccionada(
      regionalSeleccionadaAdmin
        ? {
            id: regionalSeleccionadaAdmin.value,
            nombre: regionalSeleccionadaAdmin.label,
            region: regionalSeleccionadaAdmin.label,
          }
        : null
    )
  }, [regionalSeleccionadaAdmin])

  const [permisosAsignados, setPermisosAsignados] =
    useState<permisosDocumentosCRUDType>()

  const [loadingPage, setLoadingPage] = useState<boolean>(false)

  const [itemSeleccionado, setItemSeleccionado] = useState<{
    id: string
    nombre: string
    tipo: tipoPermisosDocumentos
  } | null>(null)

  const [permisoSeleccionado, setPermisoSeleccionado] =
    useState<guardarPermisosDocumentosType>({
      destino: '',
      detallesPermiso: [],
      tipoDocumentos: [],
    })

  const [filtroNombre, setFiltroNombre] = useState<string>('')

  const debouncedInputAsignacion = useDebouncedCallback((filtro: string) => {
    setFiltroNombre(filtro)
  }, 800)

  const [tabIndex, setTabIndex] = useState<number>(-1)
  const [mostrarAlertaGuardar, setMostrarAlertaGuardar] = useState(false)

  const [label, setLabel] = useState('')
  const [valueUnidad, setValueUnidad] = useState('')

  const handleTabChange = (
    event: React.SyntheticEvent,
    newTabIndex: number
  ) => {
    const permisoSeleccionado = optionsAsignarPermisos[newTabIndex]
    verificarCambioTipoAsignacion(permisoSeleccionado.value).finally()
  }

  const editarModalGuardar = async () => {
    const permisosAsignar = getValues('permisosAsignar')
    if (permisosAsignar) {
      const nuevosDatos = await marcarItemsSeleccionados(
        permisosAsignados as permisosDocumentosCRUDType
      )
      setPermisosAsignados(nuevosDatos)
    }
    setMostrarAlertaGuardar(true)
  }

  const cancelarAlertaGuardar = async () => {
    setMostrarAlertaGuardar(false)
    await delay(500) // para no mostrar undefined mientras el modal se cierra
  }

  /// Método que oculta la alerta de cambio de estado y procede
  const aceptarAlertaGuardar = () => {
    setMostrarAlertaGuardar(false)
    guardarPermisosDocumentos()
  }
  const aceptarRestablecerPermisos = () => {
    buscarPermisosAsignados()
    setModalRestablecer(false)
  }

  const actualizarLabelSelect = (value: TipoPermisosDocumentosType) => {
    const tipoPermisosTexto: Record<TipoPermisosDocumentosType, string> = {
      UNIDAD: 'Buscar unidad organizacional por nombre',
      USUARIO: 'Buscar usuario',
      VENTANILLA: 'Buscar ventanilla por nombre',
      GESTOR_CORRESPONDENCIA: 'Buscar gestor de correspondencia',
      VENTANILLA_DIGITAL: 'Buscar ventanilla digital por nombre',
    }
    setTextoSelect(tipoPermisosTexto[value] || '')

    const textoTituloPermisos: Record<TipoPermisosDocumentosType, string> = {
      UNIDAD: 'asignados a la unidad organizacional',
      USUARIO: 'asignados al usuario',
      VENTANILLA: 'asignados a la ventanilla',
      GESTOR_CORRESPONDENCIA: 'asignados al gestor de correspondencia',
      VENTANILLA_DIGITAL: 'asignados a la ventanilla digital',
    }
    setTextoTituloPermisos(textoTituloPermisos[value] || '')

    const textoTituloConfirmacion: Record<TipoPermisosDocumentosType, string> =
      {
        UNIDAD: ' esta unidad organizacional',
        USUARIO: '  el usuario seleccionado',
        VENTANILLA: ' la ventanilla seleccionada',
        GESTOR_CORRESPONDENCIA: ' el gestor de correspondencia seleccionado',
        VENTANILLA_DIGITAL: ' la ventanilla digital',
      }
    setTextoConfirmacion(textoTituloConfirmacion[value] || '')
  }

  const mostrarSelect = () => {
    return !(
      (!esEntidadTipoRegional &&
        getValues('tipoAsignacion') ===
          tipoPermisosDocumentos.GESTOR_CORRESPONDENCIA) ||
      getValues('tipoAsignacion') ===
        tipoPermisosDocumentos.VENTANILLA_DIGITAL ||
      !getValues('tipoAsignacion')
    )
  }

  const buscarPermisosAsignados = () => {
    if (!itemSeleccionado) {
      Alerta({
        mensaje: `Debe seleccionar un ${getValues(
          'tipoAsignacion'
        )?.toLowerCase()} para buscar sus permisos asignados`,
        variant: 'error',
      })
      setMostrarPermisosAsignados(false)
      return
    }
    setMostrarPermisosAsignados(true)
    setLoadingPermisosAsignados(true)
    permisosAsignadosPeticion().finally()
    permisosAsignadosJSONPeticion().finally()
  }

  const enviarDatosAlModal = (destino: string) => {
    const detalle = getValues('permisosAsignar').filter(
      (a) => a.destino == destino
    )[0]
    const datosModal: guardarPermisosDocumentosType = {
      destino: detalle?.destino || destino,
      tipoDocumentos: detalle?.tipoDocumentos || [],
      detallesPermiso: detalle?.detallesPermiso || [],
    }
    setPermisoSeleccionado(datosModal)
    abrirModalAsignarTipoDocumento()
  }
  const verificarDetalles = (destino: string) => {
    const estaPresente = getValues('permisosAsignar').filter(
      (a) => a.destino == destino
    )[0]
    if (estaPresente && estaPresente.detallesPermiso.length > 0) {
      return true
    } else {
      return false
    }
  }

  const element = document.querySelector(
    '.infinite-scroll-component'
  ) as HTMLElement

  if (element) {
    element.style.width = xs || sm ? 'max-content' : ''
  }

  //función para modificar dinámicamente el color de un SVG codificado en base64.
  const cambiarColorSVG = () => {
    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="${theme.palette.primary.main}">
      <path d="M200-800v241-1 400-640 200-200Zm80 400h140q9-23 22-43t30-37H280v80Zm0 160h127q-5-20-6.5-40t.5-40H280v80ZM200-80q-33 0-56.5-23.5T120-160v-640q0-33 23.5-56.5T200-880h320l240 240v100q-19-8-39-12.5t-41-6.5v-41H480v-200H200v640h241q16 24 36 44.5T521-80H200Zm460-120q42 0 71-29t29-71q0-42-29-71t-71-29q-42 0-71 29t-29 71q0 42 29 71t71 29ZM864-40 756-148q-21 14-45.5 21t-50.5 7q-75 0-127.5-52.5T480-300q0-75 52.5-127.5T660-480q75 0 127.5 52.5T840-300q0 26-7 50.5T812-204L920-96l-56 56Z"/>
    </svg>
    `
    return `data:image/svg+xml;base64,${btoa(svg)}`
  }

  const agregarClaseACargos = (datos: any) => {
    if (!datos?.value) return
    const boton = document.createElement('button')
    // boton.innerText = 'Botón';
    boton.className = 'custom-button'
    boton.style.backgroundImage = `url('${cambiarColorSVG()}')`
    boton.style.marginLeft = '8px'
    boton.onclick = (e) => {
      e.stopPropagation()
      enviarDatosAlModal(datos.value)
      setValueUnidad(datos.value)
      setLabel(datos.label)
    }
    if (verificarDetalles(datos.value)) boton.className = 'custom-button-fill'
    // Seleccionar el contenedor del nodo
    const containerCargo = document.querySelector(
      `.${datos.className?.split(' ')[0]} .node-label`
    )
    if (
      containerCargo &&
      !containerCargo.querySelector('.custom-button') &&
      !containerCargo.querySelector('.custom-button-fill')
    ) {
      containerCargo.appendChild(boton)
    }

    if (datos.datoAdicional) {
      const nuevoElemento = document.createElement('div')
      nuevoElemento.className = `dato-adicional-${datos.value} cargo`

      const textoNodo = document.createTextNode(`${datos.datoAdicional}`)
      nuevoElemento.appendChild(textoNodo)

      const containerCargo = document.querySelector(
        `.${datos.className?.split(' ')[0]}`
      )

      const datoAdicionalExiste = document.querySelector(
        `.dato-adicional-${datos.value}`
      )

      if (containerCargo && !datoAdicionalExiste) {
        containerCargo.appendChild(nuevoElemento)
      }
    }

    if (
      datos.color &&
      esEntidadTipoRegional &&
      datos.tipo !== tipoPermisosDocumentos.USUARIOS
    ) {
      const nuevoElemento = document.createElement('span')
      nuevoElemento.className = `regional-color-${datos.value}`
      nuevoElemento.style.marginLeft = '3px'
      nuevoElemento.style.marginRight = '7px'
      nuevoElemento.style.width = '10px'
      nuevoElemento.style.height = '10px'
      nuevoElemento.style.backgroundColor = datos.color
      nuevoElemento.style.display = 'inline-block'
      nuevoElemento.style.borderRadius = '50%'

      const containerCargo = document.querySelector(
        `.regional-${datos.value} .node-label`
      )
      const colorRegional = document.querySelector(
        `.regional-color-${datos.value}`
      )
      if (containerCargo && !colorRegional) {
        containerCargo.before(nuevoElemento)
      }
    }
    if (!datos?.children) return

    datos.children?.forEach((item: any) => {
      agregarClaseACargos(item)
    })
  }

  const encontrarItemSeleccionado = async (idItem: string) => {
    const encontrarItem = async (datos: permisosDocumentosCRUDType) => {
      if (!datos.children || datos.children.length === 0) return
      for (const item of datos.children) {
        if (item.value === idItem) {
          if (item.children) {
            agregarClaseACargos(item)
          }
        }

        // Llamar recursivamente a la función para procesar los hijos
        await encontrarItem(item)
      }
    }
    if (permisosAsignados) {
      if (permisosAsignados.value === idItem) {
        agregarClaseACargos(permisosAsignados)
        return
      }
      await encontrarItem(permisosAsignados)
    }
  }

  const asignarClasesACargosFuncionario = async () => {
    if (permisosAsignados) {
      await delay(100)
      agregarClaseACargos(permisosAsignados)
    }
  }

  const peticionObtenerGrupos = async (
    value: TipoPermisosDocumentosType,
    paginacionSelect?: number
  ) => {
    try {
      setLoadingSelect(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/permisos-documentos/lista-grupos/${value}`,
        params: {
          pagina: paginacionSelect ?? 1,
          ...(filtroNombre &&
            filtroNombre?.length > 0 && { filtro: filtroNombre }),
          ocultarPadre: true,
          estado: 'ACTIVO',
          ...(regionalSeleccionada && {
            idRegional: regionalSeleccionada?.id,
            regional: regionalSeleccionada?.id,
            usuario: filtroNombre,
          }),
          limite: LIMITE_DATOS_AUTOCOMPLETE,
        },
      })
      if (!paginacionSelect) {
        setDataGruposAsignar(respuesta?.datos?.filas || [])
        setTotal(respuesta?.datos?.total || 0)
        setPagina(1)
      } else {
        const datos = dataGruposAsignar
        datos.push(...(respuesta?.datos?.filas || []))
        setDataGruposAsignar(datos)
      }
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingSelect(false)
    }
  }

  const obtenerRegionalesPeticion = async (filtroNombre?: string) => {
    try {
      setLoadingSelectRegional(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/regional`,
        params: {
          ...(filtroNombre?.length == 0 ? {} : { filtro: filtroNombre }),
          estado: RegionalEstado.ACTIVO,
          limite: LIMITE_DATOS_AUTOCOMPLETE,
        },
      })
      setRegionalesData(respuesta.datos.filas)
    } catch (e) {
      imprimir(`Error al obtener regionales`, e)
    } finally {
    }
    setLoadingSelectRegional(false)
  }

  const permisosAsignadosPeticion = async () => {
    try {
      setLoadingPermisosAsignados(true)
      let params = {
        idOrigen: itemSeleccionado?.id,
        tipoOrigen: itemSeleccionado?.tipo,
      }
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/permisos-documentos`,
        tipo: 'get',
        params,
      })

      setPermisosAsignados(respuesta?.datos)
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingPermisosAsignados(false)
    }
  }

  const permisosAsignadosJSONPeticion = async () => {
    try {
      setLoadingPermisosAsignados(true)
      let params = {
        idOrigen: itemSeleccionado?.id,
        tipoOrigen: itemSeleccionado?.tipo,
      }
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/permisos-documentos/lista-permisos`,
        tipo: 'get',
        params,
      })

      setValue('permisosAsignar', respuesta?.datos)
      setValue('tipoDocumentos', respuesta?.datos[0]?.tipoDocumentos || [])
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingPermisosAsignados(false)
    }
  }

  const guardarPermisosDocumentosPeticion = async (
    datos: guardarPermisosDocumentos
  ) => {
    try {
      setLoadingPage(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/permisos-documentos`,
        tipo: 'post',
        body: datos,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingPage(false)
      buscarPermisosAsignados()
    }
  }

  const restablecerPermisosPeticion = async () => {
    try {
      setLoadingPage(true)
      await delay(1000)
      const params = {
        idOrigen: itemSeleccionado?.id,
        tipoOrigen: itemSeleccionado?.tipo,
      }
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/permisos-derivacion/restablecer`,
        tipo: 'patch',
        params,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      setPermisosAsignados(undefined)
      setValue('permisosAsignar', [])
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingPage(false)
    }
  }

  const abrirModalResumenPermisos = async () => {
    if (
      // (getValues('tipoAsignacion') ===
      //   tipoPermisosDerivacion.VENTANILLA_DIGITAL &&
      //   !itemSeleccionado &&
      //   esEntidadTipoRegional) ||
      getValues('tipoAsignacion') ===
        tipoPermisosDocumentos.GESTOR_CORRESPONDENCIA &&
      !itemSeleccionado &&
      esEntidadTipoRegional
    ) {
      Alerta({
        mensaje: `Debe seleccionar un/una ${removeUnderscore(
          getValues('tipoAsignacion')?.toLowerCase()
        )} para ver el resumen de sus permisos`,
        variant: 'error',
      })
      return
    }
    if (getValues('permisosAsignar')) {
      const datos = await marcarItemsSeleccionados(
        permisosAsignados as permisosDocumentosCRUDType
      )
      await delay(500)
      setPermisosAsignados(datos)
    }
    setModalResumen(true)
  }

  /* const abrirModalRestablecerPermisos = () => {
    setModalRestablecer(false)
  } */

  const abrirModalAsignarTipoDocumento = () => {
    setModalTipoDoc(true)
  }

  const cerrarModalTipoDoc = async () => {
    await delay(100)
    setModalTipoDoc(false)
  }
  const cerrarModalResumen = async () => {
    await delay(500)
    setModalResumen(false)
  }

  const marcarItemsSeleccionados = async (data: permisosDocumentosCRUDType) => {
    if (!data?.children || data?.children.length === 0) return
    const marcarItem = getValues('permisosAsignar').find(
      (x) => x.destino === data.value
    )
    if (marcarItem) {
      data.checked = true
    } else {
      data.checked = undefined
    }
    for (const item of data.children) {
      const marcarHijo = getValues('permisosAsignar').find(
        (x) => x.destino === item.value
      )

      if (marcarHijo) {
        item.checked = true
      } else {
        item.checked = undefined
      }
      // Llamar recursivamente a la función para procesar los hijos
      await marcarItemsSeleccionados(item)
    }
    return data
  }

  const cambioTipoAsignacion = useRef('')
  const verificarCambioTipoAsignacion = async (
    tipoAsignacion: TipoPermisosDocumentosType
  ) => {
    if (
      ((!itemSeleccionado &&
        getValues('tipoAsignacion') ===
          tipoPermisosDocumentos.VENTANILLA_DIGITAL) ||
        (!esEntidadTipoRegional &&
          getValues('tipoAsignacion') ===
            tipoPermisosDocumentos.GESTOR_CORRESPONDENCIA) ||
        (itemSeleccionado &&
          getValues('tipoAsignacion') !==
            tipoPermisosDocumentos.VENTANILLA_DIGITAL)) &&
      getValues('permisosAsignar') &&
      cambiosParaGuardar
    ) {
      const tipoAsignacionActual = getValues('tipoAsignacion')
      cambioTipoAsignacion.current = tipoAsignacion
      setMostrarAlertaCambioTipoAsignacion(true)
      setValue('tipoAsignacion', '')
      await delay(500)
      setValue('tipoAsignacion', tipoAsignacionActual)
      // modificamos el indice del tab
      const newTabIndex = optionsAsignarPermisos.findIndex(
        (x) => x.value === tipoAsignacionActual
      )
      setTabIndex(newTabIndex)
      return
    } else {
      cambiarTipoPermiso(tipoAsignacion)
    }
  }

  const cancelarAlertaCambioTipoAsignacion = async () => {
    if (getValues('permisosAsignar')) {
      await marcarItemsSeleccionados(
        permisosAsignados as permisosDocumentosCRUDType
      )
    }
    setMostrarAlertaCambioTipoAsignacion(false)
  }

  const aceptarAlertaCambioTipoAsignarion = async () => {
    setMostrarAlertaCambioTipoAsignacion(false)
    setValue('tipoAsignacion', '')
    await delay(500)
    setValue('tipoAsignacion', cambioTipoAsignacion.current)
    cambiarTipoPermiso(
      cambioTipoAsignacion.current as TipoPermisosDocumentosType
    )
  }

  const cancelarAlertaRestablecerPermisos = () => {
    setMostrarAlertaRestablecerPermisos(false)
  }

  const aceptarAlertaRestablecerPermisos = async () => {
    setMostrarAlertaRestablecerPermisos(false)
    await delay(500)
    await restablecerPermisosPeticion()
  }

  const cambiarTipoPermiso = (value: TipoPermisosDocumentosType) => {
    setDataGruposAsignar([])
    setItemSeleccionado(null)
    setValue('permisosAsignar', [])

    setPagina(1)
    setTotal(0)

    const newTabIndex = optionsAsignarPermisos.findIndex(
      (x) => x.value === value
    )
    setTabIndex(newTabIndex)

    setValue('tipoAsignacion', value)
    setValue('asignarA', null)

    actualizarLabelSelect(value)

    if (
      value === tipoPermisosDocumentos.VENTANILLA_DIGITAL ||
      (!esEntidadTipoRegional &&
        value === tipoPermisosDocumentos.GESTOR_CORRESPONDENCIA)
    ) {
      setMostrarPermisosAsignados(true)
      permisosAsignadosPeticion().finally()
      permisosAsignadosJSONPeticion().finally()
      return
    }
    setMostrarPermisosAsignados(false)
    setPermisosAsignados(undefined)
    if (
      (esEntidadTipoRegional && regionalSeleccionada) ||
      !esEntidadTipoRegional
    ) {
      peticionObtenerGrupos(value).finally()
    }
  }

  const onChange = (_currentNode: any, selectedNodes: any) => {
    const permisosAsignados2 = getValues('permisosAsignar')

    // Crear un mapa de los elementos en y para facilitar la búsqueda
    const mapSelecionados = new Map(
      selectedNodes.map((item: any) => [item.value, item])
    )

    // Añadir elementos de y que no estén en x
    mapSelecionados?.forEach((item: any) => {
      if (
        !permisosAsignados2.some(
          (permisoItem) => permisoItem.destino === item.value
        )
      ) {
        permisosAsignados2.push({
          destino: item.value,
          detallesPermiso: [],
          tipoDocumentos: [],
        })
      }
    })

    // Filtrar elementos de x que no están en y
    const nuevosPermisos = permisosAsignados2.filter((permisoItem) =>
      mapSelecionados.has(permisoItem.destino)
    )
    setValue('permisosAsignar', nuevosPermisos)
    if (!cambiosParaGuardar) {
      setCambiosParaGuardar(true)
      setModalTipoDoc(true)
    }
  }

  const guardarPermisosDocumentos = async () => {
    const asignarPermisosA = await validarSeleccion('para guardar sus permisos')

    const permisosAsignar = getValues('permisosAsignar')
    if (permisosAsignar) {
      const nuevosDatos = await marcarItemsSeleccionados(
        permisosAsignados as permisosDocumentosCRUDType
      )
      setPermisosAsignados(nuevosDatos)
    }
    if (
      permisosAsignar.length > 0 &&
      getValues('tipoDocumentos').length === 0
    ) {
      Alerta({ mensaje: 'Seleccione al menos una clasificación de documento' })
    } else {
      const body: guardarPermisosDocumentos = {
        origenId: asignarPermisosA?.valueItemSeleccionado
          ? asignarPermisosA?.valueItemSeleccionado
          : itemSeleccionado?.id || '',
        //@ts-ignore
        origenTipo:
          asignarPermisosA?.tipoItemSeleccionado ?? itemSeleccionado?.tipo,
        destino: permisosAsignar,
        tipoDocumentos: getValues('tipoDocumentos'),
      }
      guardarPermisosDocumentosPeticion(body).finally()
      setCambiosParaGuardar(false)
    }
  }

  const handleScroll = async () => {
    if (total > dataGruposAsignar.length && !loadingSelect) {
      setPagina(pagina + 1)
      await peticionObtenerGrupos(
        getValues('tipoAsignacion') as TipoPermisosDocumentosType,
        pagina + 1
      )
    }
  }

  const validarSeleccion = (mensajeError: string) => {
    const formValido = trigger(['permisosAsignar', 'asignarA'])
    if (
      !formValido ||
      (!itemSeleccionado &&
        !(
          getValues('tipoAsignacion') !==
            tipoPermisosDocumentos.GESTOR_CORRESPONDENCIA ||
          getValues('tipoAsignacion') !==
            tipoPermisosDocumentos.VENTANILLA_DIGITAL
        ))
    ) {
      Alerta({
        mensaje: `Debe seleccionar un ${getValues(
          'tipoAsignacion'
        )?.toLowerCase()} ${mensajeError}`,
        variant: 'error',
      })
      return
    }

    let valueItemSeleccionado = ''
    let tipoItemSeleccionado: tipoPermisosDocumentos | null = null

    if (
      !esEntidadTipoRegional &&
      getValues('tipoAsignacion') ===
        tipoPermisosDocumentos.GESTOR_CORRESPONDENCIA
    ) {
      valueItemSeleccionado = IDGestorCorrespondenciaCero
      tipoItemSeleccionado = tipoPermisosDocumentos.GESTOR_CORRESPONDENCIA
    } else if (
      getValues('tipoAsignacion') === tipoPermisosDocumentos.VENTANILLA_DIGITAL
    ) {
      valueItemSeleccionado = IDVentanillaDigital
      tipoItemSeleccionado = tipoPermisosDocumentos.VENTANILLA_DIGITAL
    }

    if (!itemSeleccionado && !tipoItemSeleccionado && !valueItemSeleccionado) {
      Alerta({
        mensaje: `Debe seleccionar un ${getValues(
          'tipoAsignacion'
        )?.toLowerCase()} y sus permisos`,
        variant: 'error',
      })
      return
    }

    return { valueItemSeleccionado, tipoItemSeleccionado }
  }

  // const mostrarAlertaRestablecerPermisos = async () => {
  //   await validarSeleccion('para restablecer sus permisos').finally()
  //   setMostrarAlertaRestablecerPermisos(true)
  // }

  const debouncedInputTreeSelect = useDebouncedCallback(() => {
    agregarClaseACargos(permisosAsignados as permisosDocumentosCRUDType)
  }, 500)

  const debouncedInputRegional = useDebouncedCallback(
    (filtroNombre: string) => {
      obtenerRegionalesPeticion(filtroNombre)
    },
    1000
  )
  const tituloUnidad = () => {
    let isUser = false
    const tipoUnidad = valueUnidad.charAt(valueUnidad.length - 1)

    if (tipoUnidad === 'F') {
      isUser = true
    }

    return (
      <>
        {isUser ? (
          <Typography component="span" variant="body1">
            Seleccione uno o varios documentos para compartir del usuario{' '}
            <Typography
              component="span"
              variant="body1"
              sx={{ fontWeight: 500 }}
            >
              {`"${label}"`}
            </Typography>
          </Typography>
        ) : (
          <Typography component="span" variant="body1">
            Seleccione uno o varios documentos para compartir de la unidad
            organizacional{' '}
            <Typography
              component="span"
              variant="body1"
              sx={{ fontWeight: 500 }}
            >
              {`"${label}"`}
            </Typography>
          </Typography>
        )}
      </>
    )
  }

  useEffect(() => {
    if (inputRef.current) {
      const inputElement = inputRef.current.querySelector('.search')
      if (inputElement) {
        inputElement.addEventListener('input', () => {
          debouncedInputTreeSelect()
        })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputRef.current])

  useEffect(() => {
    mostrarSelect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textoSelect])

  useEffect(() => {
    const fetchData = async () => {
      if (modalTipoDoc) {
        debouncedInputTreeSelect()
        if (getValues('permisosAsignar')) {
          const nuevosDatos = await marcarItemsSeleccionados(
            permisosAsignados as permisosDocumentosCRUDType
          )
          setPermisosAsignados(nuevosDatos)
        }
        setLoadingPermisosAsignados(false)
        setModalTipoDoc(false)
      }
    }

    fetchData().catch(() => {})

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingPermisosAsignados, cambiosParaGuardar])

  useEffect(() => {
    if (permisosAsignados) {
      asignarClasesACargosFuncionario().finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permisosAsignados])

  useEffect(() => {
    if (esEntidadTipoRegional) {
      obtenerRegionalesPeticion().finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (getValues('tipoAsignacion') && regionalSeleccionada) {
      peticionObtenerGrupos(
        getValues('tipoAsignacion') as TipoPermisosDocumentosType
      ).finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionalSeleccionada])

  useEffect(() => {
    if (getValues('tipoAsignacion')) {
      peticionObtenerGrupos(
        getValues('tipoAsignacion') as TipoPermisosDocumentosType
      ).finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroNombre])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaGuardar}
        titulo={<TooltipOverflow textVariant="h6" text={'Confirmación'} />}
        texto={`¿Estás seguro de modificar los permisos de Documentos para ${textoConfirmacion}?`}
      >
        <Button onClick={cancelarAlertaGuardar}>CANCELAR</Button>
        <Button onClick={aceptarAlertaGuardar}>SI, CONTINUAR</Button>
      </AlertDialog>

      <AlertDialog
        isOpen={modalRestablecer}
        titulo={<TooltipOverflow textVariant="h6" text={'Confirmación'} />}
        texto={`¿Estás seguro de RESTABLECER los permisos de Documentos?`}
      >
        <Button onClick={() => setModalRestablecer(false)}>CANCELAR</Button>
        <Button onClick={aceptarRestablecerPermisos}>SI, CONTINUAR</Button>
      </AlertDialog>
      <MainContainer>
        <title>{`Permisos de documentos - ${siteName()}`}</title>
        <TituloTabla
          tituloPrincipal={'Permisos de Documentos'}
          tituloSecundario={
            regionalSeleccionadaAdmin ? (
              <Dot
                label={regionalSeleccionadaAdmin.label}
                variant="regional"
                color={regionalSeleccionadaAdmin.metadata.color}
              />
            ) : (
              'Gestor de Permisos de documentos'
            )
          }
        />
        <Box p={2} />
        <CustomDialog
          isOpen={modalResumen}
          handleClose={cerrarModalResumen}
          title={'Resumen de los permisos de Documentos'}
          maxWidth={'md'}
        >
          <VistaModalResumenPermisos
            nombreItem={
              getValues('tipoAsignacion') ===
              tipoPermisosDocumentos.VENTANILLA_DIGITAL
                ? 'Ventanilla Digital'
                : itemSeleccionado?.nombre || ''
            }
            accionCancelar={cerrarModalResumen}
            permisos={permisosAsignados}
          />
        </CustomDialog>

        <Box p={2} />

        <CustomDialog
          isOpen={modalTipoDoc}
          handleClose={cerrarModalTipoDoc}
          title={'Configurar permisos por tipo de documento'}
          subtitle={''}
          icon={'topic'}
          maxWidth={'lg'}
          altoMaximo={xs ? false : true}
          fullScreen={xs ? true : false}
        >
          <Box p={2}>
            <AlertCustomV2 mensaje={tituloUnidad()} variant="info" />
          </Box>
          <VistaModalAsignarTiposDoc
            permisos={permisoSeleccionado}
            idUnidadSeleccionada={
              permisoSeleccionado.destino[2] === 'U'
                ? permisoSeleccionado.destino[0]
                : undefined
            }
            idUsuarioSeleccionado={
              permisoSeleccionado.destino[2] === 'F'
                ? permisoSeleccionado.destino[0]
                : undefined
            }
            seleccionados={(nuevo) => {
              const permisosActualizado = [...getValues('permisosAsignar')]
              const indice = permisosActualizado.findIndex(
                (permiso) => permiso.destino === nuevo.destino
              )
              if (indice !== -1) {
                // Si el destino ya existe, reemplaza el permiso existente con el nuevo
                permisosActualizado[indice] = nuevo
              } else {
                // Si el destino no existe, agrega el nuevo permiso a la lista
                permisosActualizado.push(nuevo)
              }
              setLoadingPermisosAsignados(true)
              setValue('permisosAsignar', permisosActualizado)
              setCambiosParaGuardar(true)
              //debouncedInputTreeSelect()
            }}
          />
        </CustomDialog>

        <AlertDialog
          isOpen={mostrarAlertaCambioTipoAsignacion}
          titulo={<TooltipOverflow textVariant="h6" text={'Alerta'} />}
          texto={`¿Está seguro de cambiar el tipo de asignación ? si no guardo los cambios estos se perderan, ¿Desea continuar?`}
        >
          <Button onClick={cancelarAlertaCambioTipoAsignacion}>Cancelar</Button>
          <Button onClick={aceptarAlertaCambioTipoAsignarion}>Aceptar</Button>
        </AlertDialog>

        <AlertDialog
          isOpen={alertaRestablecerPermisos}
          titulo={<TooltipOverflow textVariant="h6" text={'Alerta'} />}
          texto={`¿ Está seguro de restablecer los permisos para ${
            getValues('tipoAsignacion') ===
            tipoPermisosDocumentos.VENTANILLA_DIGITAL
              ? 'Ventanilla Digital'
              : !esEntidadTipoRegional &&
                  getValues('tipoAsignacion') ===
                    tipoPermisosDocumentos.GESTOR_CORRESPONDENCIA
                ? 'Gestor de correspondencia'
                : itemSeleccionado?.nombre
          } ? Esta acción no se podrá deshacer. ¿Desea continuar?`}
        >
          <Button onClick={cancelarAlertaRestablecerPermisos}>Cancelar</Button>
          <Button onClick={aceptarAlertaRestablecerPermisos}>Aceptar</Button>
        </AlertDialog>

        <Grid container spacing={2}>
          <Grid item xs={12} container justifyContent={'center'}>
            <Grid item md={2} implementation="css" smDown component={Hidden} />
            <Grid item xs={12} sm={12} md={8}>
              <Box
                width={'100%'}
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                mb={2}
              >
                <Tabs
                  value={tabIndex >= 0 ? tabIndex : false}
                  onChange={handleTabChange}
                  variant="scrollable"
                  scrollButtons
                  allowScrollButtonsMobile
                  aria-label="scrollable force tabs"
                >
                  {optionsAsignarPermisos.map((item, index) => (
                    <Tab
                      id={item.value}
                      key={index}
                      label={item.label}
                      icon={<Icono color="inherit">{item.icon}</Icono>}
                      sx={{
                        borderBottom: `2px solid ${theme.palette.background.default}`,
                        visibility: index === -1 ? 'hidden' : 'visible',
                        '&:hover':
                          tabIndex >= 0
                            ? undefined
                            : {
                                color: theme.palette.primary.main,
                                borderBottom: `2px solid ${theme.palette.primary.main}`,
                              },
                      }}
                    />
                  ))}
                </Tabs>
              </Box>
            </Grid>
            <Grid item md={2} implementation="css" smDown component={Hidden} />
          </Grid>
        </Grid>

        {tabIndex === -1 && (
          <>
            <Grid
              item
              xs={12}
              sx={{
                my: { xs: 1, sm: 1, md: 2, lg: 3 },
              }}
            >
              <Typography
                variant={'body2'}
                sx={{ fontWeight: 'normal', textTransform: 'none' }}
                align={'center'}
              >
                Selecciona una de las 2 opciones y personaliza los permisos de
                Documentos, entre los diferentes usuarios o unidades.
              </Typography>
            </Grid>
            <Box
              display={'flex'}
              justifyContent={'center'}
              alignItems={'center'}
            >
              <Card
                sx={{
                  backgroundColor: 'inherit',
                }}
              >
                <Image
                  src={`${Constantes.sitePath}/img/intercambio.png`}
                  alt={'Permisos de Documentos'}
                  width={sm || xs ? '250' : '530'}
                  height={sm || xs ? '250' : '530'}
                  style={{ objectFit: 'contain' }}
                />
              </Card>
            </Box>
          </>
        )}

        {(xs || sm) && (
          <>
            <Box height={'20px'} />
            <Divider />
          </>
        )}

        {mostrarSelect() && (
          <>
            <Box height={'20px'} />
            <Grid
              container
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
              spacing={2}
            >
              {esEntidadTipoRegional && !regionalSeleccionadaAdmin && (
                <Grid item xs={12} sm={12} md={5}>
                  <FormInputAutocomplete
                    id={'regional'}
                    control={control}
                    name="regional"
                    label={'Asignar permisos a:'}
                    loading={loadingSelectRegional}
                    searchIcon
                    selectOnFocus
                    newValues
                    variant="outlined"
                    bgcolor="background.paper"
                    forcePopupIcon
                    options={regionalesData?.map((item) => ({
                      key: item.id,
                      value: item.id,
                      label: item.nombre,
                    }))}
                    isOptionEqualToValue={(option, value) =>
                      option.value === value.value
                    }
                    rules={{
                      required: 'Este campo es requerido',
                    }}
                    onInputChange={(event, value) => {
                      setPagina(1)
                      setTotal(0)
                      if (event?.type === 'change') {
                        debouncedInputRegional(value)
                      }
                      if (event?.type === 'click' && value === '') {
                        setRegionalSeleccionada(null)
                        setValue('asignarA', null)
                        setDataGruposAsignar([])
                      }
                    }}
                    onChange={(keys: any) => {
                      setPagina(1)
                      setTotal(0)
                      if (keys?.value) {
                        const selectValue = keys.value
                        setRegionalSeleccionada({
                          id: selectValue,
                          nombre: keys.label,
                          region: '', // TODO:
                        })
                        setValue('asignarA', null)
                        setMostrarPermisosAsignados(false)
                        setItemSeleccionado(null)
                      } else {
                        setRegionalSeleccionada(null)
                        setItemSeleccionado(null)
                        setMostrarPermisosAsignados(false)
                        setValue('asignarA', null)
                        setDataGruposAsignar([])
                      }
                    }}
                    getOptionLabel={(option) => option.label}
                    renderOption={(option) => <>{option.label}</>}
                  />
                </Grid>
              )}
              <Grid
                item
                xs={12}
                sm={12}
                md={7}
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  alignItems: 'end',
                  justifyContent: 'flex-end',
                }}
              >
                <Box
                  sx={{
                    flexGrow: 1,
                    width: '100%',
                    // overflow: 'hidden',
                    // whiteSpace: 'nowrap',
                    //textOverflow: 'ellipsis',
                  }}
                >
                  <FormInputAutocomplete
                    id={'asignarA'}
                    control={control}
                    name="asignarA"
                    label={textoSelect}
                    nowrapLabel={true}
                    disabled={
                      !getValues('tipoAsignacion') ||
                      (esEntidadTipoRegional && !regionalSeleccionada) ||
                      loadingPage
                    }
                    onScrollEnd={handleScroll}
                    loading={loadingSelect}
                    loadingMoreOptions={loadingSelect}
                    searchIcon
                    selectOnFocus
                    newValues
                    variant="outlined"
                    bgcolor="background.paper"
                    forcePopupIcon
                    options={dataGruposAsignar?.map((item) => ({
                      key: item.id,
                      value: item.id,
                      label: item.nombre,
                    }))}
                    isOptionEqualToValue={(option, value) =>
                      option.value === value.value
                    }
                    rules={{
                      required: 'Este campo es requerido',
                    }}
                    onInputChange={(event, value) => {
                      if (event?.type === 'change') {
                        debouncedInputAsignacion(value)
                      }
                      if (event?.type === 'click' && value === '') {
                        debouncedInputAsignacion(value)
                      }
                    }}
                    onChange={(keys: any) => {
                      if (keys?.value) {
                        const selectValue = keys.value
                        setItemSeleccionado({
                          id: selectValue,
                          nombre: keys.label,
                          tipo: getValues(
                            'tipoAsignacion'
                          ) as tipoPermisosDocumentos,
                        })
                        setMostrarPermisosAsignados(false)
                      } else {
                        setItemSeleccionado(null)
                        setValue('asignarA', null)
                        setMostrarPermisosAsignados(false)
                      }
                    }}
                    getOptionLabel={(option) => option.label}
                    renderOption={(option) => <>{option.label}</>}
                  />
                </Box>
                <Box ml={'15px'} mb={'5px'} mt={{ xs: '10px', sm: '0px' }}>
                  <Button
                    disabled={
                      !getValues('tipoAsignacion') ||
                      !getValues('asignarA') ||
                      loadingPage
                    }
                    onClick={buscarPermisosAsignados}
                    type={'button'}
                    variant={'contained'}
                  >
                    Buscar
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </>
        )}

        <Box height={'30px'} />

        {mostrarPermisosAsignados && (
          <>
            <Grid container spacing={2}>
              <Grid
                item
                xs={12}
                sm={6}
                md={6}
                container
                justifyContent="flex-start"
              >
                <Typography variant={'body1'} sx={{ fontWeight: 'medium' }}>
                  Permisos {textoTituloPermisos}{' '}
                  {getValues('asignarA')?.label || ''}:
                </Typography>
              </Grid>
              <Grid
                item
                xs={12}
                sm={6}
                md={6}
                container
                alignItems={'center'}
                justifyContent="flex-end"
              >
                {xs || sm ? (
                  <>
                    <IconoTooltip
                      id={`resumen-permisos`}
                      titulo={'Resumen'}
                      color="primary"
                      icono={'list'}
                      name={'Ver resumen de permisos'}
                      accion={abrirModalResumenPermisos}
                    />
                  </>
                ) : (
                  <>
                    <Button
                      onClick={abrirModalResumenPermisos}
                      type={'button'}
                      variant={'text'}
                      size={'medium'}
                      startIcon={<Icono>list</Icono>}
                    >
                      {xs ? 'Resumen' : 'Ver resumen de permisos'}
                    </Button>
                  </>
                )}
                {xs || sm ? (
                  <>
                    <IconoTooltip
                      id={`resumen-permisos`}
                      titulo={'Resumen'}
                      color="primary"
                      icono={'restart_alt'}
                      name={'Restablecer permisos'}
                      accion={() => setModalRestablecer(true)}
                    />
                  </>
                ) : (
                  <>
                    <Button
                      onClick={() => setModalRestablecer(true)}
                      type={'button'}
                      variant={'outlined'}
                      size={'medium'}
                      startIcon={<Icono>restart_alt</Icono>}
                    >
                      {xs ? 'Restablecer' : 'Restablecer permisos'}
                    </Button>
                  </>
                )}
                <Button
                  variant={'contained'}
                  disabled={loadingPage}
                  type={'submit'}
                  size={'medium'}
                  onClick={async () => await editarModalGuardar()}
                  startIcon={<Icono color={'inherit'}>save</Icono>}
                  style={{ marginLeft: '8px' }}
                >
                  Guardar
                </Button>
              </Grid>
            </Grid>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                overflowX: 'auto',
                padding: {
                  lg: '0px 10px 0px 10px',
                },
                mb: { sx: -1, sm: -4 },
              }}
            >
              <Grid
                container
                justifyContent="center"
                alignItems="center"
                direction={'column'}
              >
                <Box
                  display="flex"
                  justifyContent={'center'}
                  alignItems="center"
                  flexDirection={'column'}
                >
                  <Box height={'20px'} />
                  <ProgresoLineal mostrar={loadingPage} />
                  {loadingPermisosAsignados ? (
                    <Box
                      display="flex"
                      justifyContent="center"
                      alignItems="center"
                    >
                      <CircularProgress />
                    </Box>
                  ) : (
                    <>
                      <Box width={'400px'}>
                        <FormInputDropdownMultiple
                          id={'tipoDocumentos'}
                          name="tipoDocumentos"
                          control={control}
                          variant="outlined"
                          bgcolor="background.paper"
                          label="Clasificación de Documentos"
                          options={clasificacion.map((c) => ({
                            key: c,
                            value: c,
                            label: c,
                          }))}
                        />
                      </Box>
                      <br />
                      <div ref={inputRef}>
                        <DropdownTreeSelect
                          texts={{
                            placeholder: 'Seleccionar',
                            noMatches: 'No se encontraron resultados',
                            label: 'Seleccionar',
                            labelRemove: 'Remover',
                            inlineSearchPlaceholder: 'Buscar...',
                          }}
                          clearSearchOnChange={false}
                          disablePoppingOnBackspace={true}
                          keepOpenOnSelect={true}
                          keepTreeOnSearch={true}
                          keepChildrenOnSearch={false}
                          mode={'multiSelect'}
                          onNodeToggle={(currentNode: any) => {
                            debouncedInputTreeSelect()
                            if (currentNode.expanded === true) {
                              encontrarItemSeleccionado(
                                currentNode.value
                              ).finally()
                            }
                          }}
                          readOnly={loadingPage}
                          showPartiallySelected={true}
                          showDropdown={'always'}
                          id={'permisosAsignados'}
                          inlineSearchInput={true}
                          data={permisosAsignados || []}
                          onChange={onChange}
                          className={`${themeMode === 'dark' ? 'tree-select-dark' : ''} custom-dropdown`}
                          //renderNode={renderNode}
                        />
                      </div>
                    </>
                  )}
                </Box>
              </Grid>
            </Box>
          </>
        )}
      </MainContainer>
    </>
  )
}
