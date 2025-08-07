import React from 'react'
import { RenderConfigProps } from '..'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import {
  alpha,
  Box,
  Checkbox,
  FormControlLabel,
  Grid,
  Typography,
  useTheme,
} from '@mui/material'
import { FormInputText } from '@/components/form'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { AsuntoConfigType } from './types'
import { ComponentePlantillaInfo, PlantillaForm } from '@/types/plantillaTypes'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

type Props = RenderConfigProps

export function AsuntoConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control, watch } = useFormContext<PlantillaForm>()
  const theme = useTheme()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as AsuntoConfigType

  const renderFormEjemplo = () => {
    const asuntoElement = (
      <Box>
        <Grid container columnSpacing={2} alignItems={'center'}>
          <Grid item xs={12} sm="auto">
            <Box>
              <Typography fontWeight={500}>
                Asunto {config.requerido ? '*' : ''}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm>
            <Box minWidth={'150px'}>
              <FormInputText
                id={`${componente.etiqueta}_${posicion}`}
                control={control}
                name={`plantilla.componentesPlantilla.${posicion}.componente.valorInicial.valor`}
                disabled
                label=""
                variant="standard"
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
    )

    if (config.ocultarEnPdf) {
      return (
        <Box
          py={2}
          px={2}
          border={`solid ${alpha(theme.palette.divider, 0.3)} 1px`}
          borderRadius={2}
        >
          <Box>
            <AlertCustomV2
              mensaje={
                <Box>
                  <Typography>
                    Esta información NO será visible en el PDF del documento
                    final.
                  </Typography>
                </Box>
              }
              variant="info"
            />
          </Box>

          <Box mt={2}>{asuntoElement}</Box>
        </Box>
      )
    }

    return asuntoElement
  }

  const renderFormConfig = () => {
    return (
      <Grid container py={1} spacing={1}>
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                id={`${componente.etiqueta}_${posicion}-config-requerido`}
                value={config.ocultarEnPdf}
                checked={config.ocultarEnPdf}
                onChange={(e) => {
                  const newValue: ComponentePlantillaInfo = {
                    ...compPlantilla,
                    config: { ...config, ocultarEnPdf: e.target.checked },
                  }
                  update(posicion, newValue)
                }}
              />
            }
            label="Ocultar en PDF"
          />
        </Grid>
      </Grid>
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
