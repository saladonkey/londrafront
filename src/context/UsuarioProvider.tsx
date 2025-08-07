'use client'
import {
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useState,
} from 'react'
import { TableModel as TableModelCargo } from '@/app/admin/(administracion)/usuarios/[id]/componentes/TablaAsignacionCargos'
import { useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import dayjs from 'dayjs'
import {
  armarCargos,
  armarComisiones,
  armarDatosContacto,
  armarDatosCuenta,
  armarDatosPersonales,
  armarDatosUsuarioPorDefecto,
  armarRoles,
} from './UsuarioProvider.util'
import { FormModel as FormModelDatosPersonales } from '@/app/admin/(administracion)/usuarios/[id]/componentes/FormDatosPersonales'
import { FormModel as FormModelDatosCuenta } from '@/app/admin/(administracion)/usuarios/[id]/componentes/FormDatosCuenta'
import { FormModel as FormModelDatosContacto } from '@/app/admin/(administracion)/usuarios/[id]/componentes/FormDatosContacto'
import { TableModel as TableModelComision } from '@/app/admin/(administracion)/usuarios/[id]/componentes/TablaAsignacionComisiones'
import { TableModel as TableModelRol } from '@/app/admin/(administracion)/usuarios/[id]/componentes/TablaAsignacionRoles'
import { InfoUsuario } from '@/app/admin/(administracion)/usuarios/types/infoUsuarioTypes'
import { optionType } from '@/components/form'

export type optionTypeRegional = optionType & {
  metadata: { color: string }
}

export type DocInterinoItem = {
  id: string
  cite: string
  asunto: string
}

export type ParamsVerificaUsuario = {
  tipoDocumento: string
  nroDocumento: string
  fechaNacimiento: string | null
}

interface UIContextType {
  copiaDatosCuenta?: FormModelDatosCuenta
  copiaDatosPersonales?: FormModelDatosPersonales
  copiaDatosContacto?: FormModelDatosContacto
  copiaCargos: TableModelCargo[]
  copiaComisiones: TableModelComision[]
  copiaRoles: TableModelRol[]
  regional: optionTypeRegional | null
  cargoTitular: optionType | null
  procesandoAccion: boolean
  cargandoDatos: boolean
  consultaDatosUsuario: (opt: { idUsuario?: string }) => void
  accionCrearUsuario: (
    data: FormModelDatosPersonales
  ) => Promise<{ success: boolean; id?: string }>
  accionModificarUsuario: (data: FormModelDatosPersonales) => Promise<{
    success: boolean
  }>
  accionModificarContacto: (
    data: FormModelDatosContacto
  ) => Promise<{ success: boolean }>
  accionAsignarNuevoCargo: (
    idUsuario: string,
    usuarioCargo: TableModelCargo
  ) => Promise<{
    success: boolean
    id?: string
  }>
  accionModificarAsignacionCargo: (
    idUsuario: string,
    usuarioCargo: TableModelCargo
  ) => Promise<{ success: boolean }>
  accionEliminarAsignacionCargo: (
    idUsuario: string,
    usuarioCargo: TableModelCargo
  ) => Promise<{ success: boolean }>
  accionFinalizarAsignacionCargo: (
    idUsuario: string,
    usuarioCargo: TableModelCargo
  ) => Promise<{ success: boolean }>
  consultaVerificarCiteDocumento: (
    citeLabel: string
  ) => Promise<{ success: boolean; docInterino?: DocInterinoItem }>
  accionAsignarNuevaComision: (
    idUsuario: string,
    usuarioCargo: TableModelComision
  ) => Promise<{
    success: boolean
    id?: string
  }>
  accionModificarAsignacionComision: (
    idUsuario: string,
    usuarioCargo: TableModelComision
  ) => Promise<{ success: boolean }>
  accionEliminarAsignacionComision: (
    idUsuario: string,
    usuarioCargo: TableModelComision
  ) => Promise<{ success: boolean }>
  accionFinalizarAsignacionComision: (
    idUsuario: string,
    usuarioCargo: TableModelComision
  ) => Promise<{ success: boolean }>
  accionAsignarNuevoRol: (
    idUsuario: string,
    row: TableModelRol
  ) => Promise<{ success: boolean }>
  accionEliminarAsignacionRol: (
    idUsuario: string,
    row: TableModelRol
  ) => Promise<{
    success: boolean
  }>
  consultaRegionalesDisponibles: (
    valorPorDefecto?: optionTypeRegional[]
  ) => Promise<optionTypeRegional[]>
  consultaRolesDisponibles: (idUsuario: string) => Promise<optionType[]>
  consultaCargosDisponiblesParaAsigarFuncionario: (
    idUsuario: string,
    idRegional: string,
    tipoAsignacion: 'TITULAR' | 'INTERINO'
  ) => Promise<optionType[]>
  consultaCargosDisponiblesParaAsignarSecretario: (
    idUsuario: string
  ) => Promise<optionType[]>
  consultaOrganismosDisponiblesParaAsignarComision: (
    idUsuario: string,
    idRegional: string
  ) => Promise<optionType[]>
  consultaVentanillasDisponibles: (idUsuario: string) => Promise<optionType[]>
  consultaGestoresDisponibles: (
    idUsuario: string,
    gestorSalida: boolean
  ) => Promise<optionType[]>
  organismoOptionList: optionType[]
  regionalOptionList: optionTypeRegional[]
  cargoOptionList: optionType[]
  rolOptionList: optionType[]
  ventanillaOptionList: optionType[]
  gestorOptionList: optionType[]
  editando: boolean
  activarEdicion: () => void
  desactivarEdicion: () => void
  accionActivarUsuario: (
    idUsuario: string,
    justificacion: string
  ) => Promise<{ success: boolean }>
  accionInactivarUsuario: (
    idUsuario: string,
    justificacion: string
  ) => Promise<{ success: boolean }>
  accionDarBajaUsuario: (
    idUsuario: string,
    justificacion: string
  ) => Promise<{ success: boolean }>
  accionHabilitarRolCiudadano: () => Promise<{ success: boolean }>
  infoUsuario: InfoUsuario | null
}

const UIContext = createContext<UIContextType>({} as UIContextType)
const useUsuario = () => useContext(UIContext)

const UsuarioProvider: FC<PropsWithChildren<any>> = ({ children }) => {
  const { sesionPeticionDatos } = useSession()

  const [infoUsuario, setInfoUsuario] = useState<InfoUsuario | null>(null)
  const [copiaDatosPersonales, setCopiaDatosPersonales] =
    useState<FormModelDatosPersonales>()
  const [copiaDatosContacto, setCopiaDatosContacto] =
    useState<FormModelDatosContacto>()
  const [copiaDatosCuenta, setCopiaDatosCuenta] =
    useState<FormModelDatosCuenta>()
  const [copiaCargos, setCopiaCargos] = useState<TableModelCargo[]>([])
  const [copiaRoles, setCopiaRoles] = useState<TableModelRol[]>([])
  const [copiaComisiones, setCopiaComisiones] = useState<TableModelComision[]>(
    []
  )

  const [regional, setRegional] = useState<optionTypeRegional | null>(null)
  const [cargoTitular, setCargoTitular] = useState<optionType | null>(null)
  const [organismoOptionList, setOrganismoOptionList] = useState<optionType[]>(
    []
  )
  const [regionalOptionList, setRegionalOptionList] = useState<
    optionTypeRegional[]
  >([])
  const [cargoOptionList, setCargoOptionList] = useState<optionType[]>([])
  const [gestorOptionList, setGestorOptionList] = useState<optionType[]>([])
  const [rolOptionList, setRolOptionList] = useState<optionType[]>([])
  const [ventanillaOptionList, setVentanillaOptionList] = useState<
    optionType[]
  >([])

  const [editando, setEditando] = useState(false)
  const [procesandoAccion, setProcesandoAccion] = useState(false)
  const [cargandoDatos, setCargandoDatos] = useState(false)

  const consultaDatosUsuario = async (opt: { idUsuario?: string }) => {
    const idUsuario = opt.idUsuario

    // CARGANDO DATOS PARA NUEVO USUARIO
    if (!idUsuario) {
      const datos = armarDatosUsuarioPorDefecto()
      setCopiaDatosCuenta(armarDatosCuenta(datos))
      setCopiaDatosPersonales(armarDatosPersonales(datos))
      setCopiaDatosContacto(armarDatosContacto(datos))
      setCopiaCargos(armarCargos(datos))
      setCopiaComisiones(armarComisiones(datos))
      setCopiaRoles(armarRoles(datos))
      setCargoOptionList([])
      setOrganismoOptionList([])
      setVentanillaOptionList([])
      setGestorOptionList([])
      setRolOptionList([])
      setInfoUsuario(datos)
      return
    }

    // CARGANDO DATOS PARA EL MODO EDICIÓN
    if (idUsuario) {
      setCargandoDatos(true)
      const { esCorrecto, datos } = await sesionPeticionDatos<InfoUsuario>({
        url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${idUsuario}`,
        tipo: 'get',
      })
      setCargandoDatos(false)
      if (!esCorrecto || !datos) {
        return
      }
      const cargoTitular = datos.cargos.find(
        (cargo) => cargo.paramTipoAsignacion === 'TITULAR'
      )
      setCargoTitular(
        cargoTitular
          ? {
              key: cargoTitular.idCargo,
              value: cargoTitular.idCargo,
              label: cargoTitular.cargo,
            }
          : null
      )
      setRegional(
        cargoTitular
          ? {
              key: cargoTitular.idRegional,
              value: cargoTitular.idRegional,
              label: cargoTitular.regional,
              metadata: {
                color: cargoTitular.colorRegional,
              },
            }
          : null
      )
      setCopiaDatosCuenta(armarDatosCuenta(datos))
      setCopiaDatosPersonales(armarDatosPersonales(datos, idUsuario))
      setCopiaDatosContacto(armarDatosContacto(datos, idUsuario))
      setCopiaCargos(armarCargos(datos))
      setCopiaComisiones(armarComisiones(datos))
      setCopiaRoles(armarRoles(datos))
      setCargoOptionList([])
      setOrganismoOptionList([])
      setVentanillaOptionList([])
      setGestorOptionList([])
      setRolOptionList([])
      setInfoUsuario(datos)
      return
    }
  }

  const accionCrearUsuario = async (data: FormModelDatosPersonales) => {
    setProcesandoAccion(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/admin/usuarios-internos`,
      tipo: 'post',
      body: {
        nroDocumento: data.nroDocumento,
        fechaNacimiento: dayjs(data.fechaNacimiento).format('YYYY-MM-DD'),
        genero: data.genero,
        nombres: data.nombres,
        primerApellido: data.primerApellido,
        segundoApellido: data.segundoApellido,
        tipoDocumento: data.tipoDocumento,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto || !datos) return { success: false }
    return { success: true, id: datos.id }
  }

  const accionModificarUsuario = async (data: FormModelDatosPersonales) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/${data.idUsuario}`,
      tipo: 'patch',
      body: {
        genero: data.genero,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto) return { success: false }
    return { success: true }
  }

  const accionModificarContacto = async (data: FormModelDatosContacto) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/${data.idUsuario}`,
      tipo: 'patch',
      body: {
        correoElectronico: data.correoElectronico,
        telefono: data.telefono,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto) return { success: false }
    return { success: true }
  }

  const accionAsignarNuevoCargo = async (
    idUsuario: string,
    usuarioCargo: TableModelCargo
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${idUsuario}/usuarioCargo`,
      tipo: 'post',
      body: {
        idUsuario,
        idRegional: usuarioCargo.regional?.value || '',
        idCargo: usuarioCargo.cargo?.value || '',
        tipoAsignacion: usuarioCargo.paramTipoAsignacion,
        fechaInicio: dayjs(usuarioCargo.fechaInicio).format('YYYY-MM-DD'),
        fechaFin: usuarioCargo.fechaFin
          ? dayjs(usuarioCargo.fechaFin).format('YYYY-MM-DD')
          : null,
        idDocInterino: usuarioCargo.docInterino?.id || null,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto || !datos) {
      return { success: false }
    }
    if (usuarioCargo.paramTipoAsignacion === 'TITULAR') {
      setCargoTitular(
        cargoOptionList.find((c) => c.value === usuarioCargo.cargo?.value) ||
          null
      )
      setRegional(
        regionalOptionList.find(
          (r) => r.value === usuarioCargo.regional?.value
        ) || null
      )
    }
    return { success: true, id: datos.id }
  }

  const accionModificarAsignacionCargo = async (
    idUsuario: string,
    usuarioCargo: TableModelCargo
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${idUsuario}/usuarioCargo/${usuarioCargo.idUsuarioCargo}`,
      tipo: 'patch',
      body: {
        idUsuario,
        idCargo: usuarioCargo.cargo?.value || '',
        tipoAsignacion: usuarioCargo.paramTipoAsignacion,
        idDocInterino: usuarioCargo.docInterino?.id || null,
        fechaInicio: dayjs(usuarioCargo.fechaInicio).format('YYYY-MM-DD'),
        fechaFin: usuarioCargo.fechaFin
          ? dayjs(usuarioCargo.fechaFin).format('YYYY-MM-DD')
          : null,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto) {
      return { success: false }
    }
    return { success: true }
  }

  const accionEliminarAsignacionCargo = async (
    idUsuario: string,
    usuarioCargo: TableModelCargo
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${idUsuario}/usuarioCargo/${usuarioCargo.idUsuarioCargo}`,
      tipo: 'delete',
      body: {
        idUsuario,
        idCargo: usuarioCargo.cargo?.value || '',
        tipoAsignacion: usuarioCargo.paramTipoAsignacion,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto) {
      return { success: false }
    }
    if (usuarioCargo.paramTipoAsignacion === 'TITULAR') {
      setRegional(null)
      setCargoTitular(null)
    }
    return { success: true }
  }

  const accionFinalizarAsignacionCargo = async (
    idUsuario: string,
    usuarioCargo: TableModelCargo
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${idUsuario}/usuarioCargo/${usuarioCargo.idUsuarioCargo}/finalizar`,
      tipo: 'patch',
      body: {
        idUsuario,
        idCargo: usuarioCargo.cargo?.value || '',
        tipoAsignacion: usuarioCargo.paramTipoAsignacion,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto) {
      return { success: false }
    }
    if (usuarioCargo.paramTipoAsignacion === 'TITULAR') {
      setRegional(null)
      setCargoTitular(null)
    }
    return { success: true }
  }

  const accionAsignarNuevaComision = async (
    idUsuario: string,
    usuarioComision: TableModelComision
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${idUsuario}/usuarioComision`,
      tipo: 'post',
      body: {
        idUsuario,
        idOrganismo: usuarioComision.organismo?.value || '',
        fechaInicio: dayjs(usuarioComision.fechaInicio).format('YYYY-MM-DD'),
        fechaFin: usuarioComision.fechaFin
          ? dayjs(usuarioComision.fechaFin).format('YYYY-MM-DD')
          : null,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto || !datos) {
      return { success: false }
    }

    return { success: true, id: datos.id }
  }

  const accionModificarAsignacionComision = async (
    idUsuario: string,
    usuarioComision: TableModelComision
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${idUsuario}/usuarioComision/${usuarioComision.idUsuarioComision}`,
      tipo: 'patch',
      body: {
        idUsuario,
        idOrganismo: usuarioComision.organismo?.value || '',
        fechaInicio: dayjs(usuarioComision.fechaInicio).format('YYYY-MM-DD'),
        fechaFin: usuarioComision.fechaFin
          ? dayjs(usuarioComision.fechaFin).format('YYYY-MM-DD')
          : null,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto) {
      return { success: false }
    }
    return { success: true }
  }

  const accionEliminarAsignacionComision = async (
    idUsuario: string,
    usuarioComision: TableModelComision
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${idUsuario}/usuarioComision/${usuarioComision.idUsuarioComision}`,
      tipo: 'delete',
      body: {
        idUsuario,
        idOrganismo: usuarioComision.organismo?.value || '',
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto) {
      return { success: false }
    }
    return { success: true }
  }

  const accionFinalizarAsignacionComision = async (
    idUsuario: string,
    usuarioComision: TableModelComision
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${idUsuario}/usuarioComision/${usuarioComision.idUsuarioComision}/finalizar`,
      tipo: 'patch',
      body: {
        idUsuario,
        idOrganismo: usuarioComision.organismo?.value || '',
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto) {
      return { success: false }
    }
    return { success: true }
  }

  const accionAsignarNuevoRol = async (
    idUsuario: string,
    row: TableModelRol
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${idUsuario}/usuarioRol`,
      tipo: 'post',
      body: {
        idUsuario,
        idRol: row.rol?.value || '',
        idVentanilla: row.ventanilla?.value || '',
        idGestor: row.gestor?.value || '',
        idCargo: row.cargo?.value || '',
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto) {
      return { success: false }
    }
    return { success: true }
  }

  const accionEliminarAsignacionRol = async (
    idUsuario: string,
    row: TableModelRol
  ) => {
    if (!row.rol) return { success: false }
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${idUsuario}/usuarioRol/${row.idUsuarioRol}`,
      tipo: 'delete',
      body: {
        idUsuario,
        idRol: row.rol.value,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto) {
      return { success: false }
    }
    return { success: true }
  }

  const consultaRolesDisponibles = async (idUsuario: string) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: optionType[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/asignacion/roles-disponibles`,
      params: {
        idUsuario,
      },
    })
    if (!esCorrecto || !datos) return []
    setRolOptionList(datos.filas)
    return datos.filas
  }

  const consultaRegionalesDisponibles = async (
    valorPorDefecto?: optionTypeRegional[]
  ) => {
    if (valorPorDefecto) return valorPorDefecto

    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: optionTypeRegional[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/asignacion/regionales-disponibles`,
    })
    if (!esCorrecto || !datos) return []
    setRegionalOptionList(datos.filas)
    return datos.filas
  }

  const consultaCargosDisponiblesParaAsigarFuncionario = async (
    idUsuario: string,
    idRegional: string,
    tipoAsignacion: 'TITULAR' | 'INTERINO'
  ) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: optionType[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/asignacion/cargos-disponibles-para-funcionario`,
      params: {
        idUsuario,
        idRegional,
        tipoAsignacion,
      },
    })
    if (!esCorrecto || !datos) return []
    setCargoOptionList(datos.filas)
    return datos.filas
  }

  const consultaCargosDisponiblesParaAsignarSecretario = async (
    idUsuario: string
  ) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: optionType[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/asignacion/cargos-disponibles-para-secretario`,
      params: {
        idUsuario,
      },
    })
    if (!esCorrecto || !datos) return []
    setCargoOptionList(datos.filas)
    return datos.filas
  }

  const consultaOrganismosDisponiblesParaAsignarComision = async (
    idUsuario: string,
    idRegional: string
  ) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: optionType[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/asignacion/organismos-disponibles-para-comision`,
      params: {
        idUsuario,
        idRegional,
      },
    })
    if (!esCorrecto || !datos) return []
    setOrganismoOptionList(datos.filas)
    return datos.filas
  }

  const consultaVentanillasDisponibles = async (idUsuario: string) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: optionType[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/asignacion/ventanillas-disponibles`,
      params: {
        idUsuario,
      },
    })
    if (!esCorrecto || !datos) return []
    setVentanillaOptionList(datos.filas)
    return datos.filas
  }

  const consultaGestoresDisponibles = async (
    idUsuario: string,
    gestorSalida?: boolean
  ) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: optionType[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/asignacion/gestores-disponibles`,
      params: {
        idUsuario,
        soloGestorSalida: gestorSalida,
        soloGestorCorrespondencia: !gestorSalida,
      },
    })
    if (!esCorrecto || !datos) return []
    setGestorOptionList(datos.filas)
    return datos.filas
  }

  const activarEdicion = () => {
    setEditando(true)
  }

  const desactivarEdicion = () => {
    setEditando(false)
  }

  const consultaVerificarCiteDocumento = async (citeLabel: string) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<DocInterinoItem>({
      url: `${Constantes.baseUrl}/documentos/verifica-cite`,
      params: { cite: citeLabel },
    })
    if (!esCorrecto) return { success: false }
    return { success: true, docInterino: datos }
  }

  const accionActivarUsuario = async (
    idUsuario: string,
    justificacion: string
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/${idUsuario}/activacion`,
      tipo: 'patch',
      body: { justificacion },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return { success: esCorrecto }
  }

  const accionInactivarUsuario = async (
    idUsuario: string,
    justificacion: string
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/${idUsuario}/inactivacion`,
      tipo: 'patch',
      body: { justificacion },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return { success: esCorrecto }
  }

  const accionDarBajaUsuario = async (
    idUsuario: string,
    justificacion: string
  ) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/${idUsuario}/baja`,
      tipo: 'patch',
      body: { justificacion },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return { success: esCorrecto }
  }

  const accionHabilitarRolCiudadano = async () => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/usuarios-internos/activar-ciudadano`,
      tipo: 'post',
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return { success: esCorrecto }
  }

  return (
    <UIContext.Provider
      value={{
        infoUsuario,
        copiaDatosCuenta,
        copiaDatosPersonales,
        copiaDatosContacto,
        copiaCargos,
        copiaComisiones,
        regional,
        cargoTitular,
        copiaRoles,
        procesandoAccion,
        cargandoDatos,
        consultaDatosUsuario,
        accionCrearUsuario,
        accionModificarUsuario,
        accionModificarContacto,
        accionAsignarNuevoCargo,
        accionModificarAsignacionCargo,
        accionEliminarAsignacionCargo,
        accionFinalizarAsignacionCargo,
        accionAsignarNuevaComision,
        accionModificarAsignacionComision,
        accionEliminarAsignacionComision,
        accionFinalizarAsignacionComision,
        accionAsignarNuevoRol,
        accionEliminarAsignacionRol,
        consultaRegionalesDisponibles,
        consultaRolesDisponibles,
        consultaCargosDisponiblesParaAsigarFuncionario,
        consultaCargosDisponiblesParaAsignarSecretario,
        consultaOrganismosDisponiblesParaAsignarComision,
        consultaVentanillasDisponibles,
        consultaGestoresDisponibles,
        rolOptionList,
        cargoOptionList,
        organismoOptionList,
        gestorOptionList,
        regionalOptionList,
        ventanillaOptionList,
        editando,
        activarEdicion,
        desactivarEdicion,
        consultaVerificarCiteDocumento,
        accionActivarUsuario,
        accionInactivarUsuario,
        accionDarBajaUsuario,
        accionHabilitarRolCiudadano,
      }}
    >
      {children}
    </UIContext.Provider>
  )
}

export { useUsuario, UsuarioProvider }
