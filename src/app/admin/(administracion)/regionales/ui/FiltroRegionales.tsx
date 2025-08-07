import { Box, Grid } from '@mui/material'

import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect } from 'react'
import { FormInputText } from '@/components/form/FormInputText'
import { FormInputDropdown } from '@/components/form'

export interface FiltroType {
  nombre: string
  sigla: string
  estadoGestor: string
  estado: string
}

export interface FiltroRegionalType {
  filtroRegional: string
  filtroSigla: string
  filtroEstadoGestor: string
  filtroEstado: string

  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
  cargando?: boolean
}

export const FiltroRegionales = ({
  filtroRegional,
  filtroSigla,
  filtroEstadoGestor,
  filtroEstado,
  accionCorrecta,
  cargando,
}: FiltroRegionalType) => {
  const { control, watch } = useForm<FiltroType>({
    defaultValues: {
      nombre: filtroRegional,
      sigla: filtroSigla,
      estadoGestor: filtroEstadoGestor,
      estado: filtroEstado,
    },
  })

  const nombreFiltro: string | undefined = watch('nombre')
  const siglaFiltro: string | undefined = watch('sigla')
  const estadoGestorFiltro: string | undefined = watch('estadoGestor')
  const estadoFiltro: string | undefined = watch('estado')

  useEffect(() => {
    actualizacionFiltros({
      nombre: nombreFiltro,
      sigla: siglaFiltro,
      estadoGestor: estadoGestorFiltro,
      estado: estadoFiltro,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nombreFiltro, siglaFiltro, estadoGestorFiltro, estadoFiltro])

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  const opcionesEstadoGestor = [
    { key: 'Activo', label: 'ACTIVO', value: 'ACTIVO' },
    { key: 'Inactivo', label: 'INACTIVO', value: 'INACTIVO' },
  ]
  const opcionesEstado = [
    { key: 'Activo', label: 'ACTIVO', value: 'ACTIVO' },
    { key: 'Inactivo', label: 'INACTIVO', value: 'INACTIVO' },
  ]

  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={5}>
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
        <Grid item xs={12} sm={12} md={3}>
          <FormInputText
            id="sigla"
            name="sigla"
            control={control}
            label="Sigla"
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={2}>
          <FormInputDropdown
            id="estadoGestor"
            name="estadoGestor"
            control={control}
            label="Estado del Gestor"
            options={opcionesEstadoGestor}
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={2}>
          <FormInputDropdown
            id="estado"
            name="estado"
            control={control}
            label="Estado de la Regional"
            options={opcionesEstado}
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
