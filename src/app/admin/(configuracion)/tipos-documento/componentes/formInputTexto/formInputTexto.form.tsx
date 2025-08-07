import React from 'react'
import { FormInputTextoConfigType, TipoTextoEnum } from './types'
import { Box } from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { FormInputText } from '@/components/form'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import { useFormContext } from 'react-hook-form'
import { FormInputTime } from '@/components/form/FormInputTime'
import { isValidEmail } from '@/utils/validations'

type Props = RenderFormProps<FormInputTextoConfigType, unknown, unknown>

export function FormInputTextoForm({ config, name }: Props) {
  const { control } = useFormContext<DocumentoForm>()

  const rulesRequerido = {
    required: config.requerido ? 'Este campo es requerido' : false,
  }

  if (config.tipo === TipoTextoEnum.TEXTO) {
    return (
      <>
        <Box id={`${ItemName.formInputTexto}-form`} mt={1}>
          <FormInputText
            control={control}
            id={`${name}`}
            name={`doc.valores.${name}`}
            label={config.label || ''}
            variant="standard"
            placeholder={config.placeholder}
            multiline
            showAllContent={true}
            rules={{
              ...rulesRequerido,
              validate: (value) => {
                if (
                  value &&
                  !/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s.,!?¿¡:;()"'°+-]*$/.test(
                    String(value)
                  )
                ) {
                  return 'Solo se permiten letras'
                }
                return true
              },
              maxLength: {
                value: 1024,
                message: 'El campo debe tener máximo 1024 caracteres',
              },
            }}
          />
        </Box>
      </>
    )
  }

  if (config.tipo === TipoTextoEnum.TEXTO_ALFANUMERICO) {
    return (
      <>
        <Box id={`${ItemName.formInputTexto}-form`} mt={1}>
          <FormInputText
            control={control}
            id={`${name}`}
            name={`doc.valores.${name}`}
            label={config.label || ''}
            variant="standard"
            placeholder={config.placeholder}
            multiline
            showAllContent={true}
            rules={{
              ...rulesRequerido,
              validate: (value) => {
                if (value && !/^[a-zA-Z0-9 ]+$/.test(String(value))) {
                  return 'Solo se permiten caracteres alfanuméricos (a-zA-Z0-9)'
                }
                return true
              },
              minLength: {
                value: 1,
                message: 'El campo debe tener mínimo 1 carácter',
              },
              maxLength: {
                value: 1024,
                message: 'El campo debe tener máximo 1024 caracteres',
              },
            }}
          />
        </Box>
      </>
    )
  }

  if (config.tipo === TipoTextoEnum.NUMERO) {
    return (
      <>
        <Box id={`${ItemName.formInputTexto}-form`} mt={1}>
          <FormInputText
            control={control}
            id={`${name}`}
            name={`doc.valores.${name}`}
            label={config.label || ''}
            variant="standard"
            placeholder={config.placeholder}
            rules={{
              ...rulesRequerido,
              validate: (value) => {
                if (value && !/^\d+$/.test(String(value))) {
                  return 'Debe contener solo números positivos'
                }
                return true
              },
              minLength: {
                value: 1,
                message: 'El campo debe tener mínimo 1 carácter',
              },
              maxLength: {
                value: 10,
                message: 'El campo debe tener máximo 10 caracteres',
              },
            }}
          />
        </Box>
      </>
    )
  }

  if (config.tipo === TipoTextoEnum.NUMERO_CON_DECIMAL) {
    return (
      <>
        <Box id={`${ItemName.formInputTexto}-form`} mt={1}>
          <FormInputText
            control={control}
            id={`${name}`}
            name={`doc.valores.${name}`}
            label={config.label || ''}
            variant="standard"
            placeholder={config.placeholder}
            rules={{
              ...rulesRequerido,
              validate: (value) => {
                if (value && !/^\d+(\.\d+)?$/.test(String(value))) {
                  return 'Debe ser un número decimal positivo (Ej.: 12.99)'
                }
                return true
              },
              minLength: {
                value: 1,
                message: 'El campo debe tener mínimo 1 carácter',
              },
              maxLength: {
                value: 23,
                message: 'El campo debe tener máximo 23 caracteres',
              },
            }}
          />
        </Box>
      </>
    )
  }

  if (config.tipo === TipoTextoEnum.HORA) {
    return (
      <>
        <Box id={`${ItemName.formInputTexto}-form`} mt={1}>
          <FormInputTime
            control={control}
            id={`${name}`}
            name={`doc.valores.${name}`}
            label={config.label || ''}
            variant="standard"
            rules={rulesRequerido}
          />
        </Box>
      </>
    )
  }

  if (config.tipo === TipoTextoEnum.CORREO_ELECTRONICO) {
    return (
      <>
        <Box id={`${ItemName.formInputTexto}-form`} mt={1}>
          <FormInputText
            control={control}
            id={`${name}`}
            name={`doc.valores.${name}`}
            label={config.label || ''}
            variant="standard"
            placeholder={config.placeholder}
            rules={{
              ...rulesRequerido,
              validate: (value) => {
                if (value && !isValidEmail(String(value))) {
                  return 'No es un correo electrónico válido'
                }
              },
              minLength: {
                value: 3,
                message: 'El campo debe tener mínimo 3 caracteres',
              },
              maxLength: {
                value: 100,
                message: 'El campo debe tener máximo 100 caracteres',
              },
            }}
          />
        </Box>
      </>
    )
  }

  return <></>
}
