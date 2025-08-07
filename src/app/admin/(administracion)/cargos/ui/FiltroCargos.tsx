import { Box, Grid } from '@mui/material'

import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect, useState } from 'react'
import { FormInputText } from '@/components/form/FormInputText'
import { FormInputDropdown, optionType } from '@/components/form'
import { useSession } from '@/hooks'
import { Constantes, LIMITE_DATOS_AUTOCOMPLETE } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { OrganismoType, RegionalType } from '../types/cargosCRUDTypes'
import { useAuth } from '@/context/AuthProvider'
import { FormInputAutocompleteChecklist } from '@/components/form/FormInputAutocompleteChecklist'

export interface FiltroType {
  nombre: string
  numeroAsignacion: string
  tipo: string
  modalidad: string
  idOrganismo: optionType[] | undefined
  idRegional: optionType[] | undefined
  estado: string
}

export interface FiltroCargoType {
  filtroIdRegional: optionType[] | undefined
  filtroCargo: string
  filtroNumeroAsignacion: string
  filtroTipo: string
  filtroModalidad: string
  filtroIdOrganismo: optionType[] | undefined
  filtroEstado: string

  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void

  mostrarFiltroOrganismo?: boolean
  mostrarFiltroRegional?: boolean
  cargando?: boolean
}

