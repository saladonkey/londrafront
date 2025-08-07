import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Grid } from '@mui/material'
import { useDebouncedCallback } from 'use-debounce'
import { RolType } from '../types/usuariosCRUDTypes'
import {
  FormInputDropdown,
  FormInputText,
  optionType,
} from 'src/components/form'
import { Constantes } from '@/config/Constantes'
import { useSession } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import { FormInputAutocompleteChecklist } from '@/components/form/FormInputAutocompleteChecklist'
import { imprimir } from '@/utils/imprimir'
import { FiltroType } from '@/context/QueryParamsProvider'

type optionTypeOrganismo = optionType
type optionTypeCargo = optionType & {
  metadata: {
    idOrganismo: string
  }
}

const LISTA_FILTROS = [
  'nroDocumento',
  'usuario',
  'estado',
  'idsRolLista',
  'idsOrganismoLista',
  'idsCargoLista',
]

export const limpiarFiltroUsuarios = (filtro?: FiltroType) => {
  if (!filtro) return undefined
  return Object.keys(filtro).reduce((result, key) => {
    if (LISTA_FILTROS.includes(key)) result[key] = filtro[key]
    return result
  }, {} as FiltroType)
}

type Props = {
  filtros: { [key: string]: string }
  mostrarFiltro: boolean
  onChange: (
    nuevoFiltro: FiltroType,
    sonIguales: (filtroA: FiltroType, filtroB: FiltroType) => boolean
  ) => void
  cargando?: boolean
}

