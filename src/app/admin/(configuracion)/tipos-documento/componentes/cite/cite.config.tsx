import { Box, Checkbox, FormControlLabel, Typography } from '@mui/material'
import React from 'react'
import { CiteConfigType, CiteValorType } from './types'
import { RenderConfigProps } from '..'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { Constantes } from '@/config/Constantes'
import Image from 'next/image'
import { ComponentePlantillaInfo, PlantillaForm } from '@/types/plantillaTypes'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'

type Props = RenderConfigProps

export function CiteConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as CiteConfigType
  const valor = compPlantilla.componente.valorInicial?.valor as
    | CiteValorType
    | undefined

  const renderFormEjemplo = () => {
    return (
      <Box>
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <Box style={{ textAlign: 'left' }}>
            {config.cite && (
              <>
                <Typography
                  variant="body1"
                  sx={{ marginY: 0 }}
                  fontWeight={500}
                >
                  CITE:
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ marginTop: 0, color: 'GrayText' }}
                >
                  {valor?.cite || ''}
                </Typography>
              </>
            )}

            {config.hojaRuta && (
              <>
                <Typography
                  variant="body1"
                  sx={{ marginY: 0, marginTop: config.cite ? '1rem' : 0 }}
                  fontWeight={500}
                >
                  HOJA DE RUTA:
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ marginTop: 0, color: 'GrayText' }}
                >
                  {valor?.hojaRuta || ''}
                </Typography>
              </>
            )}
            {config.fecha && (
              <>
                <Typography
                  variant="body1"
                  sx={{ marginY: 0, marginTop: config.cite ? '1rem' : 0 }}
                  fontWeight={500}
                >
                  FECHA:
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ marginTop: 0, color: 'GrayText' }}
                >
                  {valor?.fecha}
                </Typography>
              </>
            )}
          </Box>

          <Box
            style={{
              textAlign: 'right',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            {config.codigo && (
              <>
                <Box width={100} height={100}>
                  <Image
                    src={`${Constantes.sitePath}/qr-example/qr-example.png`}
                    alt="Código qr documento"
                    width={100}
                    height={100}
                  />
                </Box>
                <Typography
                  variant="body1"
                  sx={{ marginY: 0, marginTop: 1, color: 'GrayText' }}
                >
                  {valor?.codigo || ''}
                </Typography>
              </>
            )}
          </Box>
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
                    id={`${componente.etiqueta}_${posicion}-config-cite`}
                    value={config.cite}
                    checked={config.cite}
                    onChange={(e) => {
                      const newValue: ComponentePlantillaInfo = {
                        ...compPlantilla,
                        config: { ...config, cite: e.target.checked },
                      }
                      update(posicion, newValue)
                    }}
                  />
                }
                label="CITE"
              />
            </td>
            <td>
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config-hojaruta`}
                    value={config.hojaRuta}
                    checked={config.hojaRuta}
                    onChange={(e) => {
                      const newValue: ComponentePlantillaInfo = {
                        ...compPlantilla,
                        config: { ...config, hojaRuta: e.target.checked },
                      }
                      update(posicion, newValue)
                    }}
                  />
                }
                label="Hoja de ruta"
              />
            </td>
          </tr>
          <tr>
            <td>
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config-fecha`}
                    value={config.fecha}
                    checked={config.fecha}
                    onChange={(e) => {
                      const newValue: ComponentePlantillaInfo = {
                        ...compPlantilla,
                        config: { ...config, fecha: e.target.checked },
                      }
                      update(posicion, newValue)
                    }}
                  />
                }
                label="Fecha"
              />
            </td>
            <td>
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config-codigo`}
                    value={config.codigo}
                    checked={config.codigo}
                    onChange={(e) => {
                      const newValue: ComponentePlantillaInfo = {
                        ...compPlantilla,
                        config: { ...config, codigo: e.target.checked },
                      }
                      update(posicion, newValue)
                    }}
                  />
                }
                label="Código de verificación"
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
