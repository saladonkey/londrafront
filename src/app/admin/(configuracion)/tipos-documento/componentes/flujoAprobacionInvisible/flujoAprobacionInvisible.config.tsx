import {
  alpha,
  Box,
  Checkbox,
  FormControlLabel,
  Grid,
  Typography,
  useTheme,
} from '@mui/material'
import React from 'react'
import { FlujoAprobacionInvisibleConfigType } from './types'
import { RenderConfigProps } from '..'
import { ComponentePlantillaInfo, PlantillaForm } from '@/types/plantillaTypes'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { FormInputDestinatario } from '@/components/form/FormInputDestinatario'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

type Props = RenderConfigProps

export function FlujoAprobacionInvisibleConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const theme = useTheme()
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as FlujoAprobacionInvisibleConfigType

  const renderFormEjemplo = () => {
    return (
      <>
        <Box
          py={2}
          px={2}
          border={`solid ${alpha(theme.palette.divider, 0.3)} 1px`}
          borderRadius={2}
        >
          <Box>
            <Typography fontWeight={500}>
              Flujo de aprobación invisible{' '}
              {config.requerido.de ||
              config.requerido.via ||
              config.requerido.para
                ? '*'
                : ''}
            </Typography>
          </Box>

          <Box mt={2}>
            <AlertCustomV2
              mensaje={
                <Box>
                  <Typography>
                    El siguiente <strong>flujo de aprobación</strong> será
                    utilizado para revisar, aprobar y finalmente generar el CITE
                    del documento.
                  </Typography>
                  <Typography sx={{ mt: 2 }}>
                    Esta información NO será visible en el PDF del documento
                    final.
                  </Typography>
                </Box>
              }
              variant="info"
            />
          </Box>

          <Box mt={2}>
            {config.para && (
              <Grid container columnSpacing={2} alignItems={'start'} my={1}>
                <Grid item xs={12} sm="auto">
                  <Box minWidth={'40px'} mt={1}>
                    <Typography fontWeight={500}>Para:</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm>
                  <FormInputDestinatario
                    id={`${componente.etiqueta}_${posicion}-para`}
                    userList={[]}
                    value={[]}
                    disabled
                    onChange={() => ({})}
                  />
                </Grid>
              </Grid>
            )}
            {config.via && (
              <Grid container columnSpacing={2} alignItems={'start'} my={1}>
                <Grid item xs={12} sm="auto">
                  <Box minWidth={'40px'} mt={1}>
                    <Typography fontWeight={500}>Via:</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm>
                  <FormInputDestinatario
                    id={`${componente.etiqueta}_${posicion}-via`}
                    userList={[]}
                    value={[]}
                    disabled
                    onChange={() => ({})}
                  />
                </Grid>
              </Grid>
            )}
            {config.de && (
              <Grid container columnSpacing={2} alignItems={'start'} my={1}>
                <Grid item xs={12} sm="auto">
                  <Box minWidth={'40px'} mt={1}>
                    <Typography fontWeight={500}>De:</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm>
                  <FormInputDestinatario
                    id={`${componente.etiqueta}_${posicion}-de`}
                    userList={[]}
                    value={[]}
                    disabled
                    onChange={() => ({})}
                  />
                </Grid>
              </Grid>
            )}
          </Box>
        </Box>
      </>
    )
  }

  const renderFormConfig = () => {
    return (
      <table width={'100%'}>
        <tbody>
          <tr>
            <td>
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config-de`}
                    value={config.de}
                    checked={config.de}
                    onChange={(e) => {
                      const newValue: ComponentePlantillaInfo = {
                        ...compPlantilla,
                        config: { ...config, de: e.target.checked },
                      }
                      update(posicion, newValue)
                    }}
                  />
                }
                label="De"
              />
            </td>
            <td>
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config-via`}
                    value={config.via}
                    checked={config.via}
                    onChange={(e) => {
                      const newValue: ComponentePlantillaInfo = {
                        ...compPlantilla,
                        config: { ...config, via: e.target.checked },
                      }
                      update(posicion, newValue)
                    }}
                  />
                }
                label="Vía"
              />
            </td>
            <td>
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config-para`}
                    value={config.para}
                    checked={config.para}
                    onChange={(e) => {
                      const newValue: ComponentePlantillaInfo = {
                        ...compPlantilla,
                        config: { ...config, para: e.target.checked },
                      }
                      update(posicion, newValue)
                    }}
                  />
                }
                label="Para"
              />
            </td>
          </tr>
        </tbody>
      </table>
    )
  }

  if (modoLectura) return <>{renderFormEjemplo()}</>

  return (
    <>
      <ConfigItemLayout
        {...props}
        formEjemplo={renderFormEjemplo()}
        formConfig={renderFormConfig()}
      />
    </>
  )
}
