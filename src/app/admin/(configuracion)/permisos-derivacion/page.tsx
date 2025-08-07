'use client'
import React, { useEffect, useRef, useState } from 'react'
import { MainContainer } from '@/components/containers'
import { delay, InterpreteMensajes, siteName } from '@/utils'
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
import { optionType } from '@/components/form'
import { useForm } from 'react-hook-form'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { useDebouncedCallback } from 'use-debounce'
import { useAuth } from '@/context/AuthProvider'
import { Icono } from '@/components/Icono'
import { useThemeContext } from '@/themes/ThemeRegistry'
import {
  guardarPermisosDerivacion,
  permisosDerivacionCRUDType,
  tipoPermisosDerivacion,
} from './types/permisosDerivacionType'
import { useAlerts, useSession } from '@/hooks'
import {
  Constantes,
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

export type TipoPermisosDerivacionType =
  | 'UNIDAD'
  | 'CARGO'
  | 'VENTANILLA'
  | 'GESTOR_CORRESPONDENCIA'
  | 'VENTANILLA_DIGITAL'

const optionsAsignarPermisos = [
  {
    value: tipoPermisosDerivacion.UNIDAD,
    label: 'Unidades',
    icon: 'corporate_fare',
  },
  {
    value: tipoPermisosDerivacion.CARGO,
    label: 'Usuarios',
    icon: 'group',
  },
  {
    value: tipoPermisosDerivacion.VENTANILLA,
    label: 'Ventanillas',
    icon: 'markunread_mailbox',
  },
  {
    value: tipoPermisosDerivacion.GESTOR_CORRESPONDENCIA,
    label: 'Gestor',
    icon: 'inbox_customize',
  },
  {
    value: tipoPermisosDerivacion.VENTANILLA_DIGITAL,
    label: 'Ventanilla digital',
    icon: 'contact_mail',
  },
]

export type PermisosDerivacionCRUDType = {
  tipoAsignacion: string
  asignarA: null | optionType
  permisosAsignar: string
  regional: string
}

export default function PermisosDerivacionPage() {
  const { control, setValue, getValues, trigger } =
    useForm<PermisosDerivacionCRUDType>({
      defaultValues: {
        tipoAsignacion: '',
        asignarA: null,
        permisosAsignar: '',
        regional: '',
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

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  const [textoSelect, setTextoSelect] = useState<string>('')
  const [textoConfirmacion, setTextoConfirmacion] = useState<string>('')

  const [textoTituloPermisos, setTextoTituloPermisos] = useState<string>('')

  const [modalResumen, setModalResumen] = useState<boolean>(false)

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
  const [totalDatosRegionales, setTotalDatosRegionales] = useState<number>(0)
  const [totalDatosGrupo, setTotalDatosGrupo] = useState<number>(0)
  const [reejecutarClases, setReejecutarClases] = useState<boolean>(false)
  const intervaloRef = useRef<NodeJS.Timeout | null>(null)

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
    useState<permisosDerivacionCRUDType>()

  const [loadingPage, setLoadingPage] = useState<boolean>(false)

  const [itemSeleccionado, setItemSeleccionado] = useState<{
    id: string
    nombre: string
    tipo: tipoPermisosDerivacion
  } | null>(null)

  const [filtroNombre, setFiltroNombre] = useState<string>('')

  const debouncedInputAsignacion = useDebouncedCallback((filtro: string) => {
    setFiltroNombre(filtro)
  }, 800)

  const [tabIndex, setTabIndex] = useState<number>(-1)
  const [mostrarAlertaGuardar, setMostrarAlertaGuardar] = useState(false)

  const handleTabChange = (
    event: React.SyntheticEvent,
    newTabIndex: number
  ) => {
    const permisoSeleccionado = optionsAsignarPermisos[newTabIndex]
    setFiltroNombre('')
    verificarCambioTipoAsignacion(permisoSeleccionado.value).finally()
  }

  const editarModalGuardar = async () => {
    const data = permisosAsignados as permisosDerivacionCRUDType
    const datos = getValues('permisosAsignar')
      ? await marcarItemsSeleccionados(data)
      : await desmarcarItemsSeleccionados(data)
    setPermisosAsignados(datos)
    setMostrarAlertaGuardar(true) // para mostrar alerta
  }

  const cancelarAlertaGuardar = async () => {
    setMostrarAlertaGuardar(false)
    await delay(500) // para no mostrar undefined mientras el modal se cierra
  }

  /// Método que oculta la alerta de cambio de estado y procede
  const aceptarAlertaGuardar = () => {
    setMostrarAlertaGuardar(false)
    guardarPermisosDerivacion()
  }

  const actualizarLabelSelect = (value: TipoPermisosDerivacionType) => {
    const tipoPermisosTexto: Record<TipoPermisosDerivacionType, string> = {
      UNIDAD: 'Buscar unidad organizacional por nombre',
      CARGO: 'Buscar usuario',
      VENTANILLA: 'Buscar ventanilla por nombre',
      GESTOR_CORRESPONDENCIA: 'Buscar gestor de correspondencia',
      VENTANILLA_DIGITAL: 'Buscar ventanilla digital por nombre',
    }
    setTextoSelect(tipoPermisosTexto[value] || '')

    const textoTituloPermisos: Record<TipoPermisosDerivacionType, string> = {
      UNIDAD: 'asignados a la unidad organizacional',
      CARGO: 'asignados al usuario',
      VENTANILLA: 'asignados a la ventanilla',
      GESTOR_CORRESPONDENCIA: 'asignados al gestor de correspondencia',
      VENTANILLA_DIGITAL: 'asignados a la ventanilla digital',
    }
    setTextoTituloPermisos(textoTituloPermisos[value] || '')

    const textoTituloConfirmacion: Record<TipoPermisosDerivacionType, string> =
      {
        UNIDAD: ' esta unidad organizacional',
        CARGO: '  el usuario seleccionado',
        VENTANILLA: ' la ventanilla seleccionada',
        GESTOR_CORRESPONDENCIA: ' el gestor de correspondencia seleccionado',
        VENTANILLA_DIGITAL: ' la ventanilla digital',
      }
    setTextoConfirmacion(textoTituloConfirmacion[value] || '')
  }

  const mostrarSelect = () => {
    return !(
      getValues('tipoAsignacion') ===
        tipoPermisosDerivacion.VENTANILLA_DIGITAL ||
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
  }

  const agregarClaseACargos = (datos: permisosDerivacionCRUDType) => {
    if (!datos.children || datos.children.length === 0) return

    datos.children.forEach((item: any) => {
      if (item.datoAdicional) {
        const nuevoElemento = document.createElement('div')
        nuevoElemento.className = `dato-adicional-${item.value} cargo`

        const textoNodo = document.createTextNode(`${item.datoAdicional}`)
        nuevoElemento.appendChild(textoNodo)

        const containerCargo = document.querySelector(
          `.${item.className?.split(' ')[0]}`
        )

        const datoAdicionalExiste = document.querySelector(
          `.dato-adicional-${item.value}`
        )

        if (containerCargo && !datoAdicionalExiste) {
          containerCargo.appendChild(nuevoElemento)
        }
      }

      if (
        item.color &&
        esEntidadTipoRegional &&
        item.tipo !== tipoPermisosDerivacion.CARGO
      ) {
        const nuevoElemento = document.createElement('span')
        nuevoElemento.className = `regional-color-${item.value}`
        nuevoElemento.style.marginLeft = '3px'
        nuevoElemento.style.marginRight = '7px'
        nuevoElemento.style.width = '10px'
        nuevoElemento.style.height = '10px'
        nuevoElemento.style.backgroundColor = item.color
        nuevoElemento.style.display = 'inline-block'
        nuevoElemento.style.borderRadius = '50%'

        const containerCargo = document.querySelector(
          `.regional-${item.value} .node-label`
        ) as HTMLElement
        const colorRegional = document.querySelector(
          `.regional-color-${item.value}`
        )
        if (containerCargo && !colorRegional) {
          containerCargo.before(nuevoElemento)
        }
      }

      // Llamar recursivamente a la función para procesar los hijos
      agregarClaseACargos(item)
    })
  }

  const encontrarItemSeleccionado = async (idItem: string) => {
    const encontrarItem = async (datos: permisosDerivacionCRUDType) => {
      if (!datos.children || datos.children.length === 0) return
      for (const item of datos.children) {
        if (item.value === idItem) {
          if (item.children) {
            await delay(10)
            agregarClaseACargos(item)
          }
        }

        // Llamar recursivamente a la función para procesar los hijos
        await encontrarItem(item)
      }
    }
    if (permisosAsignados) {
      if (permisosAsignados.value === idItem) {
        await delay(100)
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
    value: TipoPermisosDerivacionType,
    paginacionSelect?: number
  ) => {
    try {
      setLoadingSelect(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/permisos-derivacion/lista-grupos/${value}`,
        params: {
          pagina: paginacionSelect ?? 1,
          ...(filtroNombre &&
            filtroNombre?.length > 0 && { filtro: filtroNombre }),
          ocultarPadre: true,
          estado: 'ACTIVO',
          ...(regionalSeleccionada && {
            idRegional: regionalSeleccionada?.id,
          }),
          ...(getValues('tipoAsignacion') ===
            tipoPermisosDerivacion.VENTANILLA && {
            excluirVentanillaDigital: true,
          }),
          limite: LIMITE_DATOS_AUTOCOMPLETE,
        },
      })
      if (!filtroNombre) setTotalDatosGrupo(respuesta?.datos?.total || 0)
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
      if (!filtroNombre) setTotalDatosRegionales(respuesta.datos.total)
    } catch (e) {
      imprimir(`Error al obtener regionales`, e)
    } finally {
    }
    setLoadingSelectRegional(false)
  }

  const permisosAsignadosPeticion = async () => {
    try {
      setLoadingPermisosAsignados(true)
      await delay(1000)
      let params = {
        idOrigen: itemSeleccionado?.id,
        tipoOrigen: itemSeleccionado?.tipo,
      }

      // Caso VENTANILLA DIGITAL: Solo existe una ventanilla digital, por lo tanto solo se necesita enviar el tipo de Permiso
      if (
        getValues('tipoAsignacion') ===
        tipoPermisosDerivacion.VENTANILLA_DIGITAL
      ) {
        params = {
          idOrigen: undefined,
          tipoOrigen: tipoPermisosDerivacion.VENTANILLA_DIGITAL,
        }
      }

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/permisos-derivacion`,
        tipo: 'get',
        params,
      })
      setPermisosAsignados(respuesta?.datos)
      setValue('permisosAsignar', '')
      if (respuesta?.datos) {
        const data = respuesta?.datos as permisosDerivacionCRUDType
        const valoresMarcados = obtenerValoresMarcados(data)
        setValue('permisosAsignar', valoresMarcados)
      }
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingPermisosAsignados(false)
    }
  }

  const guardarPermisosDerivacionPeticion = async (
    datos: guardarPermisosDerivacion
  ) => {
    try {
      setLoadingPage(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/permisos-derivacion`,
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
      setValue('permisosAsignar', '')
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingPage(false)
    }
  }

  const abrirModalResumenPermisos = async () => {
    const data = permisosAsignados as permisosDerivacionCRUDType
    const datos = getValues('permisosAsignar')
      ? await marcarItemsSeleccionados(data)
      : await desmarcarItemsSeleccionados(data)

    setPermisosAsignados(datos)
    setModalResumen(true)
  }

  const cerrarModalResumen = async () => {
    await delay(500)
    setModalResumen(false)
  }

  const marcarItemsSeleccionados = async (data: permisosDerivacionCRUDType) => {
    if (!data.children || data.children.length === 0) return

    const marcarItem = getValues('permisosAsignar')
      .split(', ')
      .find((x) => x === data.value)

    if (marcarItem) {
      data.checked = true
    } else {
      data.checked = undefined
    }

    // Función para marcar todos los hijos si el padre está marcado
    const marcarTodosLosHijos = (
      nodo: permisosDerivacionCRUDType,
      estado: boolean | undefined
    ) => {
      if (nodo.children && nodo.children.length > 0) {
        nodo.children.forEach((child) => {
          child.checked = estado
          marcarTodosLosHijos(child, estado)
        })
      }
    }

    // Si el padre está marcado, marcar todos los hijos
    if (data.checked === true) {
      marcarTodosLosHijos(data, true)
    } else {
      for (const item of data.children) {
        const marcarHijo = getValues('permisosAsignar')
          .split(', ')
          .find((x) => x === item.value)

        if (marcarHijo) {
          item.checked = true
        } else {
          item.checked = undefined
        }
        // Llamar recursivamente a la función para procesar los hijos
        await marcarItemsSeleccionados(item)
      }
    }

    return data
  }

  const desmarcarItemsSeleccionados = async (
    data: permisosDerivacionCRUDType
  ): Promise<permisosDerivacionCRUDType | undefined> => {
    if (!data.children || data.children.length === 0) return

    // Marcar el item principal como false
    data.checked = false

    // Iterar sobre los hijos y marcar cada uno como false
    for (const item of data.children) {
      item.checked = false
      // Llamar recursivamente a la función para procesar los hijos
      await desmarcarItemsSeleccionados(item)
    }

    return data
  }

  const obtenerValoresMarcados = (data: permisosDerivacionCRUDType): string => {
    let valoresMarcados: string[] = []
    if (data.checked === true) {
      valoresMarcados.push(data.value)
    }

    const recorrerDatos = (item: permisosDerivacionCRUDType) => {
      if (item.checked === true) {
        valoresMarcados.push(item.value)
      }
      if (item.children && item.children.length > 0) {
        item.children.forEach((child) => recorrerDatos(child))
      }
    }
    recorrerDatos(data)

    return valoresMarcados.join(', ')
  }

  const cambioTipoAsignacion = useRef('')
  const verificarCambioTipoAsignacion = async (
    tipoAsignacion: TipoPermisosDerivacionType
  ) => {
    if (
      ((!itemSeleccionado &&
        getValues('tipoAsignacion') ===
          tipoPermisosDerivacion.VENTANILLA_DIGITAL) ||
        (itemSeleccionado &&
          getValues('tipoAsignacion') !==
            tipoPermisosDerivacion.VENTANILLA_DIGITAL)) &&
      getValues('permisosAsignar')
    ) {
      const tipoAsignacionActual = getValues('tipoAsignacion')
      cambioTipoAsignacion.current = tipoAsignacion
      setMostrarAlertaCambioTipoAsignacion(true)
      setValue('tipoAsignacion', '')
      setFiltroNombre('')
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
        permisosAsignados as permisosDerivacionCRUDType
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
      cambioTipoAsignacion.current as TipoPermisosDerivacionType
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

  const cambiarTipoPermiso = (value: TipoPermisosDerivacionType) => {
    setDataGruposAsignar([])
    setTotalDatosGrupo(0)
    setItemSeleccionado(null)
    setValue('permisosAsignar', '')

    setPagina(1)
    setTotal(0)

    const newTabIndex = optionsAsignarPermisos.findIndex(
      (x) => x.value === value
    )
    setTabIndex(newTabIndex)

    setValue('tipoAsignacion', value)
    setValue('asignarA', null)

    actualizarLabelSelect(value)

    if (value === tipoPermisosDerivacion.VENTANILLA_DIGITAL) {
      setMostrarPermisosAsignados(true)
      permisosAsignadosPeticion().finally()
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

  let permisosSeleccionados: string = ''
  const onChange = (_currentNode: any, selectedNodes: any) => {
    permisosSeleccionados = selectedNodes.map((x: any) => x.value).join(', ')
    setValue('permisosAsignar', permisosSeleccionados)
    asignarClasesACargosFuncionario()
  }

  const guardarPermisosDerivacion = async () => {
    const asignarPermisosA = await validarSeleccion('para guardar sus permisos')

    if (getValues('permisosAsignar')) {
      const nuevosDatos = await marcarItemsSeleccionados(
        permisosAsignados as permisosDerivacionCRUDType
      )
      setPermisosAsignados(nuevosDatos)
    }

    const body: guardarPermisosDerivacion = {
      origenId: asignarPermisosA?.valueItemSeleccionado
        ? asignarPermisosA?.valueItemSeleccionado
        : itemSeleccionado?.id || '',
      //@ts-ignore
      origenTipo:
        asignarPermisosA?.tipoItemSeleccionado ?? itemSeleccionado?.tipo,
      destino: getValues('permisosAsignar').split(', '),
    }
    guardarPermisosDerivacionPeticion(body).finally()
  }

  const handleScroll = async () => {
    if (total > dataGruposAsignar.length && !loadingSelect) {
      setPagina(pagina + 1)
      await peticionObtenerGrupos(
        getValues('tipoAsignacion') as TipoPermisosDerivacionType,
        pagina + 1
      )
    }
  }

  const validarSeleccion = (mensajeError: string) => {
    const formValido = trigger(['permisosAsignar', 'asignarA'])

    const msjError = `Debe seleccionar un ${getValues(
      'tipoAsignacion'
    )?.toLowerCase()} ${mensajeError}`

    if (!formValido) {
      Alerta({
        mensaje: msjError,
        variant: 'error',
      })
      return
    }

    if (
      !itemSeleccionado &&
      getValues('tipoAsignacion') !== tipoPermisosDerivacion.VENTANILLA_DIGITAL
    ) {
      Alerta({
        mensaje: msjError,
        variant: 'error',
      })
      return
    }

    let valueItemSeleccionado = ''
    let tipoItemSeleccionado: tipoPermisosDerivacion | null = null

    if (
      getValues('tipoAsignacion') === tipoPermisosDerivacion.VENTANILLA_DIGITAL
    ) {
      valueItemSeleccionado = IDVentanillaDigital
      tipoItemSeleccionado = tipoPermisosDerivacion.VENTANILLA_DIGITAL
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

  const debouncedInputRegional = useDebouncedCallback(
    (filtroNombre: string) => {
      obtenerRegionalesPeticion(filtroNombre)
    },
    1000
  )

  useEffect(() => {
    mostrarSelect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textoSelect])

  useEffect(() => {
    if (permisosAsignados) {
      asignarClasesACargosFuncionario().finally(() => setReejecutarClases(true))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permisosAsignados])

  useEffect(() => {
    if (!reejecutarClases) {
      if (intervaloRef.current) {
        clearInterval(intervaloRef.current)
        intervaloRef.current = null
      }
      return // Salimos si no necesitamos ejecutar el intervalo
    }

    // si ya hay un intervalo activo, no hacemos nada
    if (intervaloRef.current) return

    let contador = 0
    intervaloRef.current = setInterval(() => {
      asignarClasesACargosFuncionario()
      contador += 1 // Incrementamos el contador en cada iteración

      // Si hemos alcanzado el número de iteraciones deseado, detenemos el intervalo
      if (contador >= 30) {
        clearInterval(intervaloRef.current as NodeJS.Timeout)
        intervaloRef.current = null
        setReejecutarClases(false)
      }
    }, 500) // El intervalo sigue ejecutándose cada 500ms

    // Limpiar el intervalo cuando el componente se desmonte o reejecutarClases cambie
    return () => {
      if (intervaloRef.current) {
        clearInterval(intervaloRef.current)
        intervaloRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reejecutarClases])

  useEffect(() => {
    if (esEntidadTipoRegional) {
      obtenerRegionalesPeticion().finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (getValues('tipoAsignacion') && regionalSeleccionada) {
      peticionObtenerGrupos(
        getValues('tipoAsignacion') as TipoPermisosDerivacionType
      ).finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionalSeleccionada])

  useEffect(() => {
    if (getValues('tipoAsignacion')) {
      peticionObtenerGrupos(
        getValues('tipoAsignacion') as TipoPermisosDerivacionType
      ).finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroNombre])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaGuardar}
        titulo={<TooltipOverflow textVariant="h6" text={'Confirmación'} />}
        texto={`¿Estás seguro de modificar los permisos de derivación para ${textoConfirmacion}?`}
      >
        <Button onClick={cancelarAlertaGuardar}>CANCELAR</Button>
        <Button onClick={aceptarAlertaGuardar}>SI, CONTINUAR</Button>
      </AlertDialog>
      <MainContainer>
        <title>{`Permisos de derivación - ${siteName()}`}</title>
        <TituloTabla
          tituloPrincipal={'Permisos de derivación'}
          tituloSecundario={
            regionalSeleccionadaAdmin ? (
              <Dot
                label={regionalSeleccionadaAdmin.label}
                variant="regional"
                color={regionalSeleccionadaAdmin.metadata.color}
              />
            ) : (
              'Gestor de Permisos de Derivación'
            )
          }
        />
        <Box p={2} />
        <CustomDialog
          isOpen={modalResumen}
          handleClose={cerrarModalResumen}
          title={'Resumen de los permisos de derivación'}
          maxWidth={'md'}
        >
          <VistaModalResumenPermisos
            nombreItem={
              getValues('tipoAsignacion') ===
              tipoPermisosDerivacion.VENTANILLA_DIGITAL
                ? 'Ventanilla Digital'
                : itemSeleccionado?.nombre || ''
            }
            accionCancelar={cerrarModalResumen}
            permisos={permisosAsignados}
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
            tipoPermisosDerivacion.VENTANILLA_DIGITAL
              ? 'Ventanilla Digital'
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
                Selecciona una de las cinco opciones y personaliza los permisos
                de derivación, comunicación y envío de correspondencia entre los
                diferentes objetos.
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
                  alt={'Permisos de Derivación'}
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
                    label={'Seleccionar regional:'}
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
                        setTotalDatosGrupo(0)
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
                        setTotalDatosGrupo(0)
                      }
                    }}
                    getOptionLabel={(option) => option.label}
                    renderOption={(option) => <>{option.label}</>}
                    totalDatos={totalDatosRegionales}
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
                          ) as tipoPermisosDerivacion,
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
                    totalDatos={totalDatosGrupo}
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
                <Button
                  variant={'contained'}
                  disabled={loadingPage}
                  type={'submit'}
                  size={'medium'}
                  onClick={editarModalGuardar}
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
                    <DropdownTreeSelect
                      texts={{
                        placeholder: 'Seleccionar',
                        noMatches: 'No se encontraron resultados',
                        label: 'Seleccionar',
                        labelRemove: 'Remover',
                        inlineSearchPlaceholder: 'Buscar...',
                      }}
                      clearSearchOnChange={true}
                      disablePoppingOnBackspace={true}
                      keepOpenOnSelect={true}
                      keepTreeOnSearch={true} // en la búsqueda el árbol sigue abierto
                      keepChildrenOnSearch={false} // Un booleano que indica si los nodos secundarios deben mantenerse visibles cuando se realiza una búsqueda.
                      mode={'multiSelect'}
                      searchPredicate={(node: any, searchValue: any) => {
                        const nodoBusqueda =
                          node.label
                            .toLowerCase()
                            .indexOf(searchValue.toLowerCase()) !== -1 ||
                          node.datoAdicional
                            ?.toLowerCase()
                            .includes(searchValue.toLowerCase())
                        if (nodoBusqueda) asignarClasesACargosFuncionario()
                        return nodoBusqueda
                      }}
                      onNodeToggle={(currentNode: any) => {
                        if (currentNode.expanded === true) {
                          encontrarItemSeleccionado(currentNode.value).finally()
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
                    />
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
