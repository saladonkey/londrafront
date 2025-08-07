import React, { useMemo } from 'react'
import { TextoHTMLConfigType } from './types'
import { Box, Checkbox, FormControlLabel, Skeleton } from '@mui/material'
import { RenderConfigProps } from '..'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { ComponentePlantillaInfo, PlantillaForm } from '@/types/plantillaTypes'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import dynamic from 'next/dynamic'

type Props = RenderConfigProps

export function TextoHTMLConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as TextoHTMLConfigType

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
            height={150}
          />
        ),
      }),
    []
  )

  const handleChange = (newValue: string) => {
    const nuevoConfig: ComponentePlantillaInfo = {
      ...compPlantilla,
      config: { ...config, texto: newValue },
    }
    update(posicion, nuevoConfig)
  }

  const renderFormEjemplo = () => {
    return (
      <>
        <Box>
          <ComponentCkEditor
            id={`${componente.etiqueta}_${posicion}-editorView`}
            value={config.texto}
            disabled={true}
            ocultarToolbar={true}
            ocultarBordes={true}
          />
        </Box>
      </>
    )
  }

  const renderFormConfig = () => {
    return (
      <Box mt={1} width={'100%'} py={2}>
        <Box display={'flex'}>
          <FormControlLabel
            control={
              <Checkbox
                id={`${componente.etiqueta}_${posicion}-config-requerido`}
                value={config.requerido}
                checked={config.requerido}
                onChange={(e) => {
                  const newConfig: TextoHTMLConfigType = {
                    ...config,
                    requerido: e.target.checked,
                  }
                  update(posicion, { ...compPlantilla, config: newConfig })
                }}
              />
            }
            label="Requerido"
          />
          <FormControlLabel
            control={
              <Checkbox
                id={`${componente.etiqueta}_${posicion}-config-editable`}
                value={config.editable}
                checked={config.editable}
                onChange={(e) => {
                  const newConfig: TextoHTMLConfigType = {
                    ...config,
                    editable: e.target.checked,
                  }
                  update(posicion, { ...compPlantilla, config: newConfig })
                }}
              />
            }
            label="Editable"
          />
        </Box>
        <ComponentCkEditor
          id={`${componente.etiqueta}_${posicion}-config`}
          defaultValue={config.texto}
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
