import {
  Accordion,
  AccordionDetails,
  Box,
  Card,
  Grid,
  Typography,
  useTheme,
} from '@mui/material'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputText,
  optionType,
} from '@/components/form'
import { useForm } from 'react-hook-form'
import React, { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { useEstado } from '@/hooks/useEstado'
import { tipoOptionsType } from '@/app/admin/(configuracion)/tipos-documento/ui/TipoDocumentoForm'
import {
  Constantes,
  IdRolEnum,
  LIMITE_DATOS_AUTOCOMPLETE,
} from '@/config/Constantes'
import { TipoDocumentoCRUDType } from '@/app/admin/(configuracion)/tipos-documento/types/TipoDocumentoCRUDType'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { RegionalType } from '@/app/admin/(administracion)/cargos/types/cargosCRUDTypes'
import { RegionalEstado } from '@/app/admin/(administracion)/unidades/types/unidadOrganizacionalCRUDType'
import dayjs, { Dayjs } from 'dayjs'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { useSession } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import { FormInputAutocompleteChecklist } from '@/components/form/FormInputAutocompleteChecklist'
import { optionsCompartidos } from '@/types/compartirTypes'
import { imprimir } from '@/utils/imprimir'
import {
  MensajeParticipacionDocumento,
  TipoParticipacionDocumento,
} from '../types/documentosTypes'

type ListaType = optionType[] | null | undefined

const TituloFiltro = ({
  titulo,
  tituloReact,
}: {
  titulo?: string | undefined
  tituloReact?: React.ReactNode
}) => {
  if (!titulo) return
  return (
    <Grid
      container
      direction="row"
      justifyContent="left"
      alignItems="center"
      px={1}
    >
      <Typography
        variant={'body1'}
        fontWeight={450}
        fontSize={'clamp(16px, 2.5vw, 18px)'}
      >
        {titulo}
      </Typography>

      {tituloReact}
    </Grid>
  )
}

const TAB_BANDEJA_MIS_DOCUMENTOS = 0
const TAB_BANDEJA_REPOSITORIO = 1
const TAB_BANDEJA_ACCESOS = 2

const opcionesAccionRealizada: optionType[] = [
  {
    key: MensajeParticipacionDocumento.PARA_ASOCIACION,
    value: TipoParticipacionDocumento.PARA_ASOCIACION,
    label: MensajeParticipacionDocumento.PARA_ASOCIACION,
  },
  {
    key: MensajeParticipacionDocumento.PARA,
    value: TipoParticipacionDocumento.PARA,
    label: MensajeParticipacionDocumento.PARA,
  },
  {
    key: MensajeParticipacionDocumento.VIA,
    value: TipoParticipacionDocumento.VIA,
    label: MensajeParticipacionDocumento.VIA,
  },
  {
    key: MensajeParticipacionDocumento.DE,
    value: TipoParticipacionDocumento.DE,
    label: MensajeParticipacionDocumento.DE,
  },
  {
    key: MensajeParticipacionDocumento.PROPIETARIO,
    value: TipoParticipacionDocumento.PROPIETARIO,
    label: MensajeParticipacionDocumento.PROPIETARIO,
  },
]

export interface FiltroRepositorioDocumentosType {
  cite: string
  asunto: string
  idTipoPlantilla: string
  fechaIni: Date | null
  fechaFin: Date | null
  clasificacion: string
  regional: optionType | string | null
  idUsuario: optionType | string | null
  estado: string
  hojarutaCite: string
  hojarutaAsunto: string
  fechaIniHojaRuta: Date | null
  fechaFinHojaRuta: Date | null
  clasificacionLista?: optionType[] | null
  tipoDocumentoLista?: optionType[] | null
  compartido: string
  creadoPor: string

  accionRealizada: optionType[] | null
}

export interface GrupoAsignar {
  id: string
  nombre: string
}

type Props = {
  titulo1?: string
  titulo2?: string
  bgcolorInput?: string
  bgcolorBackground?: string
  filtros: { [key: string]: string }
  mostrarFiltro: boolean
  mostrarFiltroSecundario: boolean
  cambiarMostrarFiltroSecundario: (mostrarFiltroSecundario: boolean) => void
  onChange: (filtros: { [key: string]: string }) => void
  cargando?: boolean
  mostrarFiltroEstado?: boolean
  tabBandeja?: number
}

const MyComponent = ({
  titulo1,
  titulo2,
  bgcolorInput = 'background.paper',
  bgcolorBackground = 'background.paper',
  filtros,
  mostrarFiltro,
  mostrarFiltroSecundario,
  cambiarMostrarFiltroSecundario,
  onChange,
  cargando,
  tabBandeja = TAB_BANDEJA_MIS_DOCUMENTOS,
}: Props) => {
  const theme = useTheme()
  const { sesionPeticionDatos } = useSession()
  const { EstadoDocumentoLabel } = useEstado()
  const opcionesEstado = Object.keys(EstadoDocumentoLabel).map((key) => {
    return {
      key: key,
      value: key,
      label: EstadoDocumentoLabel[key].label,
    }
  })

  const { rolUsuario, entidad } = useAuth()

  const { control, watch, reset, setValue } =
    useForm<FiltroRepositorioDocumentosType>({
      defaultValues: {
        cite: '',
        asunto: '',
        idTipoPlantilla: '',
        fechaIni: null,
        fechaFin: null,
        clasificacion: '',
        regional: null as optionType | string | null,
        idUsuario: null as optionType | string | null,
        estado: '',
        hojarutaCite: '',
        hojarutaAsunto: '',
        fechaIniHojaRuta: null,
        fechaFinHojaRuta: null,
        clasificacionLista: [],
        tipoDocumentoLista: [],
        compartido: '',
        creadoPor: '',
        accionRealizada: [],
      },
    })

  const [filtroInicializado, setFiltroInicializado] = useState(false)
  const [tipoDocumentosOptions, setTipoDocumentosOptions] = useState<
    optionType[]
  >([])
  const [loadingSelectTipo, setLoadingSelectTipo] = useState<boolean>(false)
  const [paginaTipo] = useState<number>(1)
  const [clasificacionOptions, setClasificacionOptions] = useState<
    optionType[]
  >([])
  const [loadingSelectClasificacion, setLoadingSelectClasificacion] =
    useState<boolean>(false)

  //PARA LAS REGIONALES
  const [loadingSelectRegional, setLoadingSelectRegional] =
    useState<boolean>(false)
  const [regionalesData, setRegionalesData] = useState<optionType[]>([])

  const obtenerFiltroTipo = async () => {
    if (tipoDocumentosOptions.length > 0) return tipoDocumentosOptions
    //TIPO DE DOCUMENTOS
    setLoadingSelectTipo(true)
    const { datos: datosTipo } = await sesionPeticionDatos<{
      filas: TipoDocumentoCRUDType[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas`,
      params: {
        pagina: paginaTipo,
        limite: LIMITE_DATOS_AUTOCOMPLETE,
        seccion: true,
        estado: 'PUBLICADO',
      },
    })
    const datos: optionType[] = datosTipo?.filas
      ? datosTipo?.filas?.map((item) => ({
          key: item.id,
          value: item.id,
          label: item.nombre,
        }))
      : []
    setTipoDocumentosOptions(datos)
    setLoadingSelectTipo(false)
    return datos
  }

  const obtenerFiltroClasiDocs = async () => {
    if (clasificacionOptions.length > 0) return clasificacionOptions
    //CLASIFICACION DE DOCUMENTOS
    setLoadingSelectClasificacion(true)
    const { datos: datosClasificacion } = await sesionPeticionDatos<
      tipoOptionsType[]
    >({
      url: `${Constantes.baseUrl}/parametros/CLASIFICACION/listado`,
    })
    setLoadingSelectClasificacion(false)

    const datos: optionType[] = datosClasificacion
      ? datosClasificacion?.map((item) => ({
          key: item.id,
          value: item.codigo,
          label: item.nombre,
        }))
      : []

    setClasificacionOptions(datos)
    return datos
  }

  const obtenerFiltroRegional = async () => {
    //CLASIFICACION DE REGIONALES
    setLoadingSelectRegional(true)
    const { datos: datosRegional } = await sesionPeticionDatos<{
      filas: RegionalType[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/regional`,
      params: {
        estado: RegionalEstado.ACTIVO,
        limite: LIMITE_DATOS_AUTOCOMPLETE,
      },
    })
    setLoadingSelectRegional(false)

    const transformedDataRegional: optionType[] = (
      datosRegional?.filas || []
    ).map((regional) => ({
      key: regional.id,
      value: regional.id,
      label: regional.nombre,
    }))
    setRegionalesData(transformedDataRegional || [])
    return transformedDataRegional
  }

  //USUARIOS POR REGIONAL
  const [paginaUsuario, setPaginaUsuario] = useState<number>(1)
  const [limiteUsuarios] = useState<number>(15)
  const [totalUsuarios, setTotalUsuarios] = useState<number>(0)
  const [loadingUsuario, setLoadingUsuario] = useState<boolean>(false)
  const [dataGruposAsignar, setDataGruposAsignar] = useState<optionType[]>([])
  const [idRegionalAnterior, setidRegionalAnterior] = useState<string>('')

  const peticionObtenerUsuariosRegion = async (
    paginacionSelect?: number,
    idRegional?: string
  ) => {
    if (dataGruposAsignar.length > 0 && idRegionalAnterior === idRegional) {
      return dataGruposAsignar
    }

    if (idRegional) {
      setLoadingUsuario(true)
      const { esCorrecto, datos } = await sesionPeticionDatos<{
        filas: GrupoAsignar[]
        total: number
      }>({
        url: `${Constantes.baseUrl}/admin/usuarios-internos/regional`,
        params: {
          pagina: paginacionSelect ?? 1,
          limite: limiteUsuarios,
          regional: idRegional,
        },
      })

      setLoadingUsuario(false)
      if (!esCorrecto || !datos) {
        return []
      }
      setidRegionalAnterior(idRegional)
      if (!paginacionSelect) {
        const transforUsuario: optionType[] = datos.filas.map((usuario) => ({
          key: usuario.id,
          value: usuario.id,
          label: usuario.nombre,
        }))
        setDataGruposAsignar(transforUsuario)
        setTotalUsuarios(datos?.total || 0)
        setPaginaUsuario(1)
        return transforUsuario
      } else {
        const datos = dataGruposAsignar
        datos.push(...(datos || []))
        setDataGruposAsignar(datos)
        return datos
      }
    }
    return []
  }

  const handleScrollUsuario = async () => {
    if (totalUsuarios > dataGruposAsignar.length && !loadingUsuario) {
      setPaginaUsuario(paginaUsuario + 1)
      await peticionObtenerUsuariosRegion(paginaUsuario + 1)
    }
  }

  // funciones para las fechas
  const esFechaValida = (fecha: Dayjs | undefined): boolean => {
    return !!fecha?.isValid()
  }
  const stringConvertirDate = (dateString: string | undefined): Date | null => {
    return dateString ? dayjs(dateString).toDate() : null
  }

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

  useEffect(() => {
    if (!mostrarFiltro) {
      reset({})
      setTimeout(() => onChange({}), 500)
    }
    if (mostrarFiltro) {
      if (filtroInicializado) return
      const init = async () => {
        setFiltroInicializado(true)

        let regional: optionType[] = []

        if (
          tabBandeja === TAB_BANDEJA_REPOSITORIO &&
          rolUsuario?.idRol === IdRolEnum.FUNCIONARIO
        ) {
          regional = await obtenerFiltroRegional()
        }

        const tipoDocumento = await obtenerFiltroTipo()
        const clasificacion = await obtenerFiltroClasiDocs()

        // REGIONAL
        const regionalSeleccionado = regional?.find(
          (x) => x.value === filtros['regional']
        )

        //PARA LA VALIDACIÓN DE LA FECHA FIN:
        const valFechaFin = validarFechaFin(
          filtros['fechaFin'],
          filtros['fechaIni']
        )
        //VALIDACIÓN DE GRUPO ASIGNACIÓN
        let gruposAsignar: optionType[] = []

        if (
          tabBandeja === TAB_BANDEJA_REPOSITORIO &&
          rolUsuario?.idRol === IdRolEnum.FUNCIONARIO
        ) {
          gruposAsignar = await peticionObtenerUsuariosRegion(
            undefined,
            filtros['regional']
          )
        }

        let usuarioSeleccionado: optionType | string = ''
        if (filtros['idUsuario']) {
          usuarioSeleccionado =
            gruposAsignar?.find((x) => x.value === filtros['idUsuario']) || ''
        }

        //PARA LA VALIDACIÓN DE LA FECHA FIN HOJA RUTA
        const validadoFechaFinHojaRuta = validarFechaFin(
          filtros['fechaFinHojaRuta'],
          filtros['fechaIniHojaRuta']
        )

        //validacion clasificacion checklist
        let valClasificacionLista: optionType[] = []
        if (filtros['clasificacionLista']) {
          const lisaClasificacion = filtros['clasificacionLista'].split(',')
          valClasificacionLista = clasificacion.filter((x) =>
            lisaClasificacion.includes(x.value)
          )
        }

        //validación tipo documento checklist
        let valTipoDocumentoLista: optionType[] = []
        if (filtros['tipoDocumentoLista']) {
          const listaTipoDocumento = filtros['tipoDocumentoLista'].split(',')
          valTipoDocumentoLista = tipoDocumento.filter((x) =>
            listaTipoDocumento.includes(x.value)
          )
        }

        let valAccionRealizadaLista: optionType[] = []
        if (filtros['accionRealizada']) {
          const accionRealizadaFiltro = filtros['accionRealizada'].split(',')
          valAccionRealizadaLista = opcionesAccionRealizada.filter((option) =>
            accionRealizadaFiltro.includes(option.value)
          )
        }

        const formDataInicial = {
          //DOCUMENTO
          cite: filtros['cite'] || '',
          asunto: filtros['asunto'] || '',
          idTipoPlantilla: filtros['idTipoPlantilla'] || '',
          fechaIni: stringConvertirDate(filtros['fechaIni']),
          fechaFin: valFechaFin,
          clasificacion: filtros['clasificacion'] || '',
          regional: regionalSeleccionado || '',
          idUsuario: filtros['idUsuario'] ? usuarioSeleccionado : '',
          estado: filtros['estado'] || '',
          compartido: filtros['compartido'] || '',
          clasificacionLista: valClasificacionLista,
          tipoDocumentoLista: valTipoDocumentoLista,
          //HOJA DE RUTA
          hojarutaCite: filtros['hojarutaCite'] || '',
          hojarutaAsunto: filtros['hojarutaAsunto'] || '',
          fechaIniHojaRuta: stringConvertirDate(filtros['fechaIniHojaRuta']),
          fechaFinHojaRuta: validadoFechaFinHojaRuta,
          creadoPor: filtros['creadoPor'] || '',
          accionRealizada: valAccionRealizadaLista,
        }
        reset(formDataInicial)
      }
      init()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostrarFiltro, filtros, filtroInicializado, tabBandeja])

  const citeFiltro: string | undefined = watch('cite')
  const asuntoFiltro: string | undefined = watch('asunto')
  const idTipoPlantillaFiltro: string | undefined = watch('idTipoPlantilla')
  const fechaIniFiltro: Date | null = watch('fechaIni')
  const fechaFinFiltro: Date | null = watch('fechaFin')
  const clasificacionFiltro: string | undefined = watch('clasificacion')
  const regionalFiltro: optionType | string | null = watch('regional')
  const idUsuarioFiltro: optionType | string | null = watch('idUsuario')
  const estadoFiltro: string | undefined = watch('estado')
  const hojarutaCiteFiltro: string | undefined = watch('hojarutaCite')
  const hojarutaAsuntoFiltro: string | undefined = watch('hojarutaAsunto')
  const fechaIniHojaRutaFiltro: Date | null = watch('fechaIniHojaRuta')
  const fechaFinHojaRutaFiltro: Date | null = watch('fechaFinHojaRuta')
  const clasificacionListaFiltro: ListaType = watch('clasificacionLista')
  const tipoDocumentoListaFiltro: ListaType = watch('tipoDocumentoLista')
  const compartidoFiltro: string | undefined = watch('compartido')
  const creadoPorFiltro: string | undefined = watch('creadoPor')

  // Acción realizada
  const accionRealizadaFiltro: optionType[] | null | undefined =
    watch('accionRealizada')

  const actualizacionFiltros = useDebouncedCallback(onChange, 1000)

  useEffect(() => {
    const nuevoFiltro: { [key: string]: string } = {}
    //DOCUMENTO
    if (citeFiltro) {
      nuevoFiltro['cite'] = citeFiltro
    }
    if (asuntoFiltro) {
      nuevoFiltro['asunto'] = asuntoFiltro
    }
    if (idTipoPlantillaFiltro) {
      nuevoFiltro['idTipoPlantilla'] = idTipoPlantillaFiltro
    }
    if (fechaIniFiltro && esFechaValida(dayjs(fechaIniFiltro))) {
      nuevoFiltro['fechaIni'] = dateConvertirString(fechaIniFiltro)
    }
    if (fechaFinFiltro && esFechaValida(dayjs(fechaFinFiltro))) {
      if (esValidoFechaFin(fechaFinFiltro, fechaIniFiltro)) {
        nuevoFiltro['fechaFin'] = dateConvertirString(fechaFinFiltro)
      }
    }
    if (clasificacionFiltro) {
      nuevoFiltro['clasificacion'] = clasificacionFiltro
    }

    if (tabBandeja === TAB_BANDEJA_REPOSITORIO) {
      if (regionalFiltro && typeof regionalFiltro === 'object') {
        nuevoFiltro['regional'] = regionalFiltro.value
      }

      if (idUsuarioFiltro && typeof idUsuarioFiltro === 'object') {
        if (idRegionalAnterior === nuevoFiltro['regional']) {
          nuevoFiltro['idUsuario'] = idUsuarioFiltro.value
        }
      }

      if (estadoFiltro) {
        nuevoFiltro['estado'] = estadoFiltro
      }
    }

    if (compartidoFiltro) {
      nuevoFiltro['compartido'] = compartidoFiltro
    }

    if (creadoPorFiltro) {
      nuevoFiltro['creadoPor'] = creadoPorFiltro
    }

    if (clasificacionListaFiltro && clasificacionListaFiltro.length > 0) {
      const clasificacionLista = clasificacionListaFiltro.map((x) => x.value)
      nuevoFiltro['clasificacionLista'] = clasificacionLista.join(',')
    }

    if (tipoDocumentoListaFiltro && tipoDocumentoListaFiltro.length > 0) {
      const tipoDocumentoLista = tipoDocumentoListaFiltro.map((x) => x.value)
      nuevoFiltro['tipoDocumentoLista'] = tipoDocumentoLista.join(',')
    }

    // Acción realizada
    if (accionRealizadaFiltro && accionRealizadaFiltro.length > 0) {
      const accionRealizadaLista = accionRealizadaFiltro.map((x) => x.value)
      nuevoFiltro['accionRealizada'] = accionRealizadaLista.join(',')
    }

    //HOJA DE RUTA
    if (hojarutaCiteFiltro) {
      nuevoFiltro['hojarutaCite'] = hojarutaCiteFiltro
    }
    hojarutaAsuntoFiltro
    if (hojarutaAsuntoFiltro) {
      nuevoFiltro['hojarutaAsunto'] = hojarutaAsuntoFiltro
    }

    if (
      fechaIniHojaRutaFiltro &&
      esFechaValida(dayjs(fechaIniHojaRutaFiltro))
    ) {
      nuevoFiltro['fechaIniHojaRuta'] = dateConvertirString(
        fechaIniHojaRutaFiltro
      )
    }
    if (
      fechaFinHojaRutaFiltro &&
      esFechaValida(dayjs(fechaFinHojaRutaFiltro))
    ) {
      if (esValidoFechaFin(fechaFinHojaRutaFiltro, fechaIniHojaRutaFiltro)) {
        nuevoFiltro['fechaFinHojaRuta'] = dateConvertirString(
          fechaFinHojaRutaFiltro
        )
      }
    }
    actualizacionFiltros(nuevoFiltro)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    citeFiltro,
    asuntoFiltro,
    idTipoPlantillaFiltro,
    fechaIniFiltro,
    fechaFinFiltro,
    clasificacionFiltro,
    regionalFiltro,
    idUsuarioFiltro,
    estadoFiltro,
    hojarutaCiteFiltro,
    hojarutaAsuntoFiltro,
    fechaIniHojaRutaFiltro,
    fechaFinHojaRutaFiltro,
    clasificacionListaFiltro,
    tipoDocumentoListaFiltro,
    compartidoFiltro,
    creadoPorFiltro,
    accionRealizadaFiltro,
  ])

  return (
    <Card
      sx={{
        p: { xs: 1, sm: 2 },
        bgcolor: bgcolorBackground,
        border: `solid ${theme.palette.divider} 1px`,
      }}
    >
      <TituloFiltro titulo={titulo1} />

      <Grid container direction="row" spacing={1} px={1} pb={1}>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'cite'}
            name={'cite'}
            placeholder={`Ej. ${entidad.sigla || ''}/NI/UGAT/IT/0001`}
            control={control}
            bgcolor={bgcolorInput}
            variant={'outlined'}
            clearable
            disabled={cargando}
            label={'CITE'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={5}>
          <FormInputText
            id={'asunto'}
            name={'asunto'}
            placeholder={'Ej. Solicitud de activos'}
            control={control}
            bgcolor={bgcolorInput}
            variant={'outlined'}
            clearable
            disabled={cargando}
            label={'Asunto'}
          />
        </Grid>
        {tabBandeja === TAB_BANDEJA_MIS_DOCUMENTOS && (
          <Grid item xs={12} sm={12} md={3} p={1}>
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
        <Grid item xs={12} sm={6} md={3}>
          <FormInputAutocompleteChecklist
            id={'tipoDocumentoLista'}
            control={control}
            name={'tipoDocumentoLista'}
            bgcolor={'background.paper'}
            variant={'outlined'}
            label="Tipo de documento"
            disabled={loadingSelectTipo || cargando}
            options={tipoDocumentosOptions}
            cerrarAutomaticamente={false}
            accionCerrar={() => {}}
            mostrarChipInicial={true}
            limitTags={0}
          />
        </Grid>

        <Grid item xs={6} sm={6} md={4} lg={3}>
          <FormInputDate
            id={'fechaIni'}
            control={control}
            name="fechaIni"
            label="Fecha inicio"
            bgcolor={bgcolorInput}
            variant="outlined"
            disabled={cargando}
          />
        </Grid>

        <Grid item xs={6} sm={6} md={4} lg={3}>
          <FormInputDate
            id={'fechaFin'}
            control={control}
            name="fechaFin"
            label="Fecha fin"
            variant="outlined"
            bgcolor={bgcolorInput}
            disabled={!fechaIniFiltro || cargando}
            minDate={dayjs(fechaIniFiltro)}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <FormInputAutocompleteChecklist
            id={'clasificacionLista'}
            control={control}
            name={'clasificacionLista'}
            bgcolor={'background.paper'}
            variant={'outlined'}
            label={'Clasificación'}
            disabled={loadingSelectClasificacion || cargando}
            options={clasificacionOptions}
            cerrarAutomaticamente={false}
            accionCerrar={() => {}}
            mostrarChipInicial={true}
            limitTags={0}
          />
        </Grid>

        {tabBandeja === TAB_BANDEJA_ACCESOS && (
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <FormInputText
              id={'creadoPor'}
              name={'creadoPor'}
              control={control}
              bgcolor="background.paper"
              variant={'outlined'}
              clearable
              disabled={cargando}
              placeholder={'Ej.: Juan Perez'}
              label={'Creado por'}
            />
          </Grid>
        )}

        {tabBandeja == TAB_BANDEJA_MIS_DOCUMENTOS && (
          <Grid item xs={12} sm={6} md={3}>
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

        {tabBandeja == TAB_BANDEJA_REPOSITORIO && (
          <>
            <Grid item xs={12} sm={6} md={4}>
              <FormInputAutocomplete
                id={'regional'}
                control={control}
                name="regional"
                label={'Seleccionar regional'}
                searchIcon
                freeSolo
                loading={loadingSelectRegional}
                newValues
                variant="outlined"
                bgcolor={bgcolorInput}
                forcePopupIcon
                disabled={cargando}
                options={regionalesData}
                isOptionEqualToValue={(option, value) =>
                  option.value === value.value
                }
                getOptionLabel={(option) => option.label}
                renderOption={(option) => <>{option.label}</>}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={5}>
              <FormInputAutocomplete
                id={'idUsuario'}
                control={control}
                name="idUsuario"
                label={'Seleccionar usuario de creación'}
                searchIcon
                freeSolo
                newValues
                loadingMoreOptions={loadingUsuario}
                variant="outlined"
                disabled={!watch('regional') || loadingUsuario}
                bgcolor={bgcolorInput}
                forcePopupIcon
                onScrollEnd={handleScrollUsuario}
                options={dataGruposAsignar}
                isOptionEqualToValue={(option, value) =>
                  option.value === value.value
                }
                onInputChange={(event, value) => {
                  if (event?.type === 'change') {
                    //debouncedInputAsignacion()
                  }
                  if (event?.type === 'click' && value === '') {
                    //debouncedInputAsignacion()
                  }
                }}
                getOptionLabel={(option) => option.label}
                renderOption={(option) => <>{option.label}</>}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormInputDropdown
                id={'estado'}
                name="estado"
                control={control}
                label="Estado"
                variant="outlined"
                bgcolor={bgcolorInput}
                options={opcionesEstado}
                clearable
                disabled={cargando}
              />
            </Grid>
          </>
        )}
      </Grid>
      <div>
        <Accordion
          expanded={mostrarFiltroSecundario}
          sx={{ bgcolor: bgcolorBackground }}
        >
          <TituloFiltro
            titulo={titulo2}
            tituloReact={
              <Box
                sx={{
                  border: `1px solid ${theme.palette.primary.main}`,
                  borderRadius: '50%',
                  ml: 1,
                }}
              >
                <IconoTooltip
                  id={`id-mostrar-filtro-extendido`}
                  name={'mostrarFiltroSecundario'}
                  titulo={
                    mostrarFiltroSecundario
                      ? 'ocultar filtro'
                      : 'mostrar filtro'
                  }
                  color={'primary'}
                  accion={() => {
                    cambiarMostrarFiltroSecundario(!mostrarFiltroSecundario)
                  }}
                  icono={
                    mostrarFiltroSecundario
                      ? 'keyboard_arrow_up'
                      : 'keyboard_arrow_down'
                  }
                  padingIconButon="0px"
                />
              </Box>
            }
          />

          <AccordionDetails sx={{ m: 0, p: 0 }}>
            <Grid container direction="row" spacing={1} px={1}>
              <Grid item xs={12} sm={6} md={4}>
                <FormInputText
                  id={'hojarutaCite'}
                  control={control}
                  name={'hojarutaCite'}
                  label={'Nº de hoja de ruta'}
                  placeholder={`Ej. ${entidad.sigla || ''}/NI/UGAT/IT/0001`}
                  variant="outlined"
                  bgcolor={bgcolorInput}
                  clearable
                  disabled={cargando}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <FormInputText
                  id={'hojarutaAsunto'}
                  control={control}
                  name={'hojarutaAsunto'}
                  label={'Asunto'}
                  placeholder="Ej. Informe"
                  variant="outlined"
                  bgcolor={bgcolorInput}
                  clearable
                  disabled={cargando}
                />
              </Grid>
              <Grid item xs={6} sm={6} md={2}>
                <FormInputDate
                  id={'fechaIniHojaRuta'}
                  control={control}
                  name="fechaIniHojaRuta"
                  label="Fecha inicio"
                  variant="outlined"
                  bgcolor={bgcolorInput}
                  disabled={cargando}
                />
              </Grid>

              <Grid item xs={6} sm={6} md={2}>
                <FormInputDate
                  id={'fechaFinHojaRuta'}
                  control={control}
                  name="fechaFinHojaRuta"
                  label="Fecha fin"
                  variant="outlined"
                  bgcolor={bgcolorInput}
                  disabled={!fechaIniHojaRutaFiltro || cargando}
                  minDate={dayjs(fechaIniHojaRutaFiltro)}
                />
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      </div>
    </Card>
  )
}

export const FiltroRepositorioDocumentos = MyComponent
