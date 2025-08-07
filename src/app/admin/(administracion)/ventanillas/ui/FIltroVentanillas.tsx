import { Box, Grid } from '@mui/material'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect, useState } from 'react'
import { FormInputText } from '@/components/form/FormInputText'
import { FormInputDropdown, optionType } from '@/components/form'
import { OrganismoType, RegionalType } from '../types/ventanillasCRUDTypes'
import { useSession } from '@/hooks'
import { Constantes, LIMITE_DATOS_AUTOCOMPLETE } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { useAuth } from '@/context/AuthProvider'
import { FormInputAutocompleteChecklist } from '@/components/form/FormInputAutocompleteChecklist'

export interface FiltroType {
  nombre: string
  direccion: string
  idOrganismo: optionType[] | undefined
  idRegional: optionType[] | undefined
  estado: string
}

export interface FiltroVentanillaType {
  filtroIdRegional: optionType[] | undefined
  filtroVentanilla: string
  filtroDireccion: string
  filtroIdOrganismo: optionType[] | undefined
  filtroEstado: string

  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
  cargando?: boolean
}
export const FiltroVentanillas = ({
  filtroIdRegional,
  filtroVentanilla,
  filtroDireccion,
  filtroIdOrganismo,
  filtroEstado,
  accionCorrecta,
  cargando,
}: FiltroVentanillaType) => {
  const { control, watch, resetField } = useForm<FiltroType>({
    defaultValues: {
      nombre: filtroVentanilla,
      direccion: filtroDireccion,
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
  const [loadingSelect] = useState<boolean>(false)

  //const [formOptions, setFormOptions] = useState<FormOptions>({})

  //Peticion para obtener los organismos
  const obtenerOrganismosPeticion = async (filtroNombreOrganismo: string) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/organigrama/unidades-organizacionales`,
        params: {
          ...(filtroNombreOrganismo.length == 0
            ? {}
            : { filtro: filtroNombreOrganismo }),

          ...(idRegionalWatch && idRegionalWatch?.length > 0
            ? {
                idsRegionalLista: idRegionalWatch.map((option) => option.value),
              }
            : {}),
          ...(regionalSeleccionada
            ? { idsRegionalLista: [regionalSeleccionada.value] }
            : {}),
          limite: LIMITE_DATOS_AUTOCOMPLETE,
          ocultarPadre: true,
        },
      })
      setOrganismosData(respuesta.datos.filas)
      if (!filtroNombreOrganismo) setTotalDatosOrganismos(respuesta.datos.total)
    } catch (e) {
      imprimir(`Error al obte ner regionales`, e)
    } finally {
    }
  }

  //Peticion para obtener las regionales
  const obtenerRegionalesPeticion = async (filtroNombreRegional: string) => {
    try {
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
    }
  }
  const idRegionalWatch = watch('idRegional')

  const debouncedOrgnanismos = useDebouncedCallback(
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
      obtenerRegionalesPeticion('')
    }
    obtenerOrganismosPeticion('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idRegionalWatch])

  const nombreFiltroWatch: string | undefined = watch('nombre')
  const direccionFiltroWatch: string | undefined = watch('direccion')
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
      direccion: direccionFiltroWatch,
      idOrganismo: idOrganismoFiltroWatch,
      idRegional: idRegionalFiltroWatch,
      estado: estadoFiltroWatch,
    })
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    nombreFiltroWatch,
    direccionFiltroWatch,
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
        <Grid item xs={12} sm={12} md={4}>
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
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id="direccion"
            name="direccion"
            control={control}
            label="Dirección"
            bgcolor="background.paper"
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
        {esEntidadTipoRegional && !regionalSeleccionada && (
          <>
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
                loading={loadingSelect}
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
          </>
        )}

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
            }))}
            onChange={(values) => {
              if (values.length === 0) {
                debouncedOrgnanismos('')
              }
            }}
            filtro={(input) => {
              debouncedOrgnanismos(input || '')
            }}
            accionCerrar={() => {
              imprimir(`👀 cerrar`)
            }}
            loading={loadingSelect}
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
      </Grid>
    </Box>
  )
}
