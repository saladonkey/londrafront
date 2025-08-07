import React from 'react'
import {
  ClasificacionValorType,
  ClasificacionParamsType,
  ClasificacionItem,
  ClasificacionConfigType,
} from './types'
import {
  Autocomplete,
  Box,
  FormControl,
  FormHelperText,
  Grid,
  TextField,
  Typography,
} from '@mui/material'
import { Controller, useFormContext } from 'react-hook-form'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import { ItemName, RenderFormProps } from '..'

type Props = RenderFormProps<
  unknown,
  ClasificacionValorType,
  ClasificacionParamsType
>

export function ClasificacionForm({
  name,
  disabled,
  params,
  config: configOriginal,
  enviandoDocumento,
}: Props) {
  const { control } = useFormContext<DocumentoForm>()
  const config: ClasificacionConfigType =
    configOriginal as ClasificacionConfigType

  return (
    <Box id={`${ItemName.clasificacion}-form`}>
      <Grid container columnSpacing={2} alignItems={'center'}>
        <Grid item xs={12} sm="auto">
          <Box>
            <Typography fontWeight={500}>
              Clasificación {config.requerido && enviandoDocumento ? '*' : ''}
            </Typography>
          </Box>
        </Grid>
        <Grid xs={12} item sm>
          <Box minWidth={'150px'}>
            <FormControl fullWidth sx={{ minWidth: 120, margin: '0' }}>
              <Controller
                name={`doc.valores.${name}.item`}
                control={control}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <>
                      <Autocomplete
                        id={`${name}`}
                        options={params?.opciones || []}
                        disabled={disabled}
                        value={(field.value as ClasificacionItem) || null}
                        getOptionLabel={(option: ClasificacionItem) => {
                          return option.nombre || ''
                        }}
                        isOptionEqualToValue={(option, value) => {
                          return option.codigo === value.codigo
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label={''}
                            required
                            variant="standard"
                            error={!!error}
                            inputRef={field.ref}
                          />
                        )}
                        noOptionsText="Sin registros"
                        onChange={(e, value) => {
                          field.onChange(value)
                        }}
                        blurOnSelect
                      />
                      {!!error && (
                        <FormHelperText error>{error?.message}</FormHelperText>
                      )}
                    </>
                  )
                }}
                rules={{
                  required:
                    config.requerido && enviandoDocumento
                      ? 'La clasificación es requerida'
                      : false,
                }}
              />
            </FormControl>
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}
