'use client'
import { createContext, ReactNode, useContext, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFullScreenLoading } from '@/context/FullScreenLoadingProvider'
import {
  Constantes,
  IdRegionalCero,
  IdRolEnum,
  TipoEntidadEnum,
} from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { Enforcer } from 'casbin'
import {
  delay,
  eliminarCookie,
  encodeBase64,
  guardarCookie,
  InterpreteMensajes,
  leerCookie,
  obtenerRutaPrincipal,
} from '@/utils'
import { CasbinTypes } from '@/types'
import {
  ParticipanteSeleccionadoItem,
  idRolType,
  LoginType,
  ParamTipoParticipanteHR,
  RoleType,
  UsuarioType,
  ParamModoVistaPresentacion,
  EntidadType,
  PreferenciasType,
} from '@/app/inicio/types/loginTypes'
import { useAlerts, useCasbinEnforcer, useSession } from '@/hooks'
import { Servicios } from '@/services'
import { optionTypeRegional } from './UsuarioProvider'
import { Control, useForm } from 'react-hook-form'
import { PlantillaItem } from '@/types/plantillaTypes'
import {
  EstadoUsuarioCargoEnum,
  TipoAsignacionCargo,
} from '@/app/admin/(administracion)/usuarios/types/cargoType'
import { convertirUnidadNumber } from '@/utils/conversor'
import { useThemeContext } from '@/themes/ThemeRegistry'
import { useEtiquetas } from './EtiquetasProvider'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { useCompartir } from './CompartirProvider'
import { useImagenStorage } from './ImagenesProvider'

type Scope = 'internal' | 'external'

type EspacioTrabajoConfig = {
  regionalSeleccionada: optionTypeRegional | null
  cargoSeleccionado: TipoAsignacionCargo
}

interface ContextProps {
  cargarUsuarioManual: () => Promise<void>
  inicializarUsuario: (ocultarFullScreenPagina?: boolean) => Promise<void>
  estaAutenticado: boolean
  usuario: UsuarioType | null
  esEntidadTipoRegional: boolean
  rolUsuario: RoleType | undefined
  setRolUsuario: ({ idRol, bandejaPrincipal }: idRolType) => Promise<void>
  ingresar: ({ usuario, contrasena }: LoginType) => Promise<void>
  progresoLogin: boolean
  permisoUsuario: (routerName: string) => Promise<CasbinTypes>
  primerIngreso: boolean
  scope: Scope
  permisoAccion: (objeto: string, accion: string) => Promise<boolean>
  rotarDocAutomatico: () => void
  seleccionarModoCard: () => void
  seleccionarModoLista: () => void
  modoVistaTablaSeleccionado?: ParamModoVistaPresentacion
  rotarDocAutomaticoSeleccionado?: boolean
  seleccionarCargoTitular: (nuevoUsuario?: UsuarioType | null) => void
  seleccionarCargoInterino: (nuevoUsuario?: UsuarioType | null) => void
  participanteSeleccionado?: ParticipanteSeleccionadoItem | null
  cargoSeleccionado: TipoAsignacionCargo
  idCargoSeleccionado: () => string | undefined
  tieneVariosCargos: () => boolean
  tieneAlMenosUnCargo: () => boolean
  regionalSeleccionada: optionTypeRegional | null
  seleccionarRegional: (regional: optionTypeRegional | null) => void
  regionalOptionList: optionTypeRegional[]
  consultaRegionalesParaCambiarEspacioTrabajo: () => Promise<
    optionTypeRegional[]
  >
  controlEspacioTrabajo: Control<EspacioTrabajoConfig>
  entidad: EntidadType
  validacionCite: (cite: string) => string
  procesandoAccion: boolean
  accionCambiarValidezLegal: (idPlantilla: string) => Promise<boolean>
  plantillasVentanilla: PlantillaItem[]
  consultaListaPlantillasVentanilla: () => void
  obtenerConfigGlobal: () => configGlobalType
  actualizarModo: (modo: ParamModoVistaPresentacion) => Promise<void>
}

