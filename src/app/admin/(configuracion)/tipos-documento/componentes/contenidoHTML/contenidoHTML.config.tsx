import React, { useEffect, useMemo, useState } from 'react'
import { ContenidoHTMLConfigType } from './types'
import { Box, Skeleton, TextField, Typography } from '@mui/material'
import { RenderConfigProps } from '..'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { ComponentePlantillaInfo, PlantillaForm } from '@/types/plantillaTypes'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import dynamic from 'next/dynamic'
import { useDebouncedCallback } from 'use-debounce'

type Props = RenderConfigProps

export function ContenidoHTMLConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as ContenidoHTMLConfigType

  const [value, setValue] = useState(config.titulo)
  const updateDebounced = useDebouncedCallback(update, 200)

  useEffect(() => {
    setValue(config.titulo)
  }, [config.titulo])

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
            height={300}
          />
        ),
      }),
    []
  )

  const renderFormEjemplo = () => {
    return (
      <Box>
        {config.titulo && (
          <Box mb={1}>
            <Typography variant="body1" fontWeight={500}>
              {config.titulo}
            </Typography>
          </Box>
        )}
        <Box>
          <ComponentCkEditor
            id={`${componente.etiqueta}_${posicion}`}
            disabled
          />
        </Box>
      </Box>
    )
  }

  const renderFormConfig = () => {
    return (
      <table width={'100%'}>
        <tbody>
          <tr>
            <td>
              <TextField
                id={`${componente.etiqueta}_${posicion}-config-titulo`}
                label="Título (opcional)"
                fullWidth
                variant="standard"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  const nuevoConfig: ComponentePlantillaInfo = {
                    ...compPlantilla,
                    config: { ...config, titulo: e.target.value },
                  }
                  updateDebounced(posicion, nuevoConfig)
                }}
              />
            </td>
          </tr>
        </tbody>
      </table>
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
