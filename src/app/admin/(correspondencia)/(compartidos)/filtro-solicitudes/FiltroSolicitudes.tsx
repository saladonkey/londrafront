import { Card, Grid, Typography, useTheme } from '@mui/material'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputText,
  optionType,
} from '@/components/form'
import { useForm } from 'react-hook-form'
import { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { useEstado } from '@/hooks/useEstado'
import dayjs, { Dayjs } from 'dayjs'
import { FormInputAutocompleteChecklist } from '@/components/form/FormInputAutocompleteChecklist'
import { imprimir } from '@/utils/imprimir'
import { paramSolicitante, TareasCompletadasEnum } from '@/types/hojaRutaTypes'
import { Constantes, IdRolEnum } from '@/config/Constantes'
import { useSession } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import { FiltroType } from '@/context/QueryParamsProvider'
import { optionsCompartidos } from '@/types/compartirTypes'

const TAB_BANDEJA_PENDIENTES = 0
const TAB_BANDEJA_ATENDIDOS = 1
const TAB_BANDEJA_ARCHIVADOS = 2

type DateType = Date | null | undefined

export interface FiltroSolicitudType {
  hojaRuta: string
  asunto: string
  estado?: optionType[] | null
  fechaInicio: string
  fechaFin?: string

  //tareas hoja de ruta
  tarea?: string
  tareaUsuario?: string
  fechaIniTarea?: Date | null
  fechaFinTarea?: Date | null
  accionRealizada?: optionType[] // Última tarea completada

  //derivado por
  derivadoPor?: string
  proveidoPor?: string
  fechaIniDerivadoPor?: Date | null
  fechaFinDerivadoPor?: Date | null

  //derivado a
  derivadoA?: string
  proveidoA?: string
  fechaIniDerivadoA?: Date | null
  fechaFinDerivadoA?: Date | null

  //cerrado por
  cerradoPor?: string
  fechaIniCerradoPor?: Date | null
  fechaFinCerradoPor?: Date | null

  //ventanilla fisica
  tipoRemitente?: string
  tipoRemitenteLista?: optionType[] | null
  ventanillaLista?: optionType[] | null
  remitente?: string
  fechaIniRecepcionado?: Date | null
  fechaFinRecepcionado?: Date | null

  //filtro solicitudes ciudadano digital
  fechaIniSolicitud?: Date | null
  fechaFinSolicitud?: Date | null
  compartido?: string
}

export enum FiltroBandeja {
  HOJAS_RUTA_FUNCIONARIO_PENDIENTES = 'HOJAS_RUTA_FUNCIONARIO_PENDIENTES',
  HOJAS_RUTA_FUNCIONARIO_ATENDIDOS = 'HOJAS_RUTA_FUNCIONARIO_ATENDIDOS',
  HOJAS_RUTA_FUNCIONARIO_ARCHIVADOS = 'HOJAS_RUTA_FUNCIONARIO_ARCHIVADOS',
  TRANSFERENCIA_HOJA_RUTA = 'TRANSFERENCIA_HOJA_RUTA',
}

const LISTA_FILTROS = {
  [FiltroBandeja.HOJAS_RUTA_FUNCIONARIO_PENDIENTES]: [
    'hojaRuta',
    'asunto',
    'derivadoPor',
    'proveidoPor',
    'fechaIniDerivadoPor',
    'fechaFinDerivadoPor',
    'compartido',
  ],
  [FiltroBandeja.HOJAS_RUTA_FUNCIONARIO_ATENDIDOS]: [
    'hojaRuta',
    'asunto',
    'accionRealizada',
    'derivadoPor',
    'proveidoPor',
    'fechaIniDerivadoPor',
    'fechaFinDerivadoPor',
    'derivadoA',
    'proveidoA',
    'fechaIniDerivadoA',
    'fechaFinDerivadoA',
    'compartido',
  ],
  [FiltroBandeja.HOJAS_RUTA_FUNCIONARIO_ARCHIVADOS]: [
    'hojaRuta',
    'asunto',
    'accionRealizada',
    'derivadoPor',
    'proveidoPor',
    'fechaIniDerivadoPor',
    'fechaFinDerivadoPor',
    'derivadoA',
    'proveidoA',
    'fechaIniDerivadoA',
    'fechaFinDerivadoA',
    'fechaIniCerradoPor',
    'fechaFinCerradoPor',
    'compartido',
  ],
  [FiltroBandeja.TRANSFERENCIA_HOJA_RUTA]: [
    'hojaRuta',
    'asunto',
    'derivadoPor',
    'proveidoPor',
    'fechaIniDerivadoPor',
    'fechaFinDerivadoPor',
    'compartido',
  ],
}

const TODOS_FILTROS: string[] = []
Object.keys(LISTA_FILTROS).forEach((bandeja) => {
  Object.keys(LISTA_FILTROS[bandeja as FiltroBandeja]).forEach((key) => {
    TODOS_FILTROS.push(LISTA_FILTROS[bandeja as FiltroBandeja][key as any])
  })
})

export const limpiarFiltroSolicitudes = (filtro?: FiltroType) => {
  if (!filtro) return undefined
  return Object.keys(filtro).reduce((result, key) => {
    if (TODOS_FILTROS.includes(key)) result[key] = filtro[key]
    return result
  }, {} as FiltroType)
}

type Props = {
  filtros: FiltroType
  mostrarFiltro: boolean
  onChange: (
    nuevoFiltro: FiltroType,
    sonIguales: (
      filtroA: FiltroType,
      filtroB: FiltroType,
      bandeja: FiltroBandeja | null
    ) => boolean
  ) => void
  cargando?: boolean
  mostrarFiltroEstado?: boolean
  bgcolorInput?: string
  bgcolorBackground?: string
  tabBandeja?: number
}

const MyComponent = ({
  filtros,
  mostrarFiltro,
  onChange,
  cargando,
  mostrarFiltroEstado = true,
  bgcolorInput = 'background.paper',
  bgcolorBackground = 'background.paper',
  tabBandeja = TAB_BANDEJA_PENDIENTES,
}: Props) => {
  const { EstadoHojaRutaLabel } = useEstado()

  const theme = useTheme()
  const anioActual = dayjs().year()

  const opcionesEstado: optionType[] = Object.keys(EstadoHojaRutaLabel).map(
    (key) => {
      return {
        key: key,
        value: key,
        label: EstadoHojaRutaLabel[key].label,
      }
    }
  )

  const { participanteSeleccionado, rolUsuario, entidad } = useAuth()

  const esFuncionario = rolUsuario?.idRol === IdRolEnum.FUNCIONARIO
  const esVentanillaFisica = rolUsuario?.idRol === IdRolEnum.VENTANILLA
  const esGestorCorrespondencia =
    rolUsuario?.idRol === IdRolEnum.GESTOR_CORRESPONDENCIA
  const esCiudadanoDigital =
    rolUsuario?.idRol === IdRolEnum.CIUDADANO ||
    rolUsuario?.idRol === IdRolEnum.ENTIDAD_PUBLICA

  const esSolicitudVentanillaoGestor =
    esVentanillaFisica || esGestorCorrespondencia ? true : false

  const { control, watch, reset, setValue } = useForm<FiltroSolicitudType>({
    defaultValues: {
      hojaRuta: '',
      asunto: '',
      estado: [],
      fechaInicio: '',
      fechaFin: '',

      //Accion realizada
      accionRealizada: [],

      //Derivado por
      derivadoPor: '',
      proveidoPor: '',
      fechaIniDerivadoPor: null,
      fechaFinDerivadoPor: null,
      //Derivado a
      derivadoA: '',
      proveidoA: '',
      fechaIniDerivadoA: null,
      fechaFinDerivadoA: null,
      //cerrado por
      cerradoPor: '',
      fechaIniCerradoPor: null,
      fechaFinCerradoPor: null,

      //ventanilla fisica
      tipoRemitente: '',
      tipoRemitenteLista: [],
      ventanillaLista: [],
      remitente: '',
      fechaIniRecepcionado: null,
      fechaFinRecepcionado: null,

      //filtro ciudadano digital
      fechaIniSolicitud: null,
      fechaFinSolicitud: null,
      compartido: '',
    },
  })

  const listaTipoRemitente: optionType[] = [
    {
      key: paramSolicitante.PERSONA_NATURAL,
      value: paramSolicitante.PERSONA_NATURAL,
      label: 'Persona Natural',
    },
    {
      key: paramSolicitante.ENTIDAD_PUBLICA,
      value: paramSolicitante.ENTIDAD_PUBLICA,
      label: 'Entidad Pública',
    },
    {
      key: paramSolicitante.ENTIDAD_PRIVADA,
      value: paramSolicitante.ENTIDAD_PRIVADA,
      label: 'Entidad Privada/Otro',
    },
  ]

  // TODO - Mejor si este listado se obtiene desde el backend
  const opcionesAccionRealizada: optionType[] = [
    {
      key: TareasCompletadasEnum.GENERE_DOCUMENTO,
      value: TareasCompletadasEnum.GENERE_DOCUMENTO,
      label: TareasCompletadasEnum.GENERE_DOCUMENTO,
    },
    {
      key: TareasCompletadasEnum.DOCUMENTO_ENVIADO_REVISION,
      value: TareasCompletadasEnum.DOCUMENTO_ENVIADO_REVISION,
      label: TareasCompletadasEnum.DOCUMENTO_ENVIADO_REVISION,
    },
    {
      key: TareasCompletadasEnum.DOCUMENTO_ENVIADO_REVISION_DERIVACION_AUTOMATICA,
      value:
        TareasCompletadasEnum.DOCUMENTO_ENVIADO_REVISION_DERIVACION_AUTOMATICA,
      label:
        TareasCompletadasEnum.DOCUMENTO_ENVIADO_REVISION_DERIVACION_AUTOMATICA,
    },
    {
      key: TareasCompletadasEnum.DOCUMENTO_ENVIADO_PARA_ASOCIACION,
      value: TareasCompletadasEnum.DOCUMENTO_ENVIADO_PARA_ASOCIACION,
      label: TareasCompletadasEnum.DOCUMENTO_ENVIADO_PARA_ASOCIACION,
    },
    {
      key: TareasCompletadasEnum.DOCUMENTO_OBSERVADO,
      value: TareasCompletadasEnum.DOCUMENTO_OBSERVADO,
      label: TareasCompletadasEnum.DOCUMENTO_OBSERVADO,
    },
    {
      key: TareasCompletadasEnum.DOCUMENTO_REVISADO,
      value: TareasCompletadasEnum.DOCUMENTO_REVISADO,
      label: TareasCompletadasEnum.DOCUMENTO_REVISADO,
    },
    {
      key: TareasCompletadasEnum.CERRE_HOJA_RUTA,
      value: TareasCompletadasEnum.CERRE_HOJA_RUTA,
      label: TareasCompletadasEnum.CERRE_HOJA_RUTA,
    },
    {
      key: TareasCompletadasEnum.AGRUPE_LA_HOJA_RUTA,
      value: TareasCompletadasEnum.AGRUPE_LA_HOJA_RUTA,
      label: TareasCompletadasEnum.AGRUPE_LA_HOJA_RUTA,
    },
  ]

  const [listaUsuariosVentanilla, setlistaUsuariosVentanilla] = useState<
    optionType[]
  >([])

  const [filtroInicializado, setFiltroInicializado] = useState(false)

  // Proveedor de la sesión
  const { sesionPeticion } = useSession()

  //Peticion para obtener usuarios listas para ventanilla
  const obtenerUsuariosVentanilla = async (
    idVentanilla: string | undefined,
    filtroNombreUsuarioVentanilla?: string
  ) => {
    if (idVentanilla && esSolicitudVentanillaoGestor) {
      try {
        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/admin/usuarios-internos/usuarios-ventanilla/${idVentanilla}`,
          params: {
            ...(filtroNombreUsuarioVentanilla?.length == 0
              ? {}
              : { filtro: filtroNombreUsuarioVentanilla }),
            esGestorCorrespondencia: esGestorCorrespondencia,
          },
        })
        const datos: optionType[] = respuesta.filas.map(
          (usuarioVentanilla: {
            id: string
            nombre: string
            estado: string
            idVentanilla: string
          }) => ({
            key: usuarioVentanilla.idVentanilla,
            value: usuarioVentanilla.id,
            label: usuarioVentanilla.nombre,
          })
        )
        setlistaUsuariosVentanilla(datos)
        return datos
      } catch (e) {
        imprimir(`Error al obtener usuarios`, e)
        return []
      } finally {
      }
    } else {
      return []
    }
  }

  const sonIguales = (
    filtroA: FiltroType,
    filtroB: FiltroType,
    bandeja: FiltroBandeja | null
  ) => {
    // Esto es para que no se actualice dos veces la página (al dar F5)
    if (!filtroInicializado) return true

    if (!bandeja) return true

    return !LISTA_FILTROS[bandeja].some((key) => filtroA[key] !== filtroB[key])
  }

  useEffect(() => {
    if (!mostrarFiltro) {
      reset({})
      setTimeout(() => onChange({}, sonIguales), 500)
    }
    if (mostrarFiltro) {
      const init = async () => {
        setFiltroInicializado(true)

        const usuariosVentanilla = await obtenerUsuariosVentanilla(
          participanteSeleccionado?.id
        )

        //derivado por
        const valFechaFinDerivadoPor = validarFechaFin(
          filtros['fechaFinDerivadoPor'],
          filtros['fechaIniDerivadoPor']
        )

        //derivado a
        const valFechaFinDerivadoA = validarFechaFin(
          filtros['fechaFinDerivadoA'],
          filtros['fechaIniDerivadoA']
        )

        //cerrado por
        const valFechaFinCerradoPor = validarFechaFin(
          filtros['fechaFinCerradoPor'],
          filtros['fechaIniCerradoPor']
        )

        //ventanilla fisica
        const valFechaFinRecepcionado = validarFechaFin(
          filtros['fechaFinRecepcionado'],
          filtros['fechaIniRecepcionado']
        )

        //ciudadano digital
        const valFechaFinSolicitud = validarFechaFin(
          filtros['fechaFinSolicitud'],
          filtros['fechaIniSolicitud']
        )

        let valTipoRemitenteLista: optionType[] = []
        if (filtros['tipoRemitenteLista']) {
          const listaRolFiltro = filtros['tipoRemitenteLista'].split(',')
          valTipoRemitenteLista = listaTipoRemitente.filter((option) =>
            listaRolFiltro.includes(option.value)
          )
        }

        let valVentanillaLista: optionType[] = []
        if (filtros['ventanillaLista']) {
          const listaVentanillaFiltro = filtros['ventanillaLista'].split(',')
          valVentanillaLista = usuariosVentanilla.filter((option) =>
            listaVentanillaFiltro.includes(option.value)
          )
        }

        let estadosLista: optionType[] = []
        if (filtros['estado']) {
          const estadosFiltro = filtros['estado'].split(',')
          estadosLista = opcionesEstado.filter((option) =>
            estadosFiltro.includes(option.value)
          )
        }

        let valAccionRealizadaLista: optionType[] = []
        if (filtros['accionRealizada']) {
          const accionRealizadaFiltro = filtros['accionRealizada'].split(',')
          valAccionRealizadaLista = opcionesAccionRealizada.filter((option) =>
            accionRealizadaFiltro.includes(option.value)
          )
        }

        const formDataInicial: FiltroSolicitudType = {
          hojaRuta: filtros['hojaRuta'] || '',
          asunto: filtros['asunto'] || '',
          estado: estadosLista,
          fechaInicio: filtros['fechaInicio'] || '',
          fechaFin: filtros['fechaFin'] || '',

          // Acción realizada
          accionRealizada: valAccionRealizadaLista,

          //derivado  por
          derivadoPor: filtros['derivadoPor'] || '',
          proveidoPor: filtros['proveidoPor'] || '',
          fechaIniDerivadoPor: stringConvertirDate(
            filtros['fechaIniDerivadoPor']
          ),
          fechaFinDerivadoPor: valFechaFinDerivadoPor,
          //derivado  a
          derivadoA: filtros['derivadoA'] || '',
          proveidoA: filtros['proveidoA'] || '',
          fechaIniDerivadoA: stringConvertirDate(filtros['fechaIniDerivadoA']),
          fechaFinDerivadoA: valFechaFinDerivadoA,
          //cerrado por
          cerradoPor: filtros['cerradoPor'] || '',
          fechaIniCerradoPor: stringConvertirDate(
            filtros['fechaIniCerradoPor']
          ),
          fechaFinCerradoPor: valFechaFinCerradoPor,
          //ventanilla fisica
          tipoRemitente: filtros['tipoRemitente'] || '',
          tipoRemitenteLista: valTipoRemitenteLista,
          remitente: filtros['remitente'] || '',
          fechaIniRecepcionado: stringConvertirDate(
            filtros['fechaIniRecepcionado']
          ),
          fechaFinRecepcionado: valFechaFinRecepcionado,
          ventanillaLista: valVentanillaLista,
          //ciudadano digital
          fechaIniSolicitud: stringConvertirDate(filtros['fechaIniSolicitud']),
          fechaFinSolicitud: valFechaFinSolicitud,

          compartido: filtros['compartido'] || '',
        }
        reset(formDataInicial)
      }
      init()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostrarFiltro, filtros, filtroInicializado])

  //validaciones de fechas - /////////////////////////////////////////
  const dateConvertirString = (
    fecha: Date | null,
    formato: string = 'YYYY-MM-DD'
  ): string => {
    return fecha ? dayjs(fecha).format(formato) : ''
  }

  const validarFechaFin = (
    fechaFin: string | undefined,
    fechaIni: string | undefined
  ): Date | null => {
    return fechaFin &&
      fechaIni &&
      (dayjs(fechaFin).isAfter(fechaIni) || dayjs(fechaFin).isSame(fechaIni))
      ? dayjs(fechaFin).toDate()
      : null
  }
  const esValidoFechaFin = (
    fechaFin: Date | null,
    fechaIni: Date | null
  ): boolean => {
    if (!fechaFin || !fechaIni) {
      return false
    }
    return dayjs(fechaFin).isAfter(fechaIni) || dayjs(fechaFin).isSame(fechaIni)
      ? true
      : false
  }
  const stringConvertirDate = (dateString: string | undefined): Date | null => {
    return dateString ? dayjs(dateString).toDate() : null
  }
  const esFechaValida = (fecha: Dayjs | undefined): boolean => {
    return !!fecha?.isValid()
  }

  /////////////////////////////////////////////////

  const hojaRutaFiltro: string | undefined = watch('hojaRuta')
  const asuntoFiltro: string | undefined = watch('asunto')
  const estadoFiltro: optionType[] | null | undefined = watch('estado')
  const fechaInicioFiltro: string | undefined = watch('fechaInicio')
  const fechaFinFiltro: string | undefined = watch('fechaFin')

  // Acción realizada
  const accionRealizadaFiltro: optionType[] | null | undefined =
    watch('accionRealizada')

  //derivado por
  const derivadoPorFiltro: string | undefined = watch('derivadoPor')
  const proveidoPorFiltro: string | undefined = watch('proveidoPor')
  const fechaIniDerivadoPorFiltro: DateType = watch('fechaIniDerivadoPor')
  const fechaFinDerivadoPorFiltro: DateType = watch('fechaFinDerivadoPor')
  //derivado a
  const derivadoAFiltro: string | undefined = watch('derivadoA')
  const proveidoAFiltro: string | undefined = watch('proveidoA')
  const fechaIniDerivadoAFiltro: DateType = watch('fechaIniDerivadoA')
  const fechaFinDerivadoAFiltro: DateType = watch('fechaFinDerivadoA')

  //cerrado por
  const cerradoPorFiltro: string | undefined = watch('cerradoPor')
  const fechaIniCerradoPorFiltro: DateType = watch('fechaIniCerradoPor')
  const fechaFinCerradoPorFiltro: DateType = watch('fechaFinCerradoPor')

  //ventanilla fisica
  const tipoRemitenteFiltro: string | undefined = watch('tipoRemitente')
  const tipoRemitenteListaFiltro: optionType[] | null | undefined =
    watch('tipoRemitenteLista')
  const ventanillaListaFiltro: optionType[] | null | undefined =
    watch('ventanillaLista')
  const remitenteFiltro: string | undefined = watch('remitente')
  const fechaIniRecepcionadoFiltro: DateType = watch('fechaIniRecepcionado')
  const fechaFinRecepcionadoFiltro: DateType = watch('fechaFinRecepcionado')

  //ciudadano digital
  const fechaIniSolicitudFiltro: DateType = watch('fechaIniSolicitud')
  const fechaFinSolicitudFiltro: DateType = watch('fechaFinSolicitud')

  const compartidoFiltro: string | undefined = watch('compartido')

  const actualizacionFiltros = useDebouncedCallback(onChange, 1000)

  useEffect(() => {
    const nuevoFiltro: { [key: string]: string } = {}
    if (hojaRutaFiltro) {
      nuevoFiltro['hojaRuta'] = hojaRutaFiltro
    }
    if (asuntoFiltro) {
      nuevoFiltro['asunto'] = asuntoFiltro
    }
    if (estadoFiltro && estadoFiltro.length > 0) {
      const estadosLista = estadoFiltro.map((x) => x.value)
      nuevoFiltro['estado'] = estadosLista.join(',')
    }
    if (fechaInicioFiltro) {
      nuevoFiltro['fechaInicio'] = fechaInicioFiltro
    }
    if (fechaFinFiltro) {
      nuevoFiltro['fechaFin'] = fechaFinFiltro
    }

    // Acción realizada
    if (accionRealizadaFiltro && accionRealizadaFiltro.length > 0) {
      const accionRealizadaLista = accionRealizadaFiltro.map((x) => x.value)
      nuevoFiltro['accionRealizada'] = accionRealizadaLista.join(',')
    }

    //derivado por
    if (derivadoPorFiltro) {
      nuevoFiltro['derivadoPor'] = derivadoPorFiltro
    }
    if (proveidoPorFiltro) {
      nuevoFiltro['proveidoPor'] = proveidoPorFiltro
    }
    if (
      fechaIniDerivadoPorFiltro &&
      esFechaValida(dayjs(fechaIniDerivadoPorFiltro))
    ) {
      nuevoFiltro['fechaIniDerivadoPor'] = dateConvertirString(
        fechaIniDerivadoPorFiltro
      )
    }
    if (
      fechaFinDerivadoPorFiltro &&
      fechaIniDerivadoPorFiltro &&
      esFechaValida(dayjs(fechaFinDerivadoPorFiltro))
    ) {
      if (
        esValidoFechaFin(fechaFinDerivadoPorFiltro, fechaIniDerivadoPorFiltro)
      ) {
        nuevoFiltro['fechaFinDerivadoPor'] = dateConvertirString(
          fechaFinDerivadoPorFiltro
        )
      }
    }

    //derivado a
    if (derivadoAFiltro) {
      nuevoFiltro['derivadoA'] = derivadoAFiltro
    }
    if (proveidoAFiltro) {
      nuevoFiltro['proveidoA'] = proveidoAFiltro
    }
    if (
      fechaIniDerivadoAFiltro &&
      esFechaValida(dayjs(fechaIniDerivadoAFiltro))
    ) {
      nuevoFiltro['fechaIniDerivadoA'] = dateConvertirString(
        fechaIniDerivadoAFiltro
      )
    }
    if (
      fechaFinDerivadoAFiltro &&
      fechaIniDerivadoAFiltro &&
      esFechaValida(dayjs(fechaFinDerivadoAFiltro))
    ) {
      if (esValidoFechaFin(fechaFinDerivadoAFiltro, fechaIniDerivadoAFiltro)) {
        nuevoFiltro['fechaFinDerivadoA'] = dateConvertirString(
          fechaFinDerivadoAFiltro
        )
      }
    }

    //cerrado por
    if (cerradoPorFiltro) {
      nuevoFiltro['cerradoPor'] = cerradoPorFiltro
    }
    if (
      fechaIniCerradoPorFiltro &&
      esFechaValida(dayjs(fechaIniCerradoPorFiltro))
    ) {
      nuevoFiltro['fechaIniCerradoPor'] = dateConvertirString(
        fechaIniCerradoPorFiltro
      )
    }
    if (
      fechaFinCerradoPorFiltro &&
      fechaIniCerradoPorFiltro &&
      esFechaValida(dayjs(fechaFinCerradoPorFiltro))
    ) {
      if (
        esValidoFechaFin(fechaFinCerradoPorFiltro, fechaIniCerradoPorFiltro)
      ) {
        nuevoFiltro['fechaFinCerradoPor'] = dateConvertirString(
          fechaFinCerradoPorFiltro
        )
      }
    }

    //ventanilla fisica
    if (tipoRemitenteFiltro) {
      nuevoFiltro['tipoRemitente'] = tipoRemitenteFiltro
    }

    if (tipoRemitenteListaFiltro && tipoRemitenteListaFiltro.length > 0) {
      const tipoRemitenteLista = tipoRemitenteListaFiltro.map((x) => x.value)
      nuevoFiltro['tipoRemitenteLista'] = tipoRemitenteLista.join(',')
    }

    if (ventanillaListaFiltro && ventanillaListaFiltro.length > 0) {
      const ventanillaLista = ventanillaListaFiltro.map((x) => x.value)
      nuevoFiltro['ventanillaLista'] = ventanillaLista.join(',')
    }

    if (remitenteFiltro) {
      nuevoFiltro['remitente'] = remitenteFiltro
    }
    if (
      fechaIniRecepcionadoFiltro &&
      esFechaValida(dayjs(fechaIniRecepcionadoFiltro))
    ) {
      nuevoFiltro['fechaIniRecepcionado'] = dateConvertirString(
        fechaIniRecepcionadoFiltro
      )
    }
    if (
      fechaFinRecepcionadoFiltro &&
      fechaIniRecepcionadoFiltro &&
      esFechaValida(dayjs(fechaFinRecepcionadoFiltro))
    ) {
      if (
        esValidoFechaFin(fechaFinRecepcionadoFiltro, fechaIniRecepcionadoFiltro)
      ) {
        nuevoFiltro['fechaFinRecepcionado'] = dateConvertirString(
          fechaFinRecepcionadoFiltro
        )
      }
    }

    //ciudadano digital
    if (
      fechaIniSolicitudFiltro &&
      esFechaValida(dayjs(fechaIniSolicitudFiltro))
    ) {
      nuevoFiltro['fechaIniSolicitud'] = dateConvertirString(
        fechaIniSolicitudFiltro
      )
    }
    if (
      fechaFinSolicitudFiltro &&
      fechaIniSolicitudFiltro &&
      esFechaValida(dayjs(fechaFinSolicitudFiltro))
    ) {
      if (esValidoFechaFin(fechaFinSolicitudFiltro, fechaIniSolicitudFiltro)) {
        nuevoFiltro['fechaFinSolicitud'] = dateConvertirString(
          fechaFinSolicitudFiltro
        )
      }
    }

    if (compartidoFiltro) {
      nuevoFiltro['compartido'] = compartidoFiltro
    }

    actualizacionFiltros(nuevoFiltro, sonIguales)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hojaRutaFiltro,
    asuntoFiltro,
    estadoFiltro,
    fechaInicioFiltro,
    fechaFinFiltro,
    // Acción realizada
    accionRealizadaFiltro,
    //derivado por
    derivadoPorFiltro,
    proveidoPorFiltro,
    fechaIniDerivadoPorFiltro,
    fechaFinDerivadoPorFiltro,
    //derivado a
    derivadoAFiltro,
    proveidoAFiltro,
    fechaIniDerivadoAFiltro,
    fechaFinDerivadoAFiltro,
    //cerrado por
    cerradoPorFiltro,
    fechaIniCerradoPorFiltro,
    fechaFinCerradoPorFiltro,
    //ventanilla fisica
    tipoRemitenteFiltro,
    tipoRemitenteListaFiltro,
    ventanillaListaFiltro,
    remitenteFiltro,
    fechaIniRecepcionadoFiltro,
    fechaFinRecepcionadoFiltro,
    //ciudadano digital
    fechaIniSolicitudFiltro,
    fechaFinSolicitudFiltro,

    compartidoFiltro,
  ])

  const debouncedUsuariosVentanilla = useDebouncedCallback(
    (filtroNombreUsuarioVentanilla: string) => {
      obtenerUsuariosVentanilla(
        participanteSeleccionado?.id,
        filtroNombreUsuarioVentanilla
      )
    },
    1000
  )

  return (
    <Card
      sx={{
        p: 1,
        bgcolor: bgcolorBackground,
        border: `solid ${theme.palette.divider} 1px`,
      }}
    >
      <Grid container direction="row">
        <Grid
          item
          xs={12}
          sm={12}
          md={tabBandeja !== TAB_BANDEJA_ATENDIDOS ? 4 : 3}
          p={1}
        >
          <FormInputText
            id={'hojaRuta'}
            name={'hojaRuta'}
            control={control}
            bgcolor="background.paper"
            variant={'outlined'}
            clearable
            disabled={cargando}
            placeholder={`Ej.: HRE/${entidad.sigla || 'AGETIC'}/0003/${anioActual}`}
            label={'Hoja de ruta'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={4} p={1}>
          <FormInputText
            id={'asunto'}
            name={'asunto'}
            control={control}
            bgcolor="background.paper"
            variant={'outlined'}
            clearable
            disabled={cargando}
            placeholder={
              esCiudadanoDigital
                ? 'Solicitud de certificación'
                : 'Ej.: Informes'
            }
            label={'Asunto'}
          />
        </Grid>

        {!esCiudadanoDigital && (
          <Grid item xs={12} sm={12} md={4} p={1}>
            <FormInputDropdown
              id={'compartido'}
              name="compartido"
              control={control}
              label="Compartido"
              variant="outlined"
              bgcolor={bgcolorInput}
              options={optionsCompartidos}
              clearable
              disabled={cargando}
            />
          </Grid>
        )}

        {esFuncionario && tabBandeja === TAB_BANDEJA_ATENDIDOS && (
          <Grid item xs={12} sm={12} md={5} p={1}>
            <FormInputAutocompleteChecklist
              id={'accionRealizada'}
              control={control}
              name={'accionRealizada'}
              bgcolor={'background.paper'}
              variant={'outlined'}
              label={'Acción realizada'}
              disabled={false}
              options={opcionesAccionRealizada}
              onChange={() => {
                setValue('accionRealizada', [])
              }}
              accionCerrar={() => {
                imprimir(`👀 cerrar`)
              }}
              mostrarCheckList={true}
              limitTags={0}
              cerrarAutomaticamente={false}
              posicionSelecciodados={'end'}
              mostrarChipInicial={true}
              mostrarChip={false}
              colorChip={'default'}
              variantChip={'filled'}
            />
          </Grid>
        )}
        {esSolicitudVentanillaoGestor && (
          <>
            <Grid item xs={12} sm={esCiudadanoDigital ? 12 : 6} md={4} p={1}>
              <FormInputAutocompleteChecklist
                id={'tipoRemitenteLista'}
                control={control}
                name={'tipoRemitenteLista'}
                bgcolor={'background.paper'}
                variant={'outlined'}
                label={esCiudadanoDigital ? 'Tipo' : 'Tipo remitente'}
                disabled={false}
                options={listaTipoRemitente}
                onChange={() => {
                  setValue('tipoRemitenteLista', [])
                }}
                accionCerrar={() => {
                  imprimir(`👀 cerrar`)
                }}
                //loading={loadingSelectOrganismo}
                //searchIcon
                mostrarCheckList={true}
                limitTags={0}
                cerrarAutomaticamente={false}
                posicionSelecciodados={'end'}
                mostrarChipInicial={true}
                mostrarChip={false}
                colorChip={'default'}
                variantChip={'filled'}
              />
            </Grid>

            <Grid item xs={12} sm={5} md={6} lg={3} p={1}>
              <FormInputText
                id={'remitente'}
                name={'remitente'}
                control={control}
                bgcolor="background.paper"
                variant={'outlined'}
                clearable
                disabled={cargando}
                placeholder={'Ej.: Juan Perez'}
                label={'Remitente'}
              />
            </Grid>

            <Grid item xs={12} sm={7} md={12} lg={5} p={1} direction="row">
              <Grid container>
                <Typography
                  variant={'subtitle2'}
                  sx={{ fontWeight: 'fontWeightMedium', color: 'text.primary' }}
                >
                  Fecha de Recepción
                </Typography>
              </Grid>
              <Grid container>
                <Grid
                  item
                  xs={12}
                  sm={6}
                  p={{
                    xs: '0px 0px 0px 0px',
                    sm: '0px 10px 0px 0px',
                  }}
                >
                  <FormInputDate
                    id={'fechaIniRecepcionado'}
                    control={control}
                    name={'fechaIniRecepcionado'}
                    label="Desde "
                    displayFlex={true}
                    variant="outlined"
                    bgcolor={bgcolorInput}
                    disabled={cargando}
                  />
                </Grid>

                <Grid
                  item
                  xs={12}
                  sm={6}
                  p={{
                    xs: '0px 0px 0px 0px',
                    sm: '0px 0px 0px 10px',
                  }}
                >
                  <FormInputDate
                    id={'fechaFinRecepcionado'}
                    control={control}
                    name={'fechaFinRecepcionado'}
                    label="Hasta "
                    displayFlex={true}
                    variant="outlined"
                    bgcolor={bgcolorInput}
                    disabled={!fechaIniRecepcionadoFiltro || cargando}
                    minDate={dayjs(fechaIniRecepcionadoFiltro)}
                  />
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12} sm={12} md={12} lg={5} p={1}>
              <FormInputAutocompleteChecklist
                id={'ventanillaLista'}
                control={control}
                name={'ventanillaLista'}
                bgcolor={'background.paper'}
                variant={'outlined'}
                label={'Usuario ventanilla de recepción'}
                disabled={false}
                options={listaUsuariosVentanilla}
                onChange={() => {
                  setValue('ventanillaLista', [])
                }}
                filtro={(input) => {
                  debouncedUsuariosVentanilla(input || '')
                }}
                accionCerrar={() => {}}
                mostrarCheckList={true}
                limitTags={0}
                cerrarAutomaticamente={false}
                posicionSelecciodados={'end'}
                mostrarChipInicial={true}
                mostrarChip={false}
                colorChip={'default'}
                variantChip={'filled'}
              />
            </Grid>
          </>
        )}

        {!esCiudadanoDigital && (
          <>
            <Grid
              item
              xs={12}
              sm={esSolicitudVentanillaoGestor ? 5 : 6}
              md={6}
              lg={4}
              p={1}
            >
              <FormInputText
                id={'derivadoPor'}
                name={'derivadoPor'}
                control={control}
                bgcolor="background.paper"
                variant={'outlined'}
                clearable
                disabled={cargando}
                placeholder={'Ej.: Juan Perez'}
                label={
                  esSolicitudVentanillaoGestor ? 'Enviado por' : 'Derivado por'
                }
              />
            </Grid>

            {!esSolicitudVentanillaoGestor && (
              <Grid item xs={12} sm={6} md={6} lg={3} p={1}>
                <FormInputText
                  id={'proveidoPor'}
                  name={'proveidoPor'}
                  control={control}
                  bgcolor="background.paper"
                  placeholder="Ej.: Favor su atención"
                  variant={'outlined'}
                  clearable
                  disabled={cargando}
                  label={'Proveído de derivación'}
                />
              </Grid>
            )}

            <Grid
              item
              xs={12}
              sm={7}
              md={esSolicitudVentanillaoGestor ? 6 : 12}
              lg={5}
              p={1}
              direction="row"
            >
              <Grid container>
                <Typography
                  variant={'subtitle2'}
                  sx={{ fontWeight: 'fontWeightMedium', color: 'text.primary' }}
                >
                  Fecha de derivación
                </Typography>
              </Grid>
              <Grid container>
                <Grid
                  item
                  xs={12}
                  sm={6}
                  p={{
                    xs: '0px 0px 0px 0px',
                    sm: '0px 10px 0px 0px',
                  }}
                >
                  <FormInputDate
                    id={'fechaIniDerivadoPor'}
                    control={control}
                    name={'fechaIniDerivadoPor'}
                    label="Desde "
                    displayFlex={true}
                    variant="outlined"
                    bgcolor={bgcolorInput}
                    disabled={cargando}
                  />
                </Grid>

                <Grid
                  item
                  xs={12}
                  sm={6}
                  p={{
                    xs: '0px 0px 0px 0px',
                    sm: '0px 0px 0px 10px',
                  }}
                >
                  <FormInputDate
                    id={'fechaFinDerivadoPor'}
                    control={control}
                    name={'fechaFinDerivadoPor'}
                    label="Hasta "
                    displayFlex={true}
                    variant="outlined"
                    bgcolor={bgcolorInput}
                    disabled={!fechaIniDerivadoPorFiltro || cargando}
                    minDate={dayjs(fechaIniDerivadoPorFiltro)}
                  />
                </Grid>
              </Grid>
            </Grid>
          </>
        )}
      </Grid>

      {(tabBandeja === TAB_BANDEJA_ATENDIDOS ||
        tabBandeja === TAB_BANDEJA_ARCHIVADOS) && (
        <>
          <Grid container direction="row">
            <Grid item xs={12} sm={12} md={6} lg={4} p={1}>
              <FormInputText
                id={'derivadoA'}
                name={'derivadoA'}
                control={control}
                bgcolor="background.paper"
                variant={'outlined'}
                placeholder="Ej.: Rosa Flores"
                clearable
                disabled={cargando}
                label={'Acción realizada / Derivado a'}
              />
            </Grid>

            <Grid item xs={12} sm={5} md={6} lg={3} p={1}>
              <FormInputText
                id={'proveidoA'}
                name={'proveidoA'}
                control={control}
                bgcolor="background.paper"
                variant={'outlined'}
                placeholder="Ej.: Para su conocimiento"
                clearable
                disabled={cargando}
                label={'Proveído atención'}
              />
            </Grid>

            <Grid item xs={12} sm={7} md={12} lg={5} p={1} direction="row">
              <Grid container>
                <Typography
                  variant={'subtitle2'}
                  sx={{ fontWeight: 'fontWeightMedium', color: 'text.primary' }}
                >
                  Fecha de atención
                </Typography>
              </Grid>
              <Grid container>
                <Grid
                  item
                  xs={12}
                  sm={6}
                  p={{
                    xs: '0px 0px 0px 0px',
                    sm: '0px 10px 0px 0px',
                  }}
                >
                  <FormInputDate
                    id={'fechaIniDerivadoA'}
                    control={control}
                    name={'fechaIniDerivadoA'}
                    label="Desde "
                    displayFlex={true}
                    variant="outlined"
                    bgcolor={bgcolorInput}
                    disabled={cargando}
                  />
                </Grid>

                <Grid
                  item
                  xs={12}
                  sm={6}
                  p={{
                    xs: '0px 0px 0px 0px',
                    sm: '0px 0px 0px 10px',
                  }}
                >
                  <FormInputDate
                    id={'fechaFinDerivadoA'}
                    control={control}
                    name={'fechaFinDerivadoA'}
                    label="Hasta "
                    displayFlex={true}
                    variant="outlined"
                    bgcolor={bgcolorInput}
                    disabled={!fechaIniDerivadoAFiltro || cargando}
                    minDate={dayjs(fechaIniDerivadoAFiltro)}
                  />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
          {tabBandeja === TAB_BANDEJA_ARCHIVADOS && (
            <Grid container direction="row">
              <Grid item xs={12} sm={12} md={12} lg={7} p={1} direction="row">
                <Grid container>
                  <Typography
                    variant={'subtitle2'}
                    sx={{
                      fontWeight: 'fontWeightMedium',
                      color: 'text.primary',
                    }}
                  >
                    Fecha de cierre
                  </Typography>
                </Grid>
                <Grid container>
                  <Grid
                    item
                    xs={12}
                    sm={6}
                    p={{
                      xs: '0px 0px 0px 0px',
                      sm: '0px 10px 0px 0px',
                    }}
                  >
                    <FormInputDate
                      id={'fechaIniCerradoPor'}
                      control={control}
                      name={'fechaIniCerradoPor'}
                      label="Desde "
                      displayFlex={true}
                      variant="outlined"
                      bgcolor={bgcolorInput}
                      disabled={cargando}
                    />
                  </Grid>

                  <Grid
                    item
                    xs={12}
                    sm={6}
                    p={{
                      xs: '0px 0px 0px 0px',
                      sm: '0px 0px 0px 10px',
                    }}
                  >
                    <FormInputDate
                      id={'fechaFinCerradoPor'}
                      control={control}
                      name={'fechaFinCerradoPor'}
                      label="Hasta "
                      displayFlex={true}
                      variant="outlined"
                      bgcolor={bgcolorInput}
                      disabled={!fechaIniCerradoPorFiltro || cargando}
                      minDate={dayjs(fechaIniCerradoPorFiltro)}
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          )}
        </>
      )}

      <Grid container direction={'row'}>
        {esCiudadanoDigital && (
          <Grid item xs={12} sm={12} md={8} p={1} direction="row">
            <Grid container>
              <Typography
                variant={'subtitle2'}
                sx={{
                  fontWeight: 'fontWeightMedium',
                  color: 'text.primary',
                }}
              >
                Fecha solicitud
              </Typography>
            </Grid>
            <Grid container>
              <Grid
                item
                xs={12}
                sm={6}
                p={{
                  xs: '0px 0px 0px 0px',
                  sm: '0px 10px 0px 0px',
                }}
              >
                <FormInputDate
                  id={'fechaIniSolicitud'}
                  control={control}
                  name={'fechaIniSolicitud'}
                  label="Desde "
                  displayFlex={true}
                  variant="outlined"
                  bgcolor={bgcolorInput}
                  disabled={cargando}
                />
              </Grid>

              <Grid
                item
                xs={12}
                sm={6}
                p={{
                  xs: '0px 0px 0px 0px',
                  sm: '0px 0px 0px 10px',
                }}
              >
                <FormInputDate
                  id={'fechaFinSolicitud'}
                  control={control}
                  name={'fechaFinSolicitud'}
                  label="Hasta "
                  displayFlex={true}
                  variant="outlined"
                  bgcolor={bgcolorInput}
                  disabled={!fechaIniSolicitudFiltro || cargando}
                  minDate={dayjs(fechaIniSolicitudFiltro)}
                />
              </Grid>
            </Grid>
          </Grid>
        )}
        {mostrarFiltroEstado && (
          <Grid item xs={12} sm={5} md={4} p={1}>
            <FormInputAutocompleteChecklist
              id={'estado'}
              name={'estado'}
              control={control}
              bgcolor="background.paper"
              variant={'outlined'}
              disabled={cargando}
              options={opcionesEstado}
              label={'Estado'}
              onChange={() => {
                setValue('estado', [])
              }}
              accionCerrar={() => {
                imprimir(`👀 cerrar`)
              }}
              mostrarCheckList={true}
              limitTags={0}
              cerrarAutomaticamente={false}
              posicionSelecciodados={'end'}
              mostrarChipInicial={true}
              mostrarChip={false}
              colorChip={'default'}
              variantChip={'filled'}
            />
          </Grid>
        )}
      </Grid>
    </Card>
  )
}

export const FiltroSolicitudes = MyComponent
