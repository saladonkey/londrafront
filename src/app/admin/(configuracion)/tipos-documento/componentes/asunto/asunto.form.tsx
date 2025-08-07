import React from 'react'
import { AsuntoConfigType, AsuntoValorType } from './types'
import { Box, Grid, Typography } from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { useFormContext } from 'react-hook-form'
import { FormInputText } from '@/components/form'
import { DocumentoForm } from '@/types/hojaRutaTypes'

type Props = RenderFormProps<unknown, AsuntoValorType, unknown>

export function AsuntoForm({ name, disabled, config: configOriginal }: Props) {
  const { control } = useFormContext<DocumentoForm>()
  const config: AsuntoConfigType = configOriginal as AsuntoConfigType

  return (
    <Box id={`${ItemName.asunto}-form`}>
      <Grid container columnSpacing={2} alignItems={'flex-start'}>
        <Grid item xs={12} sm="auto">
          <Box sx={{ marginTop: '8px' }}>
            <Typography fontWeight={500}>
              Asunto {config.requerido ? '*' : ''}
            </Typography>
          </Box>
        </Grid>
        <Grid xs={12} item sm>
          <Box minWidth={'150px'}>
            <FormInputText
              id={`${name}`}
              control={control}
              name={`doc.valores.${name}`}
              disabled={disabled}
              label=""
              variant="standard"
              multiline
              showAllContent={true}
              rules={{
                required: config.requerido ? 'El asunto es requerido' : false,
                validate: (value: any) => {
                  if (!value.trim()) {
                    return 'El asunto no puede contener solo espacios en blanco'
                  }
                  return true
                },
                maxLength: {
                  value: 500,
                  message: 'El asunto debe tener máximo 500 caracteres',
                },
                minLength: {
                  value: 3,
                  message: 'El asunto debe tener mínimo 3 caracteres',
                },
              }}
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}