const ENTIDAD_POR_DEFECTO = {
  nombre: '',
  sigla: '',
  tipo: TipoEntidadEnum.NACIONAL,
}

const AuthContext = createContext<ContextProps>({} as ContextProps)

interface AuthContextType {
  children: ReactNode
}

type configGlobalType = {
  archivos: { tamanioMaximo: number; cantidadMaxima: number }
  fotoPerfil: { tamanioMaximo: number }
  logoEntidad: { tamanioMaximo: number }
  tamanioMaximoFilesAprobaciones: number
  imagesEditorHTML: { tamanioMaximo: number }
}

export const AuthProvider = ({ children }: AuthContextType) => {
  const { customColor, themeMode, toggleTheme } = useThemeContext()
  const { obtenerImagenBlob } = useImagenStorage()
  const { cargarEtiquetas } = useEtiquetas()
  const { accionConsultarTieneCompartidos } = useCompartir()
  const [user, setUser] = useState<UsuarioType | null>(null)
  const [entidad, setEntidad] = useState<EntidadType>(ENTIDAD_POR_DEFECTO)
  const [tipoEntidad, setTipoEntidad] = useState<TipoEntidadEnum | null>(null)
  const [primerIngreso, setPrimerIngreso] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [scope, setScope] = useState<Scope>('external')
  const [procesandoAccion, setProcesandoAccion] = useState(false)
  const { cambiarDeRuta, setLoadingPagina, loadingPagina } =
    useProgresoLinealPagina()

  const [configGlobal, setConfigGlobal] = useState<configGlobalType>({
    archivos: {
      tamanioMaximo: convertirUnidadNumber(10, 'MB a bytes'),
      cantidadMaxima: 10,
    },
    fotoPerfil: { tamanioMaximo: convertirUnidadNumber(2, 'MB a bytes') },
    logoEntidad: { tamanioMaximo: convertirUnidadNumber(5, 'MB a bytes') },
    tamanioMaximoFilesAprobaciones: 10,
    imagesEditorHTML: { tamanioMaximo: convertirUnidadNumber(5, 'MB a bytes') },
    // valores por defecto por si falla el back
  })

  const [plantillasVentanilla, setPlantillasVentanilla] = useState<
    PlantillaItem[]
  >([])

  const [regionalOptionList, setRegionalOptionList] = useState<
    optionTypeRegional[]
  >([])

  let participantePorDefecto: ParticipanteSeleccionadoItem | null = null
  try {
    const participanteCookie = leerCookie('participante')
    if (participanteCookie) {
      const participanteParseado: ParticipanteSeleccionadoItem =
        JSON.parse(participanteCookie)
      if (
        typeof participanteParseado.id === 'string' &&
        typeof participanteParseado.tipo === 'string' &&
        (!participanteParseado.interino ||
          typeof participanteParseado.interino === 'boolean')
      ) {
        participantePorDefecto = {
          id: participanteParseado.id,
          tipo: participanteParseado.tipo,
          interino: participanteParseado.interino,
        }
      }
    }
  } catch (e) {
    eliminarCookie('participante')
  }

  let modoVistaTablaPorDefecto = ParamModoVistaPresentacion.LIST
  try {
    const cargoCookie = leerCookie('modoVistaTabla')
    if (cargoCookie) {
      const cargoParseado = JSON.parse(cargoCookie)
      if (cargoParseado) {
        modoVistaTablaPorDefecto = cargoParseado
      }
    }
  } catch (e) {
    eliminarCookie('modoVistaTabla')
  }

  let rotarDocAutomaticoDefecto = false
  try {
    const cargoCookie = leerCookie('rotarDocAutomatico')
    if (cargoCookie) {
      const cargoParseado = JSON.parse(cargoCookie)
      if (typeof cargoParseado === 'boolean') {
        rotarDocAutomaticoDefecto = cargoParseado
      }
    }
  } catch (e) {
    eliminarCookie('rotarDocAutomatico')
  }

  const [participanteSeleccionado, setParticipanteSeleccionado] =
    useState<ParticipanteSeleccionadoItem | null>(participantePorDefecto)

  const [modoVistaTablaSeleccionado, setModoVistaTablaSeleccionado] =
    useState<ParamModoVistaPresentacion>(modoVistaTablaPorDefecto)

  const [rotarDocAutomaticoSeleccionado, setRotarDocAutomaticoSeleccionado] =
    useState<boolean>(rotarDocAutomaticoDefecto)

  let regionalPorDefecto: optionTypeRegional | null = null
  try {
    const regionalCookie = leerCookie('regional')
    if (regionalCookie) {
      const regionalParseado = JSON.parse(regionalCookie)
      if (
        typeof regionalParseado.id === 'string' &&
        typeof regionalParseado.nombre === 'string' &&
        typeof regionalParseado.color === 'string'
      ) {
        regionalPorDefecto = {
          key: regionalParseado.id,
          label: regionalParseado.nombre,
          value: regionalParseado.id,
          metadata: { color: regionalParseado.color },
        }
      }
    }
  } catch (e) {
    eliminarCookie('regional')
  }

  let cargoPorDefecto: TipoAsignacionCargo | null = null
  try {
    const cargoCookie = leerCookie('cargo')
    if (cargoCookie) {
      const cargoParseado: TipoAsignacionCargo = JSON.parse(cargoCookie)
      if (typeof cargoParseado === 'string') {
        cargoPorDefecto = cargoParseado
      }
    }
  } catch (e) {
    eliminarCookie('cargo')
  }

  const { control, setValue, watch } = useForm<EspacioTrabajoConfig>({
    defaultValues: {
      regionalSeleccionada: regionalPorDefecto,
      cargoSeleccionado: cargoPorDefecto || TipoAsignacionCargo.TITULAR,
    },
  })

  const regionalSeleccionadaWatch = watch('regionalSeleccionada')
  const cargoSeleccionadoWatch = watch('cargoSeleccionado')

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()

  const router = useRouter()

  const { sesionPeticion, borrarCookiesSesion, sesionPeticionDatos } =
    useSession()

  const { inicializarCasbin, interpretarPermiso, permisoSobreAccion } =
    useCasbinEnforcer()
  const [enforcer, setEnforcer] = useState<Enforcer>()

  const inicializarUsuario = async (ocultarFullScreenPagina?: boolean) => {
    const token = leerCookie('token')

    if (!token) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      if (!ocultarFullScreenPagina) {
        mostrarFullScreen()
      }
      await obtenerUsuarioRol()
      await obtenerPermisos()

      await delay(1000)
    } catch (error: Error | any) {
      imprimir(`Error durante inicializarUsuario 🚨`, typeof error, error)
      await borrarSesionUsuario()

      router.replace('/inicio')
      throw error
    } finally {
      setLoading(false)
      ocultarFullScreen()
    }
  }

  const saveParticipanteSeleccionado = (
    nuevoPart: ParticipanteSeleccionadoItem | null
  ) => {
    if (nuevoPart) {
      setParticipanteSeleccionado(nuevoPart)
      guardarCookie('participante', JSON.stringify(nuevoPart))
    } else {
      setParticipanteSeleccionado(null)
      eliminarCookie('participante')
    }
  }

  const saveModoVistaTablaSeleccionado = (
    nuevoModo: ParamModoVistaPresentacion
  ) => {
    if (nuevoModo) {
      setModoVistaTablaSeleccionado(nuevoModo)
      guardarCookie('modoVistaTabla', JSON.stringify(nuevoModo))
    }
  }

  const saveRotarDocAutomaticoSeleccionado = (valor: boolean) => {
    setRotarDocAutomaticoSeleccionado(valor)
    guardarCookie('rotarDocAutomatico', JSON.stringify(valor))
  }

  const saveRegionalSeleccionada = (
    nuevaRegional: optionTypeRegional | null
  ) => {
    if (nuevaRegional) {
      setValue('regionalSeleccionada', nuevaRegional)
      const nuevaRegionalCookie = {
        id: nuevaRegional.value,
        nombre: nuevaRegional.label,
        color: nuevaRegional.metadata.color,
      }
      guardarCookie('regional', JSON.stringify(nuevaRegionalCookie))
    } else {
      setValue('regionalSeleccionada', null)
      eliminarCookie('regional')
    }
  }

  const saveCargoSeleccionado = (nuevoCargo: TipoAsignacionCargo) => {
    setValue('cargoSeleccionado', nuevoCargo)
    guardarCookie('cargo', JSON.stringify(nuevoCargo))
  }

  const saveRutasAcceso = (newUser: UsuarioType | null) => {
    const rolUsuario = newUser?.roles.find((rol) => rol.idRol == newUser?.idRol)
    const rutasAcceso: string[] = []
    rolUsuario?.modulos.forEach((mod) =>
      mod.subModulo.forEach((subMod) => rutasAcceso.push(subMod.url))
    )
    guardarCookie('rutasAcceso', JSON.stringify(rutasAcceso))
    guardarCookie('rutaPrincipal', rolUsuario?.bandejaPrincipal || '')
  }

  //asignamos la foto de perfil
  const obtenerUrlFotoPerfil = async (
    urlFotoPerfil: string | null | undefined,
    genero: string
  ): Promise<string> => {
    const imgBlob = await obtenerImagenBlob({ url: urlFotoPerfil, genero })
    return imgBlob
  }

  //asignamos los preferencias (aspecto, color contraste, etc)
  const guardarPreferencias = (value: PreferenciasType) => {
    const { colorContraste, tema, modoVistaTabla, rotacionAutomaticaCard } =
      value

    if (colorContraste) {
      customColor(colorContraste as any)
    }

    if (tema && themeMode !== tema) {
      toggleTheme()
    }

    if (modoVistaTabla) {
      modoVistaTabla === 'CARD' ? seleccionarModoCard() : seleccionarModoLista()
    }

    saveRotarDocAutomaticoSeleccionado(!!rotacionAutomaticaCard)
  }

  const saveUser = async (newUser: UsuarioType | null) => {
    if (newUser) {
      if (newUser.preferencias) {
        guardarPreferencias(newUser.preferencias)
      }
      newUser.urlFotoPerfil = await obtenerUrlFotoPerfil(
        newUser.urlFotoPerfil,
        newUser.persona.genero
      )
      cargarEtiquetas(newUser.idRol)
      accionConsultarTieneCompartidos()
    }

    setUser(newUser)
    saveRutasAcceso(newUser)
    const rolUsuario = newUser?.roles.find((rol) => rol.idRol == newUser?.idRol)
    const participante = rolUsuario?.datosAcceso.participante
    const datosParticipante = participante?.datosParticipante || []
    if (participante && datosParticipante.length >= 1) {
      // SETEANDO PARTICIPANTE SELECCIONADO PARA FUNCIONARIO
      if (participante.tipo === ParamTipoParticipanteHR.CARGO) {
        const idCargoInterino = newUser?.cargos?.interino
        const idCargoTitular = newUser?.cargos?.titular

        const participanteGuardado =
          participanteSeleccionado &&
          participante.tipo === participanteSeleccionado.tipo &&
          datosParticipante.some(
            (participante) =>
              participante.idTipo === participanteSeleccionado.id
          )

        const titularActivo =
          newUser?.cargos?.estadoAsignacionTitular ===
          EstadoUsuarioCargoEnum.ACTIVO

        const idSeleccionado = participanteGuardado
          ? participanteSeleccionado.id
          : titularActivo
            ? idCargoTitular
            : idCargoInterino

        const nuevoParticipante: ParticipanteSeleccionadoItem | null =
          idSeleccionado
            ? {
                id: idSeleccionado,
                tipo: participante.tipo,
                interino: idCargoInterino === idSeleccionado,
              }
            : null
        saveParticipanteSeleccionado(nuevoParticipante)
        if (nuevoParticipante && nuevoParticipante.interino) {
          seleccionarCargoInterino(newUser)
        } else {
          seleccionarCargoTitular(newUser)
        }
      }

      // SETEANDO PARTICIPANTE SELECCIONADO PARA OTROS ROLES
      if (participante.tipo !== ParamTipoParticipanteHR.CARGO) {
        saveParticipanteSeleccionado({
          id: datosParticipante[0].idTipo,
          tipo: participante.tipo,
        })
      }
    }

    const tipoEntidad = newUser?.tipoEntidad
    if (tipoEntidad) {
      const regionalGuardada =
        regionalSeleccionadaWatch &&
        (tipoEntidad === TipoEntidadEnum.REGIONAL ||
          (tipoEntidad === TipoEntidadEnum.NACIONAL &&
            regionalSeleccionadaWatch.value === IdRegionalCero))

      const nuevaRegional: optionTypeRegional | null = regionalGuardada
        ? regionalSeleccionadaWatch
        : null
      saveRegionalSeleccionada(nuevaRegional)

      if (
        tipoEntidad === TipoEntidadEnum.REGIONAL &&
        rolUsuario?.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD
      ) {
        await consultaRegionalesParaCambiarEspacioTrabajo()
      }
    }
  }

  const borrarSesionUsuario = async () => {
    await saveUser(null)
    setTipoEntidad(null)
    borrarCookiesSesion()
  }

  const cargarUsuarioManual = async () => {
    try {
      const userDatos = await obtenerUsuarioRol()
      await obtenerPermisos()

      mostrarFullScreen()
      await delay(1000)

      const rolUsuario = userDatos?.roles.find(
        (rol: any) => rol.idRol == userDatos?.idRol
      )
      const bandeja: string | undefined = userDatos?.roles.find(
        (rol: any) => rol.idRol === rolUsuario?.idRol
      )?.bandejaPrincipal
      router.replace(`${bandeja ? bandeja : obtenerRutaPrincipal()}`)
    } catch (error: Error | any) {
      imprimir(`Error durante cargarUsuarioManual 🚨`, error)
      await borrarSesionUsuario()

      imprimir(`🚨 -> inicio`)
      router.replace('/inicio')
      throw error
    } finally {
      ocultarFullScreen()
    }
  }

  const login = async ({ usuario, contrasena }: LoginType) => {
    try {
      setLoading(true)

      await delay(500)
      const respuesta = await Servicios.post({
        url: `${Constantes.baseUrl}/auth`,
        body: { usuario, contrasena: encodeBase64(encodeURI(contrasena)) },
        headers: {},
      })

      guardarCookie('token', respuesta.datos?.access_token)
      guardarCookie('access_time', respuesta.datos?.access_time)
      imprimir(`Token ✅: ${respuesta.datos?.access_token}`)

      await saveUser(respuesta.datos)
      imprimir(`Usuarios ✅`, respuesta.datos)

      await obtenerPermisos()

      mostrarFullScreen()
      await delay(1000)
      router.replace(obtenerRutaPrincipal())
      await delay(1000)
    } catch (e) {
      imprimir(`Error al iniciar sesión: `, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      await borrarSesionUsuario()
    } finally {
      setLoading(false)
      ocultarFullScreen()
    }
  }

  const cambiarRol = async ({ idRol, bandejaPrincipal }: idRolType) => {
    try {
      imprimir(`Cambiando rol 👮‍♂️: ${idRol}`)
      await actualizarRol({ idRol })
      await obtenerPermisos()
      const url = bandejaPrincipal || obtenerRutaPrincipal()
      setLoadingPagina(false)
      loadingPagina(url, 'Cambiando de rol...')
      cambiarDeRuta(url)
    } catch (error) {
      imprimir(`Error al cambiar de rol 🚨`, typeof error, error)
      await borrarSesionUsuario()
      router.replace('/inicio')
    }
  }

  const actualizarRol = async ({ idRol }: idRolType) => {
    const respuestaUsuario = await sesionPeticion({
      tipo: 'patch',
      url: `${Constantes.baseUrl}/cambiarRol`,
      body: {
        idRol,
      },
    })

    guardarCookie('token', respuestaUsuario.datos?.access_token)
    imprimir(`Token ✅: ${respuestaUsuario.datos?.access_token}`)

    await saveUser(respuestaUsuario.datos)
    verificarScope(respuestaUsuario.datos?.roles || [])
    imprimir(
      `rol definido en obtenerUsuarioRol 👨‍💻: ${respuestaUsuario.datos.idRol}`
    )
  }

  const obtenerPermisos = async () => {
    const respuestaPermisos = await sesionPeticion({
      url: `${Constantes.baseUrl}/autorizacion/permisos`,
    })

    setEnforcer(await inicializarCasbin(respuestaPermisos.datos))
  }

  const verificarScope = (roles: RoleType[]) => {
    let _scope: Scope = 'external'
    for (let i = 0; i < roles.length; i++) {
      if (
        [
          IdRolEnum.FUNCIONARIO,
          IdRolEnum.ADMINISTRADOR_ENTIDAD,
          IdRolEnum.VENTANILLA,
        ].includes(roles[i].idRol as IdRolEnum)
      ) {
        _scope = 'internal'
        break
      }
    }
    imprimir(`Array de Roles 👨‍💻: `, roles)
    setScope(_scope)
    guardarCookie('scope', _scope)
  }

  const obtenerUsuarioRol = async () => {
    const respuestaUsuario = await sesionPeticion({
      url: `${Constantes.baseUrl}/usuarios/cuenta/perfil`,
    })

    await saveUser(respuestaUsuario.datos)
    setTipoEntidad(respuestaUsuario.datos?.tipoEntidad)
    setConfigGlobal(respuestaUsuario.datos?.configGlobal)
    if (respuestaUsuario.datos?.entidad) {
      setEntidad(respuestaUsuario.datos.entidad)
    }
    setPrimerIngreso(respuestaUsuario.datos?.primerIngreso ?? false)
    imprimir(
      `rol definido en obtenerUsuarioRol 👨‍💻: ${respuestaUsuario.datos.idRol}`
    )
    verificarScope(respuestaUsuario.datos?.roles || [])

    return respuestaUsuario.datos
  }

  const rolUsuario = () => user?.roles.find((rol) => rol.idRol == user?.idRol)

  const rotarDocAutomatico = () => {
    saveRotarDocAutomaticoSeleccionado(!rotarDocAutomaticoSeleccionado)
  }
  const seleccionarModoCard = () => {
    saveModoVistaTablaSeleccionado(ParamModoVistaPresentacion.CARD)
  }

  const seleccionarModoLista = () => {
    saveModoVistaTablaSeleccionado(ParamModoVistaPresentacion.LIST)
  }

  const seleccionarCargoTitular = (nuevoUsuario?: UsuarioType | null) => {
    const idCargo = (nuevoUsuario || user)?.cargos?.titular
    if (idCargo) {
      const nuevoParticipante = {
        id: idCargo,
        tipo: ParamTipoParticipanteHR.CARGO,
      }
      saveParticipanteSeleccionado(nuevoParticipante)
    } else {
      saveParticipanteSeleccionado(null)
    }
    saveCargoSeleccionado(TipoAsignacionCargo.TITULAR)
  }

  const seleccionarCargoInterino = (nuevoUsuario?: UsuarioType | null) => {
    const idCargo = (nuevoUsuario || user)?.cargos?.interino
    if (idCargo) {
      const nuevoParticipante = {
        id: idCargo,
        tipo: ParamTipoParticipanteHR.CARGO,
        interino: true,
      }
      saveParticipanteSeleccionado(nuevoParticipante)
    } else {
      saveParticipanteSeleccionado(null)
    }
    saveCargoSeleccionado(TipoAsignacionCargo.INTERINO)
  }

  const seleccionarRegional = (regional: optionTypeRegional | null) => {
    saveRegionalSeleccionada(regional)
  }

  const obtenerConfigGlobal = () => {
    return configGlobal
  }

  const tieneVariosCargos = () => {
    return (user?.roles || []).some((rol) => {
      const participante = rol.datosAcceso.participante
      return Boolean(
        participante &&
          participante.tipo === ParamTipoParticipanteHR.CARGO &&
          participante.datosParticipante.length > 1
      )
    })
  }

  const tieneAlMenosUnCargo = () => {
    return (user?.roles || []).some((rol) => {
      const participante = rol.datosAcceso.participante
      return Boolean(
        participante &&
          participante.tipo === ParamTipoParticipanteHR.CARGO &&
          participante.datosParticipante.length >= 1
      )
    })
  }

  const idCargoSeleccionado = () => {
    return participanteSeleccionado &&
      participanteSeleccionado.tipo === ParamTipoParticipanteHR.CARGO
      ? participanteSeleccionado.id
      : undefined
  }

  const consultaRegionalesParaCambiarEspacioTrabajo = async () => {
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
  const validacionCite = (cite: string): string => {
    return cite === 'SIN CITE' ? 'SIN HOJA DE RUTA' : cite
  }

  const accionCambiarValidezLegal = async (idPlantilla: string) => {
    setProcesandoAccion(true)
    const { esCorrecto } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas/${idPlantilla}/cambiar-validez-legal`,
      tipo: 'PATCH',
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    return esCorrecto
  }

  const consultaListaPlantillasVentanilla = async () => {
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: PlantillaItem[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas-ventanilla`,
      tipo: 'GET',
    })
    if (!esCorrecto || !datos) return
    setPlantillasVentanilla(datos.filas)
  }

  const peticionActualizarPreferencias = async ({
    tipo,
    valor,
    silencioso = false,
  }: {
    tipo: 'aspecto' | 'contraste' | 'vistaBandeja' | 'rotacion'
    valor: string | boolean
    silencioso?: boolean
  }) => {
    !silencioso && setLoading(true)
    try {
      const { mensaje } = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/cuenta/actualizar-preferencias`,
        tipo: 'patch',
        body: {
          tipo: tipo,
          valor: valor,
        },
      })
      imprimir('🌎​', mensaje)
    } catch (e) {
      imprimir('Error al actualizar preferencias 🚨', e)
      !silencioso &&
        Alerta({
          mensaje: InterpreteMensajes(e),
          variant: 'error',
        })
    } finally {
      !silencioso && setLoading(false)
    }
  }

  const actualizarModo = async (modo: ParamModoVistaPresentacion) => {
    const acciones = {
      [ParamModoVistaPresentacion.CARD]: seleccionarModoCard,
      [ParamModoVistaPresentacion.LIST]: seleccionarModoLista,
    }

    acciones[modo]?.() // Llama a la función correspondiente si existe

    await peticionActualizarPreferencias({
      tipo: 'vistaBandeja',
      valor: modo,
      silencioso: true,
    })
  }

  return (
    <AuthContext.Provider
      value={{
        actualizarModo,
        cargarUsuarioManual,
        inicializarUsuario,
        estaAutenticado: !!user && !loading,
        usuario: user,
        esEntidadTipoRegional: TipoEntidadEnum.REGIONAL === tipoEntidad,
        rolUsuario: rolUsuario(),
        setRolUsuario: cambiarRol,
        ingresar: login,
        progresoLogin: loading,
        primerIngreso: primerIngreso,
        scope: scope,
        permisoUsuario: (routerName: string) =>
          interpretarPermiso({ routerName, enforcer, rol: rolUsuario()?.rol }),
        permisoAccion: (objeto: string, accion: string) =>
          permisoSobreAccion({
            objeto,
            enforcer,
            rol: rolUsuario()?.rol ?? '',
            accion,
          }),
        participanteSeleccionado,
        modoVistaTablaSeleccionado,
        rotarDocAutomaticoSeleccionado,
        rotarDocAutomatico,
        seleccionarModoCard,
        seleccionarModoLista,
        seleccionarCargoTitular,
        seleccionarCargoInterino,
        tieneVariosCargos,
        tieneAlMenosUnCargo,
        cargoSeleccionado: cargoSeleccionadoWatch,
        idCargoSeleccionado,
        regionalSeleccionada: regionalSeleccionadaWatch,
        seleccionarRegional,
        regionalOptionList,
        controlEspacioTrabajo: control,
        consultaRegionalesParaCambiarEspacioTrabajo,
        entidad,
        validacionCite,
        accionCambiarValidezLegal,
        procesandoAccion,
        consultaListaPlantillasVentanilla,
        plantillasVentanilla,
        obtenerConfigGlobal,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
