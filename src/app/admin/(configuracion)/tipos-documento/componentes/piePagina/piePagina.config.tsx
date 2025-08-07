import React, { useMemo } from 'react'
import { Box, Skeleton } from '@mui/material'
import { PiePaginaConfigType } from './types'
import { RenderConfigProps } from '..'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { PlantillaForm } from '@/types/plantillaTypes'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import dynamic from 'next/dynamic'

type Props = RenderConfigProps

export function PiePaginaConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as PiePaginaConfigType

  const ComponentCkEditor = useMemo(
    () =>
      dynamic(() => import('@/components/ckEditor/editor'), {
        ssr: false,
        loading: () => (
          <Skeleton
            sx={{ borderRadius: 2 }}
            animation={'wave'}
            variant="rectangular"
            width="100%"
            height={100}
          />
        ),
      }),
    []
  )

  const handleChange = (newValue: string) => {
    const newConfig: PiePaginaConfigType = {
      ...config,
      piePagina: newValue,
    }
    update(posicion, { ...compPlantilla, config: newConfig })
  }

  const renderFormEjemplo = () => {
    return (
      <Box>
        <Box>
          <ComponentCkEditor
            id={`${componente.etiqueta}_${posicion}`}
            value={config.piePagina}
            disabled
            ocultarToolbar
            ocultarBordes
          />
        </Box>
      </Box>
    )
  }

  const renderFormConfig = () => {
    return (
      <Box mt={1} width={'100%'} py={2}>
        <Box display={'flex'}></Box>
        <ComponentCkEditor
          id={`${componente.etiqueta}_${posicion}-config`}
          defaultValue={config.piePagina}
          onChange={handleChange}
        />
      </Box>
    )
  }

  if (modoLectura) return <>{renderFormEjemplo()}</>

  return (
    <ConfigItemLayout
      {...props}
      formEjemplo={renderFormEjemplo()}
      formConfig={renderFormConfig()}
    />
  )
}