export const FiltroCargos = ({
  filtroIdRegional,
  filtroCargo,
  filtroNumeroAsignacion,
  filtroTipo,
  filtroModalidad,
  filtroIdOrganismo,
  filtroEstado,
  accionCorrecta,
  mostrarFiltroOrganismo = true,
  mostrarFiltroRegional = true,
  cargando,
}: FiltroCargoType) => {
  const { control, watch, resetField } = useForm<FiltroType>({
    defaultValues: {
      nombre: filtroCargo,
      numeroAsignacion: filtroNumeroAsignacion,
      tipo: filtroTipo,
      modalidad: filtroModalidad,
      idOrganismo: filtroIdOrganismo,
      idRegional: filtroIdRegional,
      estado: filtroEstado,
    },
  })
  // Proveedor de la sesión
  const { sesionPeticion } = useSession()
  const { esEntidadTipoRegional, regionalSeleccionada } = useAuth()
  const [totalDatosRegionales, setTotalDatosRegionales] = useState<number>(0)
  const [totalDatosOrganismos, setTotalDatosOrganismos] = useState<number>(0)

  const [regionalesData, setRegionalesData] = useState<RegionalType[]>([])
  const [organismoData, setOrganismosData] = useState<OrganismoType[]>([])
  const [loadingSelectOrganismo, setLoadingSelectOrganismo] =
    useState<boolean>(false)
  const [loadingSelectRegional, setLoadingSelectRegional] =
    useState<boolean>(false)

  //Peticion para obtener los organismos
  const obtenerOrganismosPeticion = async (filtroNombreOrganismo: string) => {
    try {
      setLoadingSelectOrganismo(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/organigrama/unidades-organizacionales`,
        params: {
          ocultarPadre: true,
          ...(filtroNombreOrganismo.length == 0
            ? {}
            : { filtro: filtroNombreOrganismo }),
          ...(idRegionalWatch && idRegionalWatch?.length > 0
            ? {
                idsRegionalLista: idRegionalWatch.map((option) => option.value),
              }
            : {}),
          limite: LIMITE_DATOS_AUTOCOMPLETE,
        },
      })
      setOrganismosData(respuesta.datos.filas)
      if (!filtroNombreOrganismo) setTotalDatosOrganismos(respuesta.datos.total)
    } catch (e) {
      imprimir(`Error al obtener regionales`, e)
    } finally {
      setLoadingSelectOrganismo(false)
    }
  }
  //Peticion para obtener las regionales
  const obtenerRegionalesPeticion = async (filtroNombreRegional: string) => {
    try {
      setLoadingSelectRegional(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/regional?estado=ACTIVO`,
        params: {
          ...(filtroNombreRegional.length == 0
            ? {}
            : { filtro: filtroNombreRegional }),
          limite: LIMITE_DATOS_AUTOCOMPLETE,
        },
      })
      setRegionalesData(respuesta.datos.filas)

      if (!filtroNombreRegional) setTotalDatosRegionales(respuesta.datos.total)
    } catch (e) {
      imprimir(`Error al obtener regionales`, e)
    } finally {
      setLoadingSelectRegional(false)
    }
  }
  const idRegionalWatch = watch('idRegional')

  const debouncedOrganismos = useDebouncedCallback(
    (filtroNombreOrganismo: string) => {
      obtenerOrganismosPeticion(filtroNombreOrganismo)
    },
    1000
  )
  const debouncedRegionales = useDebouncedCallback(
    (filtroNombreRegional: string) => {
      obtenerRegionalesPeticion(filtroNombreRegional)
    },
    1000
  )

  useEffect(() => {
    if (esEntidadTipoRegional) {
      obtenerRegionalesPeticion('').finally()
    } else {
      obtenerOrganismosPeticion('').finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (idRegionalWatch && idRegionalWatch.length > 0) {
      obtenerOrganismosPeticion('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idRegionalWatch])

  const nombreFiltroWatch: string | undefined = watch('nombre')
  const numeroAsignacionFiltroWatch: string | undefined =
    watch('numeroAsignacion')
  const tipoFiltroWatch: string | undefined = watch('tipo')
  const modalidadFiltroWatch: string | undefined = watch('modalidad')
  const idOrganismoFiltroWatch: optionType[] | undefined = watch('idOrganismo')
  const idRegionalFiltroWatch: optionType[] | undefined = watch('idRegional')
  const estadoFiltroWatch: string | undefined = watch('estado')

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }
  useEffect(() => {
    actualizacionFiltros({
      nombre: nombreFiltroWatch,
      numeroAsignacion: numeroAsignacionFiltroWatch,
      tipo: tipoFiltroWatch,
      modalidad: modalidadFiltroWatch,
      idOrganismo: idOrganismoFiltroWatch,
      idRegional: idRegionalFiltroWatch,
      estado: estadoFiltroWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    nombreFiltroWatch,
    numeroAsignacionFiltroWatch,
    tipoFiltroWatch,
    modalidadFiltroWatch,
    idOrganismoFiltroWatch,
    idRegionalFiltroWatch,
    estadoFiltroWatch,
  ])

  const opcionesEstado = [
    { key: 'Activo', label: 'ACTIVO', value: 'ACTIVO' },
    { key: 'Inactivo', label: 'INACTIVO', value: 'INACTIVO' },
  ]

  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid
          item
          xs={12}
          sm={12}
          md={!mostrarFiltroRegional && !mostrarFiltroOrganismo ? 12 : 4}
        >
          <FormInputText
            id="nombre"
            name="nombre"
            control={control}
            label="Nombre"
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>

        <Grid
          item
          xs={12}
          sm={12}
          md={!mostrarFiltroRegional && !mostrarFiltroOrganismo ? 12 : 4}
        >
          <FormInputText
            id="Numero asignacion"
            name="numeroAsignacion"
            control={control}
            label="Nro. Asignación"
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
            type="number"
          />
        </Grid>

        <Grid
          item
          xs={12}
          sm={12}
          md={!mostrarFiltroRegional && !mostrarFiltroOrganismo ? 12 : 4}
        >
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

        {esEntidadTipoRegional &&
          mostrarFiltroRegional &&
          !regionalSeleccionada && (
            <Grid item xs={12} sm={12} md={6}>
              <FormInputAutocompleteChecklist
                id={'idRegional'}
                control={control}
                name={'idRegional'}
                bgcolor={'background.paper'}
                variant="outlined"
                label={'Regional de la que depende'}
                options={regionalesData.map((region) => ({
                  key: region.id,
                  value: region.id,
                  label: region.nombre,
                }))}
                onChange={(values) => {
                  if (values.length === 0) {
                    resetField('idOrganismo')
                  }
                }}
                filtro={(input) => {
                  debouncedRegionales(input || '')
                }}
                accionCerrar={() => {
                  imprimir(`👀 cerrar`)
                }}
                loading={loadingSelectRegional}
                mostrarCheckList={true}
                limitTags={0}
                cerrarAutomaticamente={false}
                posicionSelecciodados={'end'}
                mostrarChipInicial={false}
                mostrarChip={false}
                colorChip={'default'}
                variantChip={'filled'}
                totalDatos={totalDatosRegionales}
              />
            </Grid>
          )}
        {mostrarFiltroOrganismo && (
          <Grid item xs={12} sm={12} md={6}>
            <FormInputAutocompleteChecklist
              id={'idOrganismo'}
              control={control}
              name={'idOrganismo'}
              bgcolor={'background.paper'}
              variant={'outlined'}
              label={'Organismo'}
              disabled={false}
              options={organismoData?.map((organismo) => ({
                key: organismo.id,
                value: organismo.id,
                label: organismo.nombre,
              }))} // datos a seleccionar en el select
              onChange={(values) => {
                if (values.length === 0) {
                  //que hace cuando no existe ningun dato en el input
                }
              }}
              filtro={(input) => {
                debouncedOrganismos(input || '')
              }} //caracteres a buscar para que ingrese por options
              accionCerrar={() => {
                imprimir(`👀 cerrar`)
              }}
              loading={loadingSelectOrganismo}
              //searchIcon
              mostrarCheckList={true}
              limitTags={0}
              cerrarAutomaticamente={true}
              posicionSelecciodados={'end'}
              mostrarChipInicial={false}
              mostrarChip={false}
              colorChip={'default'}
              variantChip={'filled'}
              totalDatos={totalDatosOrganismos}
            />
          </Grid>
        )}
      </Grid>
    </Box>
  )
}
