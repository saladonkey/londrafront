import React from 'react'
import { RenderConfigProps } from '..'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Typography,
} from '@mui/material'
import { AnulacionDocumentoConfigType } from './types'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { ComponentePlantillaInfo, PlantillaForm } from '@/types/plantillaTypes'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import { Icono } from '@/components/Icono'

type Props = RenderConfigProps

export function AnulacionDocumentoConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]

  const config = compPlantilla.config as AnulacionDocumentoConfigType

  const renderFormEjemplo = () => {
    return (
      <Box>
        <AlertCustomV2
          mensaje={
            <Box>
              {config.multiple && (
                <Typography>
                  Los <strong>documentos</strong> seleccionados a continuación
                  serán anulados inmediatamente después de que este documento
                  haya sido revisado y aprobado por todos los participantes del
                  proceso de aprobación.
                </Typography>
              )}
              {!config.multiple && (
                <Typography>
                  El <strong>documento</strong> seleccionado a continuación será
                  anulado inmediatamente después de que este documento haya sido
                  revisado y aprobado por todos los participantes del proceso de
                  aprobación.
                </Typography>
              )}
            </Box>
          }
          variant="info"
        />

        <Box mt={2}>
          <Button
            variant="text"
            color="inherit"
            disabled
            startIcon={<Icono color="inherit">article</Icono>}
          >
            {config.multiple
              ? 'Seleccionar documento(s)'
              : 'Seleccionar documento'}
          </Button>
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
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config-multiple`}
                    value={config.multiple}
                    checked={config.multiple}
                    onChange={(e) => {
                      const newValue: ComponentePlantillaInfo = {
                        ...compPlantilla,
                        config: { ...config, multiple: e.target.checked },
                      }
                      update(posicion, newValue)
                    }}
                  />
                }
                label="Múltiple"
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
