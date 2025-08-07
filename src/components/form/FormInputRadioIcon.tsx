import { Control, Controller, FieldValues, FieldPath } from 'react-hook-form'
import {
  Box,
  CardActionArea,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  alpha,
  useTheme,
} from '@mui/material'
import Typography from '@mui/material/Typography'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import React from 'react'
import { Icono } from '../Icono'
import Image from 'next/legacy/image'

type FormInputRadioProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  size?: 'small' | 'medium'
  variant?: 'standard' | 'outlined'
  options: {
    value: string
    label: string
    descripcion?: string
    disabled?: boolean
    icon?: React.ReactNode
    srcImage?: string
  }[]
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  disabled?: boolean
  onChangeInput?: (value: any) => void
}

export const FormInputRadioIcon = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  options,
  rules,
  disabled,
  variant = 'standard',
  onChangeInput,
}: FormInputRadioProps<TFieldValues, TName>) => {
  const theme = useTheme()

  return (
    <Box>
      {variant !== 'standard' && label && (
        <InputLabel htmlFor={id} sx={{ whiteSpace: 'wrap', pb: 1 }}>
          <Typography
            variant={'subtitle2'}
            sx={{
              fontWeight: 'fontWeightMedium',
              color: 'text.primary',
            }}
          >
            {rules?.required ? `${label} *` : label}
          </Typography>
        </InputLabel>
      )}
      {variant === 'standard' && label && (
        <InputLabel id={`form-input-dropzone-${name}`} sx={{ pb: 1 }}>
          {rules?.required ? `${label} *` : label}
        </InputLabel>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <>
            <FormControl component="fieldset" fullWidth error={!!error}>
              <Grid
                container
                id={id}
                direction={'row'}
                alignItems="stretch"
                spacing={2}
              >
                {options.map((singleOption, index) => {
                  const seleccionado = value === singleOption.value
                  const deshabilitado = disabled || singleOption.disabled
                  const colorBorde = seleccionado
                    ? deshabilitado
                      ? theme.palette.text.disabled
                      : theme.palette.primary.main
                    : theme.palette.divider
                  return (
                    <Grid
                      item
                      xs={12}
                      sm={6}
                      md={6}
                      lg={6}
                      key={`radio-${index}`}
                    >
                      <Box borderRadius={2} overflow={'hidden'}>
                        <CardActionArea
                          id={`form-input-radioicon-${name}-${index}`}
                          onClick={() => {
                            if (disabled) return
                            onChangeInput && onChangeInput(singleOption.value)
                            onChange(singleOption.value)
                          }}
                          disabled={deshabilitado}
                        >
                          <Box
                            minHeight={'140px'}
                            borderRadius={2}
                            sx={{
                              backgroundColor: seleccionado
                                ? alpha(theme.palette.primary.main, 0.05)
                                : undefined,
                              border: `solid ${colorBorde} 1px`,
                              color: seleccionado
                                ? theme.palette.primary.main
                                : deshabilitado
                                  ? theme.palette.text.disabled
                                  : undefined,
                            }}
                            p={2}
                            display={'flex'}
                            flexDirection={'column'}
                            justifyContent={'center'}
                            alignItems={'center'}
                          >
                            {singleOption.icon && (
                              <Box
                                display={'flex'}
                                alignItems={'center'}
                                justifyContent={'center'}
                                sx={{ fontSize: '48px' }}
                              >
                                <Icono fontSize="inherit" color="inherit">
                                  {singleOption.icon}
                                </Icono>
                              </Box>
                            )}
                            {singleOption.srcImage && (
                              <Box sx={{ mb: 1 }}>
                                <Image
                                  id="logo"
                                  src={singleOption.srcImage}
                                  alt={'Logo'}
                                  width="100"
                                  height="100"
                                  layout="intrinsic"
                                  objectFit="contain"
                                  style={{
                                    fill: `${theme.palette.primary.main}`,
                                  }}
                                />
                              </Box>
                            )}
                            <Typography align="center" color={'inherit'}>
                              {singleOption.label}
                            </Typography>
                          </Box>
                        </CardActionArea>
                      </Box>
                      {singleOption.descripcion && (
                        <Box
                          sx={{ fontSize: '12px', margin: '10px 9px auto 9px' }}
                          display={'flex'}
                          textAlign={'start'}
                          flexDirection={'column'}
                        >
                          {singleOption.descripcion
                            .split('\n')
                            .map((line, lineIndex) => (
                              <Typography key={lineIndex} variant="body2">
                                {line}&nbsp;
                              </Typography>
                            ))}
                        </Box>
                      )}
                    </Grid>
                  )
                })}
              </Grid>
              {!!error && (
                <FormHelperText error sx={{ mx: 0 }}>
                  {error?.message}
                </FormHelperText>
              )}
            </FormControl>
          </>
        )}
        rules={rules}
      />
    </Box>
  )
}
