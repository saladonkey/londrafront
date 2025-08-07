import React from 'react'
import {
  FormInputFechaConfigType,
  FormInputFechaValorType,
  TipoFechaEnum,
} from './types'
import { Box } from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { useController, useForm, useFormContext } from 'react-hook-form'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import { FormInputDate } from '@/components/form'
import { FormInputTime } from '@/components/form/FormInputTime'

type Props = RenderFormProps<
  FormInputFechaConfigType,
  FormInputFechaValorType,
  unknown
>

export function FormInputFechaForm({ config, name, value }: Props) {
  const valorTipado = value as FormInputFechaValorType | undefined
  const { control: controlFormInputDate } = useForm<{
    valor: {
      fecha?: string
      fechaInicio?: string
      fechaFin?: string
    }
  }>({
    defaultValues: {
      valor: {
        fecha: valorTipado?.fecha,
        fechaInicio: valorTipado?.fechaInicio,
        fechaFin: valorTipado?.fechaFin,
      },
    },
  })

  const { control } = useFormContext<DocumentoForm>()

  const rulesRequerido = {
    ...(config.requerido && { required: 'Este campo es requerido' }),
  }

  const controllerFecha = useController({
    control,
    name: `doc.valores.${name}.fecha`,
    rules:
      config.tipo === TipoFechaEnum.FECHA_SIMPLE ||
      config.tipo === TipoFechaEnum.FECHA_SIMPLE_CON_HORAS
        ? rulesRequerido
        : {},
  })

  const controllerFechaInicio = useController({
    control,
    name: `doc.valores.${name}.fechaInicio`,
    rules:
      config.tipo === TipoFechaEnum.RANGO_FECHAS ||
      config.tipo === TipoFechaEnum.RANGO_FECHAS_CON_HORAS
        ? rulesRequerido
        : {},
  })

  const controllerFechaFin = useController({
    control,
    name: `doc.valores.${name}.fechaFin`,
    rules:
      config.tipo === TipoFechaEnum.RANGO_FECHAS ||
      config.tipo === TipoFechaEnum.RANGO_FECHAS_CON_HORAS
        ? rulesRequerido
        : {},
  })

  if (config.tipo === TipoFechaEnum.FECHA_SIMPLE) {
    return (
      <Box id={`${ItemName.formInputFecha}-form`} mt={2} width={'100%'} px={1}>
        <FormInputDate
          control={controlFormInputDate}
          id={`${name}-fecha`}
          name={'valor.fecha'}
          label={config.label || ''}
          variant="standard"
          rules={rulesRequerido}
          onChange={(value) => {
            controllerFecha.field.onChange(value?.format('YYYY-MM-DD'))
          }}
          error={controllerFecha.fieldState.error}
        />
      </Box>
    )
  }

  if (config.tipo === TipoFechaEnum.FECHA_SIMPLE_CON_HORAS) {
    return (
      <Box
        id={`${ItemName.formInputFecha}-form`}
        mt={2}
        display={'flex'}
        sx={{ flexWrap: 'wrap', alignItems: 'end' }}
      >
        <Box mt={1} width={'50%'} px={1}>
          <FormInputDate
            control={controlFormInputDate}
            id={`${name}-fecha`}
            name={'valor.fecha'}
            label={config.label || ''}
            variant="standard"
            rules={rulesRequerido}
            onChange={(value) => {
              controllerFecha.field.onChange(value?.format('YYYY-MM-DD'))
            }}
            error={controllerFecha.fieldState.error}
          />
        </Box>
        <Box mt={1} width={'50%'} px={1}>
          <FormInputTime
            control={control}
            id={`${name}-hora`}
            name={`doc.valores.${name}.hora`}
            label={config.labelHora || ''}
            variant="standard"
            rules={rulesRequerido}
          />
        </Box>
      </Box>
    )
  }

  if (config.tipo === TipoFechaEnum.RANGO_FECHAS) {
    return (
      <Box
        id={`${ItemName.formInputFecha}-form`}
        mt={2}
        display={'flex'}
        sx={{ flexWrap: 'wrap', alignItems: 'end' }}
      >
        <Box mt={1} width={'50%'} px={1}>
          <FormInputDate
            control={controlFormInputDate}
            id={`${name}-fechaInicio`}
            name={'valor.fechaInicio'}
            label={config.labelFechaInicio || ''}
            variant="standard"
            rules={rulesRequerido}
            onChange={(value) => {
              controllerFechaInicio.field.onChange(value?.format('YYYY-MM-DD'))
            }}
            error={controllerFechaInicio.fieldState.error}
          />
        </Box>
        <Box mt={1} width={'50%'} px={1}>
          <FormInputDate
            control={controlFormInputDate}
            id={`${name}-fechaFin`}
            name={'valor.fechaFin'}
            label={config.labelFechaFin || ''}
            variant="standard"
            rules={rulesRequerido}
            onChange={(value) => {
              controllerFechaFin.field.onChange(value?.format('YYYY-MM-DD'))
            }}
            error={controllerFechaFin.fieldState.error}
          />
        </Box>
      </Box>
    )
  }

  if (config.tipo === TipoFechaEnum.RANGO_FECHAS_CON_HORAS) {
    return (
      <Box id={`${ItemName.formInputFecha}-form`}>
        <Box
          mt={2}
          display={'flex'}
          sx={{ flexWrap: 'wrap', alignItems: 'end' }}
        >
          <Box mt={1} width={'50%'} px={1}>
            <FormInputDate
              control={controlFormInputDate}
              id={`${name}-fechaInicio`}
              name={'valor.fechaInicio'}
              label={config.labelFechaInicio || ''}
              variant="standard"
              rules={rulesRequerido}
              onChange={(value) => {
                controllerFechaInicio.field.onChange(
                  value?.format('YYYY-MM-DD')
                )
              }}
              error={controllerFechaInicio.fieldState.error}
            />
          </Box>
          <Box mt={1} width={'50%'} px={1}>
            <FormInputTime
              control={control}
              id={`${name}-horaInicio`}
              name={`doc.valores.${name}.horaInicio`}
              label={config.labelHoraInicio || ''}
              variant="standard"
              rules={rulesRequerido}
            />
          </Box>
        </Box>
        <Box display={'flex'} sx={{ flexWrap: 'wrap', alignItems: 'end' }}>
          <Box mt={1} width={'50%'} px={1}>
            <FormInputDate
              control={controlFormInputDate}
              id={`${name}-fechaFin`}
              name={'valor.fechaFin'}
              label={config.labelFechaFin || ''}
              variant="standard"
              rules={rulesRequerido}
              onChange={(value) => {
                controllerFechaFin.field.onChange(value?.format('YYYY-MM-DD'))
              }}
              error={controllerFechaFin.fieldState.error}
            />
          </Box>
          <Box mt={1} width={'50%'} px={1}>
            <FormInputTime
              control={control}
              id={`${name}-horaFin`}
              name={`doc.valores.${name}.horaFin`}
              label={config.labelHoraFin || ''}
              variant="standard"
              rules={rulesRequerido}
            />
          </Box>
        </Box>
      </Box>
    )
  }

  return <></>
}
