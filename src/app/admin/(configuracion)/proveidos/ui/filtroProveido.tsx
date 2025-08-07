import { FormInputDropdown, FormInputText } from '@/components/form'
import { Grid } from '@mui/material'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'

export interface FiltroType {
  proveido: string
  estado: string
}

export interface FiltroProveidoType {
  filtroProveido: string
  filtroEstado: string
  accionCorrecta: (filtro: FiltroType) => void
}

export default function FiltroProveido({
  filtroEstado,
  filtroProveido,
  accionCorrecta,
}: FiltroProveidoType) {
  const { control, watch } = useForm({
    defaultValues: { proveido: filtroProveido, estado: filtroEstado },
  })

  const proveidoFiltroWatch = watch('proveido')
  const estadoFiltroWatch = watch('estado')

  const debounce = useDebouncedCallback((filtro) => {
    accionCorrecta(filtro)
  }, 1000)

  const actualizarfiltros = (filtro: FiltroType) => {
    debounce(filtro)
  }

  useEffect(() => {
    actualizarfiltros({
      proveido: proveidoFiltroWatch,
      estado: estadoFiltroWatch,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proveidoFiltroWatch, estadoFiltroWatch])

  const opcionesEstado = [
    { key: 'Activo', label: 'ACTIVO', value: 'ACTIVO' },
    { key: 'Inactivo', label: 'INACTIVO', value: 'INACTIVO' },
  ]
  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={6}>
          <FormInputText
            id="proveido"
            name="proveido"
            control={control}
            label="Nombre Proveído"
            bgcolor="background.paper"
            variant="outlined"
            placeholder="Buscar..."
            clearable
          />
        </Grid>
        <Grid item xs={12} sm={6} md={6}>
          <FormInputDropdown
            options={opcionesEstado}
            id="estado"
            name="estado"
            control={control}
            label="Estado"
            bgcolor="background.paper"
            variant="outlined"
            clearable
          />
        </Grid>
      </Grid>
    </>
  )
}
