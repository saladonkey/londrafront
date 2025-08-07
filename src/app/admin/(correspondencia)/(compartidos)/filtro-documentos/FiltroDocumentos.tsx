import { Card, Grid, useTheme } from '@mui/material'
import { FormInputDropdown, FormInputText } from '@/components/form'
import { useForm } from 'react-hook-form'
import { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { useEstado } from '@/hooks/useEstado'
import { FiltroType } from '@/context/QueryParamsProvider'

export interface FiltroDocumentosType {
  cite: string
  asunto: string
  estado: string
}

const LISTA_FILTROS = [
  'cite', //
  'asunto',
  'estado',
]

type Props = {
  filtros: { [key: string]: string }
  mostrarFiltro: boolean
  onChange: (
    nuevoFiltro: FiltroType,
    sonIguales: (filtroA: FiltroType, filtroB: FiltroType) => boolean
  ) => void
  cargando?: boolean
  mostrarFiltroEstado?: boolean
  bgcolorBackground?: string
}

const MyComponent = ({
  filtros,
  mostrarFiltro,
  onChange,
  bgcolorBackground = 'background.default',
  cargando,
  mostrarFiltroEstado = true,
}: Props) => {
  const { EstadoDocumentoLabel } = useEstado()
  const theme = useTheme()
  const opcionesEstado = Object.keys(EstadoDocumentoLabel).map((key) => {
    return {
      key: key,
      value: key,
      label: EstadoDocumentoLabel[key].label,
    }
  })

  const { control, watch, reset } = useForm<FiltroDocumentosType>({
    defaultValues: {
      cite: '',
      asunto: '',
      estado: '',
    },
  })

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
      const init = () => {
        setFiltroInicializado(true)

        const formDataInicial = {
          cite: filtros['cite'] || '',
          asunto: filtros['asunto'] || '',
          estado: filtros['estado'] || '',
        }
        reset(formDataInicial)
      }
      init()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostrarFiltro, filtros, filtroInicializado])

  const citeFiltro: string | undefined = watch('cite')
  const asuntoFiltro: string | undefined = watch('asunto')
  const estadoFiltro: string | undefined = watch('estado')

  const actualizacionFiltros = useDebouncedCallback(onChange, 1000)

  useEffect(() => {
    const nuevoFiltro: { [key: string]: string } = {}
    if (citeFiltro) {
      nuevoFiltro['cite'] = citeFiltro
    }
    if (asuntoFiltro) {
      nuevoFiltro['asunto'] = asuntoFiltro
    }
    if (estadoFiltro) {
      nuevoFiltro['estado'] = estadoFiltro
    }
    actualizacionFiltros(nuevoFiltro, sonIguales)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [citeFiltro, asuntoFiltro, estadoFiltro])

  return (
    <Card
      sx={{
        p: 2,
        bgcolor: bgcolorBackground,
        border: `solid ${theme.palette.divider} 1px`,
      }}
    >
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'cite'}
            name={'cite'}
            control={control}
            bgcolor="background.paper"
            variant={'outlined'}
            clearable
            disabled={cargando}
            label={'CITE'}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={4}>
          <FormInputText
            id={'asunto'}
            name={'asunto'}
            control={control}
            bgcolor="background.paper"
            variant={'outlined'}
            clearable
            disabled={cargando}
            label={'Asunto'}
          />
        </Grid>
        {mostrarFiltroEstado && (
          <Grid item xs={12} sm={12} md={4}>
            <FormInputDropdown
              id={'estado'}
              name={'estado'}
              control={control}
              bgcolor="background.paper"
              variant={'outlined'}
              clearable
              disabled={cargando}
              options={opcionesEstado}
              label={'Estado'}
            />
          </Grid>
        )}
      </Grid>
    </Card>
  )
}

export const FiltroDocumentos = MyComponent
