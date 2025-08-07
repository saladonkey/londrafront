import React from 'react'
import {
  alpha,
  Autocomplete,
  Box,
  Checkbox,
  FormControl,
  FormControlLabel,
  Grid,
  TextField,
  Typography,
  useTheme,
} from '@mui/material'
import { RenderConfigProps } from '..'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { ComponentePlantillaInfo, PlantillaForm } from '@/types/plantillaTypes'
import { ClasificacionConfigType } from './types'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

type Props = RenderConfigProps

export function ClasificacionConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control, watch } = useFormContext<PlantillaForm>()
  const theme = useTheme()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as ClasificacionConfigType

  const renderFormEjemplo = () => {
    const clasificacionElement = (
      <Box>
        <Grid container columnSpacing={2} alignItems={'center'}>
          <Grid item xs={12} sm="auto">
            <Box>
              <Typography fontWeight={500}>Clasificación:</Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm>
            <Box minWidth={'150px'}>
              <FormControl
                fullWidth
                sx={{ minWidth: 120, margin: '0', pointerEvents: 'none' }}
              >
                <Autocomplete
                  id={`${componente.etiqueta}_${posicion}`}
                  options={[]}
                  disabled
                  value={null}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={''}
                      required
                      variant="standard"
                    />
                  )}
                />
              </FormControl>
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

          <Box mt={2}>{clasificacionElement}</Box>
        </Box>
      )
    }

    return clasificacionElement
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
