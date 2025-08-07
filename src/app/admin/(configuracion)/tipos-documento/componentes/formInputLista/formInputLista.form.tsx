import React from 'react'
import {
  FormInputListaConfigType,
  FormInputListaValorType,
  TipoListaEnum,
} from './types'
import { Box } from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import { useController, useForm, useFormContext } from 'react-hook-form'
import { FormInputDropdown, FormInputDropdownMultiple } from '@/components/form'

type Props = RenderFormProps<FormInputListaConfigType, unknown, unknown>

export function FormInputListaForm({ config, name, value }: Props) {
  const valorTipado = value as FormInputListaValorType | undefined

  const { control: controlFormInputDropdown } = useForm<{
    valor: {
      opcionSeleccionada: string | null
    }
  }>({
    defaultValues: {
      valor: {
        opcionSeleccionada:
          config.tipo === TipoListaEnum.SELECCION_SIMPLE &&
          valorTipado &&
          valorTipado.opcionSeleccionada &&
          valorTipado.opcionSeleccionada.length > 0
            ? valorTipado.opcionSeleccionada[0]
            : null,
      },
    },
  })

  const { control: controlFormInputDropdownMultiple } = useForm<{
    valor: {
      opcionSeleccionada: (string | null)[]
    }
  }>({
    defaultValues: {
      valor: {
        opcionSeleccionada:
          config.tipo === TipoListaEnum.SELECCION_MULTIPLE &&
          valorTipado &&
          valorTipado.opcionSeleccionada
            ? config.opciones.filter((opt) =>
                valorTipado.opcionSeleccionada.includes(opt)
              ) || []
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

  if (config.tipo === TipoListaEnum.SELECCION_SIMPLE) {
    return (
      <>
        <Box id={`${ItemName.formInputLista}-form`} mt={1}>
          <FormInputDropdown
            id={`${name}-valor.opcionSeleccionada`}
            name={`valor.opcionSeleccionada`}
            control={controlFormInputDropdown}
            label={config.label || ''}
            options={config.opciones.map((opt) => ({
              key: opt,
              value: opt,
              label: opt,
            }))}
            rules={rulesRequerido}
            onChange={(event) => {
              const nuevoValor: string[] = event.target.value
                ? [event.target.value]
                : []
              controllerOpcionSeleccionada.field.onChange(nuevoValor)
            }}
            error={controllerOpcionSeleccionada.fieldState.error}
          />
        </Box>
      </>
    )
  }

  if (config.tipo === TipoListaEnum.SELECCION_MULTIPLE) {
    return (
      <>
        <Box id={`${ItemName.formInputLista}-form`} mt={1}>
          <FormInputDropdownMultiple
            id={`${name}-valor.opcionSeleccionada`}
            name={`valor.opcionSeleccionada`}
            control={controlFormInputDropdownMultiple}
            label={config.label || ''}
            variant="standard"
            options={config.opciones.map((opt) => ({
              key: opt,
              value: opt,
              label: opt,
            }))}
            rules={rulesRequerido}
            onChange={(event) => {
              const nuevoValor: string[] = event.target.value
                ? (event.target.value as string[])
                : []
              controllerOpcionSeleccionada.field.onChange(nuevoValor)
            }}
            error={controllerOpcionSeleccionada.fieldState.error}
          />
        </Box>
      </>
    )
  }

  return <></>
}
