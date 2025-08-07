import { Card, Grid, useTheme } from '@mui/material'
import { FormInputDate, FormInputText, optionType } from '@/components/form'
import { useForm } from 'react-hook-form'
import { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { useEstado } from '@/hooks/useEstado'
import { tipoOptionsType } from '@/app/admin/(configuracion)/tipos-documento/ui/TipoDocumentoForm'
import { Constantes, LIMITE_DATOS_AUTOCOMPLETE } from '@/config/Constantes'
import { TipoDocumentoCRUDType } from '@/app/admin/(configuracion)/tipos-documento/types/TipoDocumentoCRUDType'
import dayjs, { Dayjs } from 'dayjs'
import { useSession } from '@/hooks'
import { FormInputAutocompleteChecklist } from '@/components/form/FormInputAutocompleteChecklist'
import { useCompartir } from '@/context/CompartirProvider'
import { useAuth } from '@/context/AuthProvider'

const TAB_BANDEJA_DOCUMENTOS = 0
const TAB_BANDEJA_HOJAS_RUTA = 1

type ListaType = optionType[] | null | undefined
export interface FiltroRepositorioDocumentosType {
  cite: string
  asunto: string
  fechaIni: Date | null
  fechaFin: Date | null
  estadoDocLista?: optionType[] | null
  compartidoPorLista?: optionType[] | null
  clasificacionLista?: optionType[] | null
  tipoDocumentoLista?: optionType[] | null

  //hoja de ruta
  citeHR: string
  asuntoHR: string
  estadoHRLista?: optionType[] | null
}

export interface GrupoAsignar {
  id: string
  nombre: string
}

type Props = {
  filtros: { [key: string]: string }
  mostrarFiltro: boolean
  onChange: (filtros: { [key: string]: string }) => void
  cargando?: boolean
  tabBandeja?: number
}

export const FiltroRepositorioCompartidos = ({
  filtros,
  mostrarFiltro,
  onChange,
  cargando,
  tabBandeja = TAB_BANDEJA_DOCUMENTOS,
}: Props) => {
  const { entidad } = useAuth()
  const theme = useTheme()
  const { accionPeticionUsuariosParaCompartir } = useCompartir()
  const { sesionPeticionDatos } = useSession()
  const { EstadoDocumentoCompartido, EstadoHojaRutaCompartido } = useEstado()

  const opcionesEstadoDocumentos = Object.keys(EstadoDocumentoCompartido).map(
    (key) => {
      return {
        key: key,
        value: key,
        label: EstadoDocumentoCompartido[key].label,
      }
    }
  )
  const opcionesEstadoHojaRuta = Object.keys(EstadoHojaRutaCompartido).map(
    (key) => {
      return {
        key: key,
        value: key,
        label: EstadoHojaRutaCompartido[key].label,
      }
    }
  )

  const { control, watch, reset } = useForm<FiltroRepositorioDocumentosType>({
    defaultValues: {
      cite: '',
      asunto: '',
      fechaIni: null,
      fechaFin: null,
      estadoDocLista: [],
      compartidoPorLista: [],
      clasificacionLista: [],
      tipoDocumentoLista: [],
      // hojas ruta
      citeHR: '',
      asuntoHR: '',
      estadoHRLista: [],
    },
  })

  const [filtroInicializado, setFiltroInicializado] = useState(false)
  const [tipoDocOptions, setTipoDocOptions] = useState<optionType[]>([])
  const [loadingSelectTipo, setLoadingSelectTipo] = useState<boolean>(false)
  const [clasificOpions, setClasificOpions] = useState<optionType[]>([])
  const [loadingClasificacion, setLoadingClasific] = useState<boolean>(false)
  const [usersOptions, setUsersOptions] = useState<optionType[]>([])
  const [paginaTipo] = useState<number>(1)

  const obtenerFiltroTipo = async () => {
    if (tipoDocOptions.length > 0) return tipoDocOptions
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
    setTipoDocOptions(datos)
    setLoadingSelectTipo(false)
    return datos
  }

  const obtenerFiltroClasiDocs = async () => {
    if (clasificOpions.length > 0) return clasificOpions
    setLoadingClasific(true)
    const { datos: datosClasificacion } = await sesionPeticionDatos<
      tipoOptionsType[]
    >({
      url: `${Constantes.baseUrl}/parametros/CLASIFICACION/listado`,
    })
    setLoadingClasific(false)

    const datos: optionType[] = datosClasificacion
      ? datosClasificacion?.map((item) => ({
          key: item.id,
          value: item.codigo,
          label: item.nombre,
        }))
      : []

    setClasificOpions(datos)
    return datos
  }

  const peticionObtenerUsuarios = async (opt: {
    filtro?: string
    actualizar?: boolean
  }) => {
    if (usersOptions.length > 0 && !opt.actualizar) {
      return usersOptions
    }
    const usuariosOptions = await accionPeticionUsuariosParaCompartir({
      filtro: opt.filtro,
      usuariosDisable: [],
    })
    setUsersOptions(usuariosOptions.data)
    return usuariosOptions.data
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
      const init = async () => {
        setFiltroInicializado(true)
        const tipoDocumento = await obtenerFiltroTipo()
        const clasificacion = await obtenerFiltroClasiDocs()
        const usersOptions = await peticionObtenerUsuarios({})

        const valores = (filtroKey: string, opciones: optionType[]) => {
          const listaFiltro = filtros[filtroKey]?.split(',') || []
          return opciones.filter((opcion) => listaFiltro.includes(opcion.value))
        }

        const estadoList = valores('estadoDocLista', opcionesEstadoDocumentos)
        const clasificacionList = valores('clasificacionLista', clasificacion)
        const tipoList = valores('tipoDocumentoLista', tipoDocumento)
        const compartidoLis = valores('compartidoPorLista', usersOptions)

        //hojas ruta
        const estadoListHR = valores('estadoHRLista', opcionesEstadoHojaRuta)

        //PARA LA VALIDACION DE LA FECHA FIN:
        const valFechaFin = validarFechaFin(
          filtros['fechaFin'],
          filtros['fechaIni']
        )

        const formDataInicial = {
          cite: filtros['cite'] || '',
          asunto: filtros['asunto'] || '',
          estadoDocLista: estadoList,
          compartidoPorLista: compartidoLis,
          clasificacionLista: clasificacionList,
          tipoDocumentoLista: tipoList,
          fechaIni: stringConvertirDate(filtros['fechaIni']),
          fechaFin: valFechaFin,
          //hojas ruta
          estadoHRLista: estadoListHR,
          citeHR: filtros['citeHR'] || '',
          asuntoHR: filtros['asuntoHR'] || '',
        }
        reset(formDataInicial)
      }

      init()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostrarFiltro, filtros, filtroInicializado, tabBandeja])

  const citeFiltro: string | undefined = watch('cite')
  const asuntoFiltro: string | undefined = watch('asunto')
  const fechaIniFiltro: Date | null = watch('fechaIni')
  const fechaFinFiltro: Date | null = watch('fechaFin')
  const compartidoPorListaFiltro: ListaType = watch('compartidoPorLista')
  const estadoDocumentoListaFiltro: ListaType = watch('estadoDocLista')
  const clasificacionListaFiltro: ListaType = watch('clasificacionLista')
  const tipoDocumentoListaFiltro: ListaType = watch('tipoDocumentoLista')
  //hojas ruta
  const citeHRFiltro: string | undefined = watch('citeHR')
  const asuntoHRFiltro: string | undefined = watch('asuntoHR')
  const estadoHojaRutaListaFiltro: ListaType = watch('estadoHRLista')

  const addUniqueUsuarios = (newData: optionType[]) => {
    setUsersOptions((prevUsuarios) => {
      const idsExistentes = new Set(
        prevUsuarios.map((usuario) => usuario.value)
      )
      const nuevosUsuarios = newData.filter(
        (usuario) => !idsExistentes.has(usuario.value)
      )
      return [...prevUsuarios, ...nuevosUsuarios]
    })
  }

  const actualizacionFiltros = useDebouncedCallback(onChange, 1500)

  useEffect(() => {
    const nuevoFiltro: { [key: string]: string } = {}

    const agregarFiltro = (
      key: string,
      valor?: string | optionType[] | null
    ) => {
      if (valor) {
        if (Array.isArray(valor)) {
          if (valor.length > 0)
            nuevoFiltro[key] = valor.map((x) => x.value).join(',')
        } else {
          nuevoFiltro[key] = valor
        }
      }
    }
    agregarFiltro('cite', citeFiltro)
    agregarFiltro('asunto', asuntoFiltro)
    agregarFiltro('estadoDocLista', estadoDocumentoListaFiltro)
    agregarFiltro('clasificacionLista', clasificacionListaFiltro)
    agregarFiltro('tipoDocumentoLista', tipoDocumentoListaFiltro)

    if (fechaIniFiltro && esFechaValida(dayjs(fechaIniFiltro))) {
      nuevoFiltro['fechaIni'] = dateConvertirString(fechaIniFiltro)
    }
    if (fechaFinFiltro && esFechaValida(dayjs(fechaFinFiltro))) {
      if (esValidoFechaFin(fechaFinFiltro, fechaIniFiltro)) {
        nuevoFiltro['fechaFin'] = dateConvertirString(fechaFinFiltro)
      }
    }
    if (compartidoPorListaFiltro && compartidoPorListaFiltro.length > 0) {
      const compartidoPorLista = compartidoPorListaFiltro.map((x) => x.value)
      nuevoFiltro['compartidoPorLista'] = compartidoPorLista.join(',')
      addUniqueUsuarios(compartidoPorListaFiltro)
    }

    //hojas ruta
    agregarFiltro('estadoHRLista', estadoHojaRutaListaFiltro)
    agregarFiltro('citeHR', citeHRFiltro)
    agregarFiltro('asuntoHR', asuntoHRFiltro)

    actualizacionFiltros(nuevoFiltro)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    citeFiltro,
    asuntoFiltro,
    fechaIniFiltro,
    fechaFinFiltro,
    compartidoPorListaFiltro,
    clasificacionListaFiltro,
    tipoDocumentoListaFiltro,
    estadoDocumentoListaFiltro,
    //hojas ruta
    estadoHojaRutaListaFiltro,
    citeHRFiltro,
    asuntoHRFiltro,
  ])

  const debouncedCompartidoPor = useDebouncedCallback((filtro?: string) => {
    peticionObtenerUsuarios({ filtro, actualizar: true })
  }, 1300)

  return (
    <Card
      sx={{
        p: 1.5,
        border: `solid ${theme.palette.divider} 1px`,
      }}
    >
      <Grid container direction="row">
        {tabBandeja === TAB_BANDEJA_DOCUMENTOS && (
          <>
            <Grid item xs={12} sm={12} md={4} p={0.5}>
              <FormInputText
                id={'cite'}
                name={'cite'}
                placeholder={`Ej. ${entidad.sigla || ''}/NI/UGAT/IT/0001`}
                control={control}
                variant={'outlined'}
                clearable
                disabled={cargando}
                label={'Documento - CITE'}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4} p={0.5}>
              <FormInputText
                id={'asunto'}
                name={'asunto'}
                placeholder={'Ej. Informe'}
                control={control}
                variant={'outlined'}
                clearable
                disabled={cargando}
                label={'Asunto'}
              />
            </Grid>
          </>
        )}

        {tabBandeja === TAB_BANDEJA_HOJAS_RUTA && (
          <>
            <Grid item xs={12} sm={12} md={4} p={0.5}>
              <FormInputText
                id={'citeHR'}
                name={'citeHR'}
                placeholder={`Ej. ${entidad.sigla || ''}/NI/UGAT/IT/0001`}
                control={control}
                variant={'outlined'}
                clearable
                disabled={cargando}
                label={'Hoja de ruta'}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4} p={0.5}>
              <FormInputText
                id={'asuntoHR'}
                name={'asuntoHR'}
                placeholder={'Ej. Informes'}
                control={control}
                variant={'outlined'}
                clearable
                disabled={cargando}
                label={'Asunto'}
              />
            </Grid>
          </>
        )}

        <Grid item xs={12} sm={6} md={4} p={0.5}>
          <FormInputAutocompleteChecklist
            id={'compartidoPorLista'}
            control={control}
            name={'compartidoPorLista'}
            variant={'outlined'}
            label={'Compartido por'}
            disabled={cargando}
            options={usersOptions}
            cerrarAutomaticamente={false}
            filtro={(value) => {
              debouncedCompartidoPor(value)
            }}
            accionCerrar={() => {}}
            mostrarChipInicial={true}
            limitTags={0}
          />
        </Grid>

        {tabBandeja === TAB_BANDEJA_DOCUMENTOS && (
          <>
            <Grid item xs={12} sm={6} md={4} lg={3} p={0.5}>
              <FormInputAutocompleteChecklist
                id={'tipoDocumentoLista'}
                control={control}
                name={'tipoDocumentoLista'}
                variant={'outlined'}
                label="Tipo de documento"
                disabled={loadingSelectTipo || cargando}
                options={tipoDocOptions}
                cerrarAutomaticamente={false}
                accionCerrar={() => {}}
                mostrarChipInicial={true}
                limitTags={0}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4} lg={3} p={0.5}>
              <FormInputAutocompleteChecklist
                id={'clasificacionLista'}
                control={control}
                name={'clasificacionLista'}
                bgcolor={'background.paper'}
                variant={'outlined'}
                label={'Clasificación'}
                disabled={loadingClasificacion || cargando}
                options={clasificOpions}
                cerrarAutomaticamente={false}
                accionCerrar={() => {}}
                mostrarChipInicial={true}
                limitTags={0}
              />
            </Grid>
          </>
        )}

        <Grid item xs={12} sm={6} md={4} lg={3} p={0.5}>
          <FormInputDate
            id={'fechaIni'}
            control={control}
            name="fechaIni"
            label="Fecha inicio"
            variant="outlined"
            disabled={cargando}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3} p={0.5}>
          <FormInputDate
            id={'fechaFin'}
            control={control}
            name="fechaFin"
            label="Fecha fin"
            variant="outlined"
            disabled={!fechaIniFiltro || cargando}
            minDate={dayjs(fechaIniFiltro)}
          />
        </Grid>

        {tabBandeja === TAB_BANDEJA_DOCUMENTOS && (
          <Grid item xs={12} sm={6} md={4} lg={3} p={0.5}>
            <FormInputAutocompleteChecklist
              id={'estadoDocLista'}
              control={control}
              name={'estadoDocLista'}
              bgcolor={'background.paper'}
              variant={'outlined'}
              label={'Estado'}
              disabled={cargando}
              options={opcionesEstadoDocumentos}
              cerrarAutomaticamente={false}
              accionCerrar={() => {}}
              mostrarChipInicial={true}
              limitTags={0}
            />
          </Grid>
        )}

        {tabBandeja === TAB_BANDEJA_HOJAS_RUTA && (
          <Grid item xs={12} sm={6} md={4} lg={3} p={0.5}>
            <FormInputAutocompleteChecklist
              id={'estadoHRLista'}
              control={control}
              name={'estadoHRLista'}
              bgcolor={'background.paper'}
              variant={'outlined'}
              label={'Estado'}
              disabled={cargando}
              options={opcionesEstadoHojaRuta}
              cerrarAutomaticamente={false}
              accionCerrar={() => {}}
              mostrarChipInicial={true}
              limitTags={0}
            />
          </Grid>
        )}
      </Grid>
    </Card>
  )
}
