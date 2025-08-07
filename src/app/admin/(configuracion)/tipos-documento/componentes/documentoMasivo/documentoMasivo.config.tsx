import {
  alpha,
  Box,
  Checkbox,
  FormControlLabel,
  Typography,
  useTheme,
} from '@mui/material'
import React from 'react'
import { DocumentoMasivoConfigType } from './types'
import { RenderConfigProps } from '..'
import { ComponentePlantillaInfo, PlantillaForm } from '@/types/plantillaTypes'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { FormInputDestinatario } from '@/components/form/FormInputDestinatario'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

type Props = RenderConfigProps

export function DocumentoMasivoConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const theme = useTheme()
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as DocumentoMasivoConfigType

  const renderFormEjemplo = () => {
    return (
      <>
        <Box
          py={2}
          px={2}
          border={`solid ${alpha(theme.palette.divider, 0.3)} 1px`}
          borderRadius={2}
        >
          <Box display={'flex'} alignItems={'center'} mt={1}>
            <Typography fontWeight={500}>
              Enviar documento masivamente
            </Typography>
            <Checkbox checked={true} disabled />
          </Box>
          <Box mt={2}>
            <AlertCustomV2
              mensaje={
                <Box>
                  <Typography>
                    Por cada participante de tipo <strong>Para</strong> definido
                    en esta sección se creará un <strong>documento</strong> con
                    su respectiva <strong>hoja de ruta</strong> la cual a su vez
                    será derivada a este mismo participante.
                  </Typography>
                  <Typography sx={{ mt: 2 }}>
                    Todo este proceso ocurrirá después de que este documento
                    haya sido revisado y aprobado por todos los participantes
                    del proceso de aprobación.
                  </Typography>
                </Box>
              }
              variant="info"
            />
          </Box>
          <Box>
            <table>
              <tbody>
                {config.para && (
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
                      <Typography fontWeight={500}>Para:</Typography>
                    </th>
                    <td style={{ width: '100%' }}>
                      <FormInputDestinatario
                        id={`${componente.etiqueta}_${posicion}-para`}
                        userList={[]}
                        value={[]}
                        disabled
                        onChange={() => ({})}
                      />
                    </td>
                  </tr>
                )}
                {config.via && (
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
                      <Typography fontWeight={500}>Vía:</Typography>
                    </th>
                    <td style={{ width: '100%' }}>
                      <FormInputDestinatario
                        id={`${componente.etiqueta}_${posicion}-via`}
                        userList={[]}
                        value={[]}
                        disabled
                        onChange={() => ({})}
                      />
                    </td>
                  </tr>
                )}
                {config.de && (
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
                      <Typography fontWeight={500}>De:</Typography>
                    </th>
                    <td
                      style={{
                        width: '100%',
                      }}
                    >
                      <FormInputDestinatario
                        id={`${componente.etiqueta}_${posicion}-de`}
                        userList={[]}
                        value={[]}
                        disabled
                        onChange={() => ({})}
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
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
