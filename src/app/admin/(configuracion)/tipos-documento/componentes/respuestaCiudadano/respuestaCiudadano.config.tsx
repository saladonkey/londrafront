import { Box, Checkbox, FormControlLabel, Typography } from '@mui/material'
import React from 'react'
import { RenderConfigProps } from '..'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { FormInputDestinatario } from '@/components/form/FormInputDestinatario'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { ComponentePlantillaInfo, PlantillaForm } from '@/types/plantillaTypes'
import { ResponderCiudadanoConfigType } from './types'

type Props = RenderConfigProps

export function RespuestaCiudadanoConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as ResponderCiudadanoConfigType

  const renderFormEjemplo = () => {
    return (
      <>
        <Box display={'flex'} alignItems={'center'}>
          <Typography>Responder solicitud externa</Typography>
          <Checkbox checked={true} disabled />
        </Box>
        <Box>
          <table>
            <tbody>
              <tr>
                <th
                  align="left"
                  style={{
                    width: '80px',
                    minWidth: '80px',
                    verticalAlign: 'top',
                    paddingTop: '16px',
                  }}
                >
                  <Typography fontWeight={500}>Destinatario(s):</Typography>
                </th>
                <td style={{ width: '100%' }}>
                  <FormInputDestinatario
                    id={`${componente.etiqueta}_${posicion}`}
                    userList={[]}
                    value={[]}
                    disabled
                    onChange={() => ({})}
                  />
                </td>
              </tr>
            </tbody>
          </table>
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
                    id={`${componente.etiqueta}_${posicion}-requerid`}
                    value={config.requerido}
                    checked={config.requerido}
                    onChange={(e) => {
                      const newValue: ComponentePlantillaInfo = {
                        ...compPlantilla,
                        config: { ...config, requerido: e.target.checked },
                      }
                      update(posicion, newValue)
                    }}
                  />
                }
                label="Requerido"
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
