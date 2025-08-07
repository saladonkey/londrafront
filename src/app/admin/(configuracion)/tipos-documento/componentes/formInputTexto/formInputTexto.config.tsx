import React, { useEffect } from 'react'
import { RenderConfigProps } from '..'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { useFieldArray, useForm, useFormContext } from 'react-hook-form'
import { PlantillaForm } from '@/types/plantillaTypes'
import {
  FormInputTextoConfigType,
  FormInputTextoValorType,
  TipoTextoEnum,
} from './types'
import { Box, Checkbox, FormControlLabel, TextField } from '@mui/material'
import { FormInputDropdown, FormInputText } from '@/components/form'
import { tipoTextoOptions } from './constants'
import { FormInputTime } from '@/components/form/FormInputTime'

type Props = RenderConfigProps

export function FormInputTextoConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const { control: controlConfig, reset: resetConfig } = useForm<{
    config: FormInputTextoConfigType
  }>({
    defaultValues: { config: componente.configInicial },
  })
  const { control: controlEjemplo } = useForm<{
    valor: FormInputTextoValorType
  }>({
    defaultValues: {
      valor: componente.valorInicial?.valor as FormInputTextoValorType,
    },
  })
  const { control, watch } = useFormContext<PlantillaForm>()
  const { update } = useFieldArray({
    name: `plantilla.componentesPlantilla`,
    control,
  })
  const compPlantilla = watch(`plantilla.componentesPlantilla`)[posicion]
  const config = compPlantilla.config as FormInputTextoConfigType

  useEffect(() => {
    resetConfig({ config: config })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config])

  const renderFormEjemplo = () => {
    if (config.tipo === TipoTextoEnum.TEXTO) {
      return (
        <>
          <Box mt={1}>
            <FormInputText
              control={controlEjemplo}
              id={`${componente.etiqueta}_${posicion}-valor`}
              name={'valor'}
              label={config.label || ''}
              variant="standard"
              placeholder={config.placeholder}
              disabled
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
            />
          </Box>
        </>
      )
    }

    if (config.tipo === TipoTextoEnum.TEXTO_ALFANUMERICO) {
      return (
        <>
          <Box mt={1}>
            <FormInputText
              control={controlEjemplo}
              id={`${componente.etiqueta}_${posicion}-valor`}
              name={'valor'}
              label={config.label || ''}
              variant="standard"
              placeholder={config.placeholder}
              disabled
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
            />
          </Box>
        </>
      )
    }

    if (config.tipo === TipoTextoEnum.NUMERO) {
      return (
        <>
          <Box mt={1}>
            <FormInputText
              control={controlEjemplo}
              id={`${componente.etiqueta}_${posicion}-valor`}
              name={'valor'}
              label={config.label || ''}
              variant="standard"
              placeholder={config.placeholder}
              disabled
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
            />
          </Box>
        </>
      )
    }

    if (config.tipo === TipoTextoEnum.NUMERO_CON_DECIMAL) {
      return (
        <>
          <Box mt={1}>
            <FormInputText
              control={controlEjemplo}
              id={`${componente.etiqueta}_${posicion}-valor`}
              name={'valor'}
              label={config.label || ''}
              variant="standard"
              placeholder={config.placeholder}
              disabled
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
            />
          </Box>
        </>
      )
    }

    if (config.tipo === TipoTextoEnum.HORA) {
      return (
        <>
          <Box mt={1}>
            <FormInputTime
              control={controlEjemplo}
              id={`${componente.etiqueta}_${posicion}-valor`}
              name={'valor'}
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

    if (config.tipo === TipoTextoEnum.CORREO_ELECTRONICO) {
      return (
        <>
          <Box mt={1}>
            <FormInputText
              control={controlEjemplo}
              id={`${componente.etiqueta}_${posicion}-valor`}
              name={'valor'}
              label={config.label || ''}
              variant="standard"
              placeholder={config.placeholder}
              disabled
              rules={{
                required: config.requerido ? 'Este campo es requerido' : false,
              }}
            />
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
                id={`${componente.etiqueta}_${posicion}-config.tipo`}
                name="config.tipo"
                control={controlConfig}
                label="Tipo"
                options={tipoTextoOptions}
                bgcolor="background.paper"
                variant="standard"
                clearable
                onChange={(e) => {
                  const newConfig: FormInputTextoConfigType = {
                    ...config,
                    tipo: e.target.value as TipoTextoEnum,
                  }
                  update(posicion, { ...compPlantilla, config: newConfig })
                }}
              />
            </td>
            <td align="center" style={{ verticalAlign: 'bottom' }}>
              <FormControlLabel
                control={
                  <Checkbox
                    id={`${componente.etiqueta}_${posicion}-config.requerido`}
                    value={config.requerido}
                    checked={config.requerido}
                    onChange={(e) => {
                      const newConfig: FormInputTextoConfigType = {
                        ...config,
                        requerido: e.target.checked,
                      }
                      update(posicion, { ...compPlantilla, config: newConfig })
                    }}
                  />
                }
                label="Requerido"
              />
            </td>
          </tr>
          {(config.tipo === TipoTextoEnum.TEXTO ||
            config.tipo === TipoTextoEnum.TEXTO_ALFANUMERICO ||
            config.tipo === TipoTextoEnum.NUMERO ||
            config.tipo === TipoTextoEnum.NUMERO_CON_DECIMAL ||
            config.tipo === TipoTextoEnum.CORREO_ELECTRONICO) && (
            <tr>
              <td>
                <TextField
                  id={`${componente.etiqueta}_${posicion}-config.label`}
                  label="Label (opcional)"
                  fullWidth
                  variant="standard"
                  value={config.label}
                  onChange={(e) => {
                    const newConfig: FormInputTextoConfigType = {
                      ...config,
                      label: e.target.value,
                    }
                    update(posicion, { ...compPlantilla, config: newConfig })
                  }}
                />
              </td>
              <td>
                <TextField
                  id={`${componente.etiqueta}_${posicion}-config.placeholder`}
                  label="Placeholder (opcional)"
                  fullWidth
                  variant="standard"
                  value={config.placeholder}
                  onChange={(e) => {
                    const newConfig: FormInputTextoConfigType = {
                      ...config,
                      placeholder: e.target.value,
                    }
                    update(posicion, { ...compPlantilla, config: newConfig })
                  }}
                />
              </td>
            </tr>
          )}
          {config.tipo === TipoTextoEnum.HORA && (
            <tr>
              <td>
                <TextField
                  id={`${componente.etiqueta}_${posicion}-config.label`}
                  label="Label (opcional)"
                  fullWidth
                  variant="standard"
                  value={config.label}
                  onChange={(e) => {
                    const newConfig: FormInputTextoConfigType = {
                      ...config,
                      label: e.target.value,
                    }
                    update(posicion, { ...compPlantilla, config: newConfig })
                  }}
                />
              </td>
            </tr>
          )}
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