export const FiltroUsuarios = ({
  filtros,
  mostrarFiltro,
  onChange,
  cargando,
}: Props) => {
  const { control, watch, setValue, reset } = useForm({
    defaultValues: {
      nroDocumento: '',
      usuario: '',
      estado: '',
      idOrganismo: null as optionTypeOrganismo | null,
      idCargo: null as optionTypeCargo | null,
      rolLista: [] as optionType[] | [],
      organismoLista: [] as optionType[] | [],
      cargoLista: [] as optionTypeCargo[] | [],
    },
  })

  const { regionalSeleccionada } = useAuth()
  const [filtroInicializado, setFiltroInicializado] = useState(false)

  const sonIguales = (filtroA: FiltroType, filtroB: FiltroType) => {
    // Esto es para que no se actualice dos veces la página (al dar F5)
    if (!filtroInicializado) return true

    return !LISTA_FILTROS.some((key) => filtroA[key] !== filtroB[key])
  }

  useEffect(() => {
    if (!mostrarFiltro) {
      reset({})
      setTimeout(() => onChange({}, sonIguales), 500)
    }
    if (mostrarFiltro) {
      const init = async () => {
        setFiltroInicializado(true)
        const { organismos, cargos, roles } =
          await obtenerTodosFiltros(filtroInicializado)

        // ORGANISMO
        const organismoSeleccionado = organismos.find(
          (x) => x.value === filtros['idOrganismo']
        )

        // CARGO
        const cargoSeleccionado = cargos.find(
          (x) => x.value === filtros['idCargo']
        )

        // ROLES LISTA
        let rolListaFiltrados: optionType[] = []
        if (filtros['idsRolLista']) {
          const listaRolFiltro = filtros['idsRolLista'].split(',')
          const rolListaSeleccionados: optionType[] = roles.map((rol) => ({
            key: rol.id,
            value: rol.id,
            label: rol.nombre,
          }))
          rolListaFiltrados = rolListaSeleccionados.filter((option) =>
            listaRolFiltro.includes(option.value)
          )
        }

        // ORGANISMO LISTA
        let organismoListaFiltrados: optionType[] = []
        if (filtros['idsOrganismoLista']) {
          const listaOrgFiltro = filtros['idsOrganismoLista'].split(',')
          organismoListaFiltrados = organismos.filter((option) =>
            listaOrgFiltro.includes(option.value)
          )
        }

        // CARGOS LISTA
        let cargoListaFiltrados: optionTypeCargo[] = []
        if (filtros['idsCargoLista']) {
          const listaCargFiltro = filtros['idsCargoLista'].split(',')
          cargoListaFiltrados = cargos.filter((option) =>
            listaCargFiltro.includes(option.value)
          )
        }

        // OPCIONES DE CARGO POR DEFECTO
        if (filtros['idsOrganismoLista']) {
          const orgLista = filtros['idsOrganismoLista'].split(',')
          const cargosFiltrados = cargos.filter((cargo) =>
            orgLista.includes(cargo.metadata.idOrganismo)
          )
          setCargosConFiltro(cargosFiltrados)
          setTotalDatosCargos(cargosFiltrados.length)
        } else {
          setCargosConFiltro(cargos)
          setTotalDatosCargos(cargos.length)
        }

        const formDataInicial = {
          nroDocumento: filtros['nroDocumento'] || '',
          usuario: filtros['usuario'] || '',
          estado: filtros['estado'] || '',
          idOrganismo: organismoSeleccionado || null,
          idCargo: cargoSeleccionado || null,
          rolLista: rolListaFiltrados,
          organismoLista: organismoListaFiltrados,
          cargoLista: cargoListaFiltrados,
        }
        reset(formDataInicial)
      }
      init()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostrarFiltro, filtros, filtroInicializado])

  const [totalDatosOrganismos, setTotalDatosOrganismos] = useState<number>(0)
  const [totalDatosRoles, setTotalDatosRoles] = useState<number>(0)
  const [totalDatosCargos, setTotalDatosCargos] = useState<number>(0)

  const { sesionPeticionDatos } = useSession()
  const [todosOrganismos, setTodosOrganismos] = useState<optionTypeOrganismo[]>(
    []
  )
  const [loadingSelectOrganismo, setLoadingSelectOrganismo] =
    useState<boolean>(false)
  const [rolesDisponibles, setRolesDisponibles] = useState<RolType[]>([])
  const [todosCargos, setTodosCargos] = useState<optionTypeCargo[]>([])
  const [cargosConFiltro, setCargosConFiltro] = useState<optionTypeCargo[]>([])
  const [loadingSelectCargo, setLoadingSelectCargo] = useState<boolean>(false)
  const opcionesEstado = [
    { key: 'Activo', label: 'ACTIVO', value: 'ACTIVO' },
    { key: 'Inactivo', label: 'INACTIVO', value: 'INACTIVO' },
  ]

  const filtroNroDocumentoWatch: string | undefined = watch('nroDocumento')
  const filtroUsuarioWatch: string | undefined = watch('usuario')
  const filtroEstadoWatch: string | undefined = watch('estado')
  const filtroOrganismoWatch: optionType | null = watch('idOrganismo')
  const filtroCargoWatch: optionType | null = watch('idCargo')
  const filtroRolListaWatch: optionType[] | null = watch('rolLista')
  const filtroOrganismoListaWatch: optionType[] | null = watch('organismoLista')
  const filtroCargoListaWatch: optionTypeCargo[] | null = watch('cargoLista')

  const actualizacionFiltros = useDebouncedCallback(onChange, 1000)

  const obtenerTodosFiltros = async (filtroInicializado: boolean) => {
    if (filtroInicializado) {
      return {
        organismos: todosOrganismos,
        cargos: todosCargos,
        roles: rolesDisponibles,
      }
    }
    // OBTENER ORGANISMOS
    setLoadingSelectOrganismo(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: optionTypeOrganismo[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/organigrama/unidades-organizacionales/filtros`,
      params: {
        idRegional: regionalSeleccionada?.value,
      },
    })
    setLoadingSelectOrganismo(false)
    if (!esCorrecto || !datos) return { organismos: [], cargos: [], roles: [] }

    setTodosOrganismos(datos.filas)
    setTotalDatosOrganismos(datos.total)

    // OBTENER CARGOS
    setLoadingSelectCargo(true)
    const { esCorrecto: esCorrectoCargos, datos: datosCargos } =
      await sesionPeticionDatos<{
        filas: optionTypeCargo[]
        total: number
      }>({
        url: `${Constantes.baseUrl}/admin/cargos/filtros`,
        params: {
          idRegional: regionalSeleccionada?.value,
        },
      })
    setLoadingSelectCargo(false)
    if (!esCorrectoCargos || !datosCargos)
      return { organismos: [], cargos: [], roles: [] }
    setTodosCargos(datosCargos.filas)
    setTotalDatosCargos(datosCargos.total)

    // OBTENER ROLES
    const { esCorrecto: esCorrectoRoles, datos: datosRoles } =
      await sesionPeticionDatos<RolType[]>({
        url: `${Constantes.baseUrl}/admin/usuarios-internos/roles`,
      })
    if (!esCorrectoRoles || !datosRoles)
      return { organismos: [], cargos: [], roles: [] }
    setRolesDisponibles(datosRoles)
    setTotalDatosRoles(datosRoles.length)

    return {
      organismos: datos.filas,
      cargos: datosCargos.filas,
      roles: datosRoles,
    }
  }

  useEffect(() => {
    const nuevoFiltro: { [key: string]: string } = {}
    if (filtroNroDocumentoWatch) {
      nuevoFiltro['nroDocumento'] = filtroNroDocumentoWatch
    }
    if (filtroUsuarioWatch) {
      nuevoFiltro['usuario'] = filtroUsuarioWatch
    }
    if (filtroEstadoWatch) {
      nuevoFiltro['estado'] = filtroEstadoWatch
    }
    if (filtroOrganismoWatch) {
      nuevoFiltro['idOrganismo'] = filtroOrganismoWatch.value
    }
    if (filtroCargoWatch) {
      nuevoFiltro['idCargo'] = filtroCargoWatch.value
    }

    if (filtroRolListaWatch && filtroRolListaWatch.length > 0) {
      const rolLista = filtroRolListaWatch.map((option) => option.value)
      nuevoFiltro['idsRolLista'] = rolLista.join(',')
    }

    if (filtroOrganismoListaWatch && filtroOrganismoListaWatch.length > 0) {
      const orgLista = filtroOrganismoListaWatch.map((option) => option.value)
      nuevoFiltro['idsOrganismoLista'] = orgLista.join(',')
    }

    if (filtroCargoListaWatch && filtroCargoListaWatch.length > 0) {
      const cargLista = filtroCargoListaWatch.map((option) => option.value)
      nuevoFiltro['idsCargoLista'] = cargLista.join(',')
    }

    actualizacionFiltros(nuevoFiltro, sonIguales)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filtroNroDocumentoWatch,
    filtroUsuarioWatch,
    filtroOrganismoWatch,
    filtroCargoWatch,
    filtroEstadoWatch,
    filtroRolListaWatch,
    filtroOrganismoListaWatch,
    filtroCargoListaWatch,
  ])

  return (
    <Box>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'nroDocumento'}
            name={'nroDocumento'}
            control={control}
            label={'Nro. documento'}
            bgcolor={'background.paper'}
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'nombre'}
            name={'usuario'}
            control={control}
            label={'Nombre'}
            bgcolor={'background.paper'}
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputDropdown
            id="estado"
            name="estado"
            control={control}
            label="Estado"
            options={opcionesEstado}
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputAutocompleteChecklist
            id={'rolLista'}
            control={control}
            name={'rolLista'}
            bgcolor={'background.paper'}
            variant={'outlined'}
            label={'Roles'}
            disabled={false}
            options={rolesDisponibles.map((rol) => ({
              key: rol.id,
              value: rol.id,
              label: rol.nombre,
            }))}
            accionCerrar={() => {
              imprimir(`👀 cerrar`)
            }}
            searchIcon
            mostrarCheckList={true}
            limitTags={0}
            cerrarAutomaticamente={false}
            posicionSelecciodados={'end'}
            mostrarChipInicial={false}
            mostrarChip={false}
            colorChip={'default'}
            variantChip={'filled'}
            totalDatos={totalDatosRoles}
          />
        </Grid>

        <Grid item xs={12} sm={12} md={4}>
          <FormInputAutocompleteChecklist
            id={'organismoLista'}
            control={control}
            name={'organismoLista'}
            bgcolor={'background.paper'}
            variant={'outlined'}
            label={'Unidad Organizacional'}
            disabled={false}
            options={todosOrganismos}
            onChange={() => {
              setValue('cargoLista', [])
            }}
            accionCerrar={() => {
              imprimir(`👀 cerrar`)
            }}
            loading={loadingSelectOrganismo}
            mostrarCheckList={true}
            limitTags={0}
            cerrarAutomaticamente={false}
            posicionSelecciodados={'end'}
            mostrarChipInicial={false}
            mostrarChip={false}
            colorChip={'default'}
            variantChip={'filled'}
            totalDatos={totalDatosOrganismos}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputAutocompleteChecklist
            id={'cargoLista'}
            control={control}
            name={'cargoLista'}
            bgcolor={'background.paper'}
            variant={'outlined'}
            label={'Cargo'}
            disabled={false}
            options={cargosConFiltro}
            accionCerrar={() => {
              imprimir(`👀 cerrar`)
            }}
            loading={loadingSelectCargo}
            mostrarCheckList={true}
            limitTags={0}
            cerrarAutomaticamente={false}
            posicionSelecciodados={'end'}
            mostrarChipInicial={false}
            mostrarChip={false}
            colorChip={'default'}
            variantChip={'filled'}
            totalDatos={totalDatosCargos}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
