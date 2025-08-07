import React, { useEffect } from 'react'
import { Box, Checkbox, FormControlLabel, TextField } from '@mui/material'
import { RenderConfigProps } from '..'
import { useFieldArray, useForm, useFormContext } from 'react-hook-form'
import { PlantillaForm } from '@/types/plantillaTypes'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import {
  FormInputFechaConfigType,
  FormInputFechaValorType,
  TipoFechaEnum,
} from './types'
import { FormInputDate, FormInputDropdown } from '@/components/form'
import { tipoFechaOptions } from './constants'
import { FormInputTime } from '@/components/form/FormInputTime'

type Props = RenderConfigProps

export function FormInputFechaConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control: controlConfig, reset: resetConfig } = useForm<{
    config: FormInputFechaConfigType
  }>({
    defaultValues: { config: componente.configInicial },
  })
  const { control: controlEjemplo } = useForm<{
    valor: FormInputFechaValorType
  }>({
    defaultValues: {
      valor: componente.valorInicial?.valor as FormInputFechaValorType,
    },
  })
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as FormInputFechaConfigType

  useEffect(() => {
    resetConfig({ config: config })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config])

  const renderFormEjemplo = () => {
    if (config.tipo === TipoFechaEnum.FECHA_SIMPLE) {
      return (
        <>
          <Box mt={1} width={'100%'} px={1}>
            <FormInputDate
              control={controlEjemplo}
              id={`${componente.etiqueta}_${posicion}-fecha`}
              name={'valor.fecha'}
              label={config.label || ''}
              variant="standard"
              disabled
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
            />
          </Box>
        </>
      )
    }

    if (config.tipo === TipoFechaEnum.FECHA_SIMPLE_CON_HORAS) {
      return (
        <Box display={'flex'} sx={{ flexWrap: 'wrap', alignItems: 'end' }}>
          <Box mt={1} width={'50%'} px={1}>
            <FormInputDate
              control={controlEjemplo}
              id={`${componente.etiqueta}_${posicion}-fecha`}
              name={'valor.fecha'}
              label={config.label || ''}
              variant="standard"
              disabled
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
            />
          </Box>
          <Box mt={1} width={'50%'} px={1}>
            <FormInputTime
              control={controlEjemplo}
              id={`${componente.etiqueta}_${posicion}-hora`}
              name={'valor.hora'}
              label={config.labelHora || ''}
              variant="standard"
              disabled
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
            />
          </Box>
        </Box>
      )
    }

    if (config.tipo === TipoFechaEnum.RANGO_FECHAS) {
      return (
        <Box display={'flex'} sx={{ flexWrap: 'wrap', alignItems: 'end' }}>
          <Box mt={1} width={'50%'} px={1}>
            <FormInputDate
              control={controlEjemplo}
              id={`${componente.etiqueta}_${posicion}-fechaInicio`}
              name={'valor.fechaInicio'}
              label={config.labelFechaInicio || ''}
              variant="standard"
              disabled
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
            />
          </Box>
          <Box mt={1} width={'50%'} px={1}>
            <FormInputDate
              control={controlEjemplo}
              id={`${componente.etiqueta}_${posicion}-fechaFin`}
              name={'valor.fechaFin'}
              label={config.labelFechaFin || ''}
              variant="standard"
              disabled
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
            />
          </Box>
        </Box>
      )
    }

    if (config.tipo === TipoFechaEnum.RANGO_FECHAS_CON_HORAS) {
      return (
        <>
          <Box display={'flex'} sx={{ flexWrap: 'wrap', alignItems: 'end' }}>
            <Box mt={1} width={'50%'} px={1}>
              <FormInputDate
                control={controlEjemplo}
                id={`${componente.etiqueta}_${posicion}-fechaInicio`}
                name={'valor.fechaInicio'}
                label={config.labelFechaInicio || ''}
                variant="standard"
                disabled
                rules={{
                  required: config.requerido
                    ? 'Este campo es requerido'
                    : false,
                }}
              />
            </Box>
            <Box mt={1} width={'50%'} px={1}>
              <FormInputTime
                control={controlEjemplo}
                id={`${componente.etiqueta}_${posicion}-horaInicio`}
                name={'valor.horaInicio'}
                label={config.labelHoraInicio || ''}
                variant="standard"
                disabled
                rules={{
                  required: config.requerido
                    ? 'Este campo es requerido'
                    : false,
                }}
              />
            </Box>
          </Box>
          <Box display={'flex'} sx={{ flexWrap: 'wrap', alignItems: 'end' }}>
            <Box mt={1} width={'50%'} px={1}>
              <FormInputDate
                control={controlEjemplo}
                id={`${componente.etiqueta}_${posicion}-fechaFin`}
                name={'valor.fechaFin'}
                label={config.labelFechaFin || ''}
                variant="standard"
                disabled
                rules={{
                  required: config.requerido
                    ? 'Este campo es requerido'
                    : false,
                }}
              />
            </Box>
            <Box mt={1} width={'50%'} px={1}>
              <FormInputTime
                control={controlEjemplo}
                id={`${componente.etiqueta}_${posicion}-horaFin`}
                name={'valor.horaFin'}
                label={config.labelHoraFin || ''}
                variant="standard"
                disabled
                rules={{
                  required: config.requerido
                    ? 'Este campo es requerido'
                    : false,
                }}
              />
            </Box>
          </Box>
        </>
      )
    }

    return <></>
  }

  const renderFormConfig = () => {
    return (
      <table width={'100%'}>
        <tbody>
          <tr>
            <td>
              <FormInputDropdown
                id="config.tipo"
                name="config.tipo"
                control={controlConfig}
                label="Tipo"
                options={tipoFechaOptions}
                bgcolor="background.paper"
                variant="standard"
                clearable
                onChange={(e) => {
                  const newConfig: FormInputFechaConfigType = {
                    ...config,
                    tipo: e.target.value as TipoFechaEnum,
                  }
                  update(posicion, { ...compPlantilla, config: newConfig })
                }}
              />
            </td>
            <td align="center" style={{ verticalAlign: 'bottom' }}>
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config-requerido`}
                    value={config.requerido}
                    checked={config.requerido}
                    onChange={(e) => {
                      const newConfig: FormInputFechaConfigType = {
                        ...config,
                        requerido: e.target.checked,
                      }
                      update(posicion, {
                        ...compPlantilla,
                        config: newConfig,
                      })
                    }}
                  />
                }
                label="Requerido"
              />
            </td>
          </tr>
          {config.tipo === TipoFechaEnum.FECHA_SIMPLE && (
            <tr>
              <td>
                <TextField
                  id={`${componente.etiqueta}_${posicion}-config-label`}
                  label="Label (opcional)"
                  fullWidth
                  variant="standard"
                  value={config.label}
                  onChange={(e) => {
                    const newConfig: FormInputFechaConfigType = {
                      ...config,
                      label: e.target.value,
                    }
                    update(posicion, { ...compPlantilla, config: newConfig })
                  }}
                />
              </td>
            </tr>
          )}
          {config.tipo === TipoFechaEnum.FECHA_SIMPLE_CON_HORAS && (
            <tr>
              <td>
                <TextField
                  id={`${componente.etiqueta}_${posicion}-config-label`}
                  label="Label hora (opcional)"
                  fullWidth
                  variant="standard"
                  value={config.label}
                  onChange={(e) => {
                    const newConfig: FormInputFechaConfigType = {
                      ...config,
                      label: e.target.value,
                    }
                    update(posicion, { ...compPlantilla, config: newConfig })
                  }}
                />
              </td>
              <td>
                <TextField
                  id={`${componente.etiqueta}_${posicion}-config-labelHora`}
                  label="Label hora (opcional)"
                  fullWidth
                  variant="standard"
                  value={config.labelHora}
                  onChange={(e) => {
                    const newConfig: FormInputFechaConfigType = {
                      ...config,
                      labelHora: e.target.value,
                    }
                    update(posicion, { ...compPlantilla, config: newConfig })
                  }}
                />
              </td>
            </tr>
          )}
          {config.tipo === TipoFechaEnum.RANGO_FECHAS && (
            <tr>
              <td>
                <TextField
                  id={`${componente.etiqueta}_${posicion}-config-labelFechaInicio`}
                  label="Label fecha inicio (opcional)"
                  fullWidth
                  variant="standard"
                  value={config.labelFechaInicio}
                  onChange={(e) => {
                    const newConfig: FormInputFechaConfigType = {
                      ...config,
                      labelFechaInicio: e.target.value,
                    }
                    update(posicion, { ...compPlantilla, config: newConfig })
                  }}
                />
              </td>
              <td>
                <TextField
                  id={`${componente.etiqueta}_${posicion}-config-labelFechaFin`}
                  label="Label fecha fin (opcional)"
                  fullWidth
                  variant="standard"
                  value={config.labelFechaFin}
                  onChange={(e) => {
                    const newConfig: FormInputFechaConfigType = {
                      ...config,
                      labelFechaFin: e.target.value,
                    }
                    update(posicion, { ...compPlantilla, config: newConfig })
                  }}
                />
              </td>
            </tr>
          )}
          {config.tipo === TipoFechaEnum.RANGO_FECHAS_CON_HORAS && (
            <>
              <tr>
                <td>
                  <TextField
                    id={`${componente.etiqueta}_${posicion}-config-labelFechaInicio`}
                    label="Label fecha inicio (opcional)"
                    fullWidth
                    variant="standard"
                    value={config.labelFechaInicio}
                    onChange={(e) => {
                      const newConfig: FormInputFechaConfigType = {
                        ...config,
                        labelFechaInicio: e.target.value,
                      }
                      update(posicion, { ...compPlantilla, config: newConfig })
                    }}
                  />
                </td>
                <td>
                  <TextField
                    id={`${componente.etiqueta}_${posicion}-config-labelHoraInicio`}
                    label="Label hora inicio (opcional)"
                    fullWidth
                    variant="standard"
                    value={config.labelHoraInicio}
                    onChange={(e) => {
                      const newConfig: FormInputFechaConfigType = {
                        ...config,
                        labelHoraInicio: e.target.value,
                      }
                      update(posicion, { ...compPlantilla, config: newConfig })
                    }}
                  />
                </td>
              </tr>
              <tr>
                <td>
                  <TextField
                    id={`${componente.etiqueta}_${posicion}-config-labelFechaFin`}
                    label="Label fecha fin (opcional)"
                    fullWidth
                    variant="standard"
                    value={config.labelFechaFin}
                    onChange={(e) => {
                      const newConfig: FormInputFechaConfigType = {
                        ...config,
                        labelFechaFin: e.target.value,
                      }
                      update(posicion, { ...compPlantilla, config: newConfig })
                    }}
                  />
                </td>
                <td>
                  <TextField
                    id={`${componente.etiqueta}_${posicion}-config-labelHoraFin`}
                    label="Label hora fin (opcional)"
                    fullWidth
                    variant="standard"
                    value={config.labelHoraFin}
                    onChange={(e) => {
                      const newConfig: FormInputFechaConfigType = {
                        ...config,
                        labelHoraFin: e.target.value,
                      }
                      update(posicion, { ...compPlantilla, config: newConfig })
                    }}
                  />
                </td>
              </tr>
            </>
          )}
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
