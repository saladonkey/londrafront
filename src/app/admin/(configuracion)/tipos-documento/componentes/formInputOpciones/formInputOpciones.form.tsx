import React from 'react'
import {
  FormInputOpcionesConfigType,
  FormInputOpcionesValorType,
  TipoOpcionesEnum,
} from './types'
import { Box, FormControl, FormHelperText, InputLabel } from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import { useController, useForm, useFormContext } from 'react-hook-form'
import { FormInputCheckbox, FormInputRadio } from '@/components/form'

type Props = RenderFormProps<FormInputOpcionesConfigType, unknown, unknown>

export function FormInputOpcionesForm({ config, name, value }: Props) {
  const valorTipado = value as FormInputOpcionesValorType | undefined

  const { control: controlFormInputRadio } = useForm<{
    valor: {
      opcionSeleccionada: string | null
    }
  }>({
    defaultValues: {
      valor: {
        opcionSeleccionada:
          config.tipo === TipoOpcionesEnum.SELECCION_UNICA &&
          valorTipado &&
          valorTipado.opcionSeleccionada &&
          valorTipado.opcionSeleccionada.length > 0
            ? valorTipado.opcionSeleccionada[0]
            : null,
      },
    },
  })

  const { control: controlFormInputCheckbox, getValues: getValuesCheck } =
    useForm<{
      valor: {
        opcionSeleccionada: (boolean | null)[]
      }
    }>({
      defaultValues: {
        valor: {
          opcionSeleccionada:
            config.tipo === TipoOpcionesEnum.SELECCION_MULTIPLE &&
            valorTipado &&
            valorTipado.opcionSeleccionada
              ? config.opciones.map((opt) => {
                  return valorTipado.opcionSeleccionada.includes(opt)
                })
              : [],
        },
      },
    })

  const { control } = useFormContext<DocumentoForm>()

  const rulesRequerido = {
    required: config.requerido ? 'Este campo es requerido' : false,
  }

  const controllerOpcionSeleccionada = useController({
    control,
    name: `doc.valores.${name}.opcionSeleccionada`,
    rules: rulesRequerido,
  })

  if (config.tipo === TipoOpcionesEnum.SELECCION_UNICA) {
    return (
      <>
        <Box id={`${ItemName.formInputOpciones}-form`} mt={4}>
          <FormInputRadio
            id={`${name}-valor.opcionSeleccionada`}
            name={`valor.opcionSeleccionada`}
            control={controlFormInputRadio}
            label={config.label || ''}
            options={config.opciones.map((opt) => ({
              key: opt,
              value: opt,
              label: opt,
            }))}
            rules={rulesRequerido}
            onChange={(value) => {
              const nuevoValor: string[] = value ? [value] : []
              controllerOpcionSeleccionada.field.onChange(nuevoValor)
            }}
            horizontal={config.horizontal}
            error={controllerOpcionSeleccionada.fieldState.error}
          />
        </Box>
      </>
    )
  }

  if (config.tipo === TipoOpcionesEnum.SELECCION_MULTIPLE) {
    return (
      <>
        <Box id={`${ItemName.formInputOpciones}-form`} mt={4}>
          <FormControl
            fullWidth
            error={!!controllerOpcionSeleccionada.fieldState.error}
          >
            {config.label && (
              <InputLabel id={`form-input-checkboxmultiple-${name}`} shrink>
                {rulesRequerido?.required ? `${config.label} *` : config.label}
              </InputLabel>
            )}
            <Box
              display={'flex'}
              flexWrap={config.horizontal ? 'wrap' : 'unset'}
              flexDirection={config.horizontal ? 'row' : 'column'}
              sx={{ ml: 1.5, mt: 1 }}
            >
              {config.opciones.map((opcion, opcionIndex) => {
                return (
                  <Box key={opcionIndex}>
                    <FormInputCheckbox
                      id={`${name}-valor.opcionSeleccionada.${opcionIndex}`}
                      name={`valor.opcionSeleccionada.${opcionIndex}`}
                      control={controlFormInputCheckbox}
                      label={opcion || ''}
                      onChange={() => {
                        const valorActual = getValuesCheck(
                          `valor.opcionSeleccionada`
                        )
                        const nuevoValor: string[] = []
                        valorActual.forEach((val, valIndex) => {
                          if (val) {
                            nuevoValor.push(config.opciones[valIndex])
                          }
                        })
                        controllerOpcionSeleccionada.field.onChange(nuevoValor)
                      }}
                    />
                  </Box>
                )
              })}
            </Box>
            {!!controllerOpcionSeleccionada.fieldState.error && (
              <FormHelperText error>
                {controllerOpcionSeleccionada.fieldState.error?.message}
              </FormHelperText>
            )}
          </FormControl>
        </Box>
      </>
    )
  }

  return <></>
}
