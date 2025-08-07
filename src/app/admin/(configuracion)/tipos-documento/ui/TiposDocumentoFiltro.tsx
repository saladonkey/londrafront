import { Box, Grid } from '@mui/material'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { useEffect } from 'react'
import { FormInputDropdown, FormInputText } from '@/components/form'
import {
  opcionesEstadoPlantilla,
  opcionesMultiplesPlantilla,
  opcionesTipoPlantilla,
  opcionesValidezPlantilla,
} from '../constants'

export interface FiltroType {
  estado: string
  multiple: string
  validez: string
  sigla: string
  nombre: string
  buscar: string
}

export interface Props {
  filtroModulo: string
  filtroEstado: string
  filtroMultiple: string
  filtroValidez: string
  filtroSigla: string
  filtroNombre: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
  cargando?: boolean
}

export const TiposDocumentoFiltro = ({
  filtroModulo,
  filtroEstado,
  filtroMultiple,
  filtroValidez,
  filtroSigla,
  filtroNombre,
  accionCorrecta,
  cargando,
}: Props) => {
  const { control, watch } = useForm<FiltroType>({
    defaultValues: {
      buscar: filtroModulo,
      estado: filtroEstado,
      multiple: filtroMultiple,
      validez: filtroValidez,
      sigla: filtroSigla,
      nombre: filtroNombre,
    },
  })
  const estadoFiltro: string | undefined = watch('estado')
  const multipleFiltro: string | undefined = watch('multiple')
  const validezFiltro: string | undefined = watch('validez')
  const siglaFiltro: string | undefined = watch('sigla')
  const nombreFiltro: string | undefined = watch('nombre')
  const filtroBuscarWatch: string = watch('buscar')

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  useEffect(() => {
    actualizacionFiltros({
      buscar: filtroBuscarWatch,
      estado: estadoFiltro,
      multiple: multipleFiltro,
      validez: validezFiltro,
      sigla: siglaFiltro,
      nombre: nombreFiltro,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filtroBuscarWatch,
    estadoFiltro,
    multipleFiltro,
    validezFiltro,
    siglaFiltro,
    nombreFiltro,
  ])

  return (
    <Box sx={{ pl: 1, pr: 1, pt: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={6} md={4}>
          <FormInputDropdown
            id="buscar"
            name="buscar"
            control={control}
            label="Tipo"
            options={opcionesTipoPlantilla}
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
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

        <Grid item xs={12} sm={6} md={4}>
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

        <Grid item xs={12} sm={6} md={4}>
          <FormInputDropdown
            id="validez"
            name="validez"
            control={control}
            label="Validez legal"
            options={opcionesValidezPlantilla}
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <FormInputDropdown
            id="multiple"
            name="multiple"
            control={control}
            label="Múltiples usuarios"
            options={opcionesMultiplesPlantilla}
            bgcolor="background.paper"
            variant="outlined"
            clearable
            disabled={cargando}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <FormInputDropdown
            id="estado"
            name="estado"
            control={control}
            label="Estado"
            options={opcionesEstadoPlantilla}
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
