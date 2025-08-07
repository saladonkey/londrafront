import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Grid } from '@mui/material'

import { useDebouncedCallback } from 'use-debounce'
import { FormInputDropdown, FormInputText, optionType } from '@/components/form'
import {
  OrganismoEstado,
  RegionalEstado,
} from '../types/unidadOrganizacionalCRUDType'
import { RegionalType } from '../types/ventanillasCRUDTypes'
import { useSession } from '@/hooks'
import { Constantes, LIMITE_DATOS_AUTOCOMPLETE } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { useAuth } from '@/context/AuthProvider'
import { FormInputAutocompleteChecklist } from '@/components/form/FormInputAutocompleteChecklist'

export interface FiltroType {
  nombre: string
  estado: string
  regional: optionType[] | undefined
}

export const estados = [
  { value: OrganismoEstado.ACTIVO, label: 'ACTIVO' },
  { value: OrganismoEstado.INACTIVO, label: 'INACTIVO' },
]

export interface FiltroModalUnidadType {
  filtroNombre: string
  filtroEstado: string
  filtroRegional: optionType[] | undefined
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
  cargando?: boolean
}

export const FiltroUnidadOrganizacional = ({
  filtroNombre,
  filtroEstado,
  filtroRegional,
  accionCorrecta,
  cargando,
}: FiltroModalUnidadType) => {
  const { control, watch } = useForm<FiltroType>({
    defaultValues: {
      nombre: filtroNombre,
      estado: filtroEstado,
      regional: filtroRegional,
    },
  })

  const [loadingSelect, setLoadingSelect] = useState<boolean>(false)
  const [totalDatosRegionales, setTotalDatosRegionales] = useState<number>(0)
  const [regionalesData, setRegionalesData] = useState<RegionalType[]>([])
  const { sesionPeticion } = useSession()
  const { esEntidadTipoRegional, regionalSeleccionada } = useAuth()

  const filtroNombreWatch: string = watch('nombre')
  const filtroEstadoWatch: string = watch('estado')
  const filtroRegionalWatch: optionType[] | undefined = watch('regional')

  const debounced = useDebouncedCallback(
    // function
    (filtros: FiltroType) => {
      accionCorrecta(filtros)
    },
    // delay in ms
    1000
  )

  const obtenerRegionalesPeticion = async (filtroNombre?: string) => {
    try {
      setLoadingSelect(true)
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
    setLoadingSelect(false)
  }

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  const debouncedRegional = useDebouncedCallback((filtroNombre: string) => {
    obtenerRegionalesPeticion(filtroNombre)
  }, 1000)

  useEffect(() => {
    obtenerRegionalesPeticion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    actualizacionFiltros({
      nombre: filtroNombreWatch,
      estado: filtroEstadoWatch,
      regional: filtroRegionalWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroNombreWatch, filtroEstadoWatch, filtroRegionalWatch])

  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        {esEntidadTipoRegional && !regionalSeleccionada && (
          <Grid item xs={12} sm={6} md={5}>
            <FormInputAutocompleteChecklist
              id={'regional'}
              control={control}
              name={'regional'}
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
                  // accion para realizar cuando no se tiene ningun dato
                }
              }}
              filtro={(input) => {
                debouncedRegional(input || '')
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
        )}
        <Grid item xs={12} sm={6} md={4}>
          <FormInputText
            id={'nombre'}
            name={'nombre'}
            control={control}
            disabled={cargando}
            label={'Nombre o sigla de la unidad organizacional'}
            bgcolor={'background.paper'}
            variant="outlined"
            clearable
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <FormInputDropdown
            id={'estado'}
            name="estado"
            control={control}
            label="Estado"
            bgcolor={'background.paper'}
            variant="outlined"
            disabled={cargando}
            options={estados.map((estados) => ({
              key: estados.value,
              value: estados.value,
              label: estados.label,
            }))}
            clearable
          />
        </Grid>
      </Grid>
    </Box>
  )
}
