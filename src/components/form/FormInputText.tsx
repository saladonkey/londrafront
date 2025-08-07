'use client'
import TextField from '@mui/material/TextField'
import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  PathValue,
} from 'react-hook-form'
import Typography from '@mui/material/Typography'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import { InputProps as StandardInputProps } from '@mui/material/Input/Input'
import {
  CircularProgress,
  FormHelperText,
  IconButton,
  InputAdornment,
  InputLabel,
} from '@mui/material'
import { Variant } from '@mui/material/styles/createTypography'
import React, { InputHTMLAttributes, useState } from 'react'
import { InputBaseProps } from '@mui/material/InputBase'
import { Icono } from '@/components/Icono'
import { OutlinedInputProps } from '@mui/material/OutlinedInput'
import { removerEspacios } from '@/utils'

type FormInputTextProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  size?: 'small' | 'medium'
  type?: InputHTMLAttributes<unknown>['type']
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  disabled?: boolean
  onChange?: StandardInputProps['onChange']
  InputProps?: Partial<OutlinedInputProps>
  inputProps?: InputBaseProps['inputProps']
  onEnter?: () => void
  clearable?: boolean
  variant?: 'standard' | 'outlined' | 'filled'
  rows?: number
  showAllContent?: boolean
  multiline?: boolean
  bgcolor?: string
  labelVariant?: Variant
  placeholder?: string
  upperCase?: boolean
  loading?: boolean
  eliminarEspacios?: boolean
}

export const FormInputText = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  size = 'small',
  type,
  rules,
  disabled,
  onChange,
  InputProps,
  inputProps,
  onEnter,
  clearable,
  variant = 'standard',
  rows = 1,
  showAllContent = false,
  multiline = false,
  bgcolor,
  labelVariant = 'subtitle2',
  placeholder,
  upperCase = false,
  loading,
  eliminarEspacios = false,
}: FormInputTextProps<TFieldValues, TName>) => {
  // Add these variables to your component to track the state
  const [showPassword, setShowPassword] = useState(false)
  const handleClickShowPassword = () => setShowPassword(!showPassword)

  const textFieldPropsRows = showAllContent ? {} : { rows }

  return (
    <div>
      {variant !== 'standard' && (
        <InputLabel htmlFor={id}>
          <Typography variant={labelVariant} sx={{ color: 'text.primary' }}>
            {rules?.required && label ? `${label} *` : label}
          </Typography>
        </InputLabel>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <>
            <TextField
              id={id}
              name={name}
              label={
                variant === 'standard'
                  ? rules?.required && label
                    ? `${label} *`
                    : label
                  : ''
              }
              variant={variant}
              sx={{
                width: '100%',
                bgcolor: bgcolor,
                pointerEvents: disabled ? 'none' : undefined,
              }}
              placeholder={placeholder}
              size={size}
              error={!!error}
              multiline={multiline}
              {...textFieldPropsRows}
              type={showPassword ? 'text' : type}
              onChange={(event) => {
                if (upperCase) {
                  const value = upperCase
                    ? event.target.value.toUpperCase()
                    : event.target.value

                  if (onChange) {
                    // Crear un nuevo evento con el valor transformado
                    const newEvent = {
                      ...event,
                      target: {
                        ...event.target,
                        value,
                      },
                    }
                    onChange(newEvent)
                  }
                  eliminarEspacios
                    ? field.onChange(removerEspacios(removerEspacios(value)))
                    : field.onChange(value)
                } else {
                  if (onChange) {
                    onChange(event)
                  }
                  eliminarEspacios
                    ? field.onChange(
                        removerEspacios(removerEspacios(event.target.value))
                      )
                    : field.onChange(event)
                }
              }}
              inputRef={field.ref}
              onKeyUp={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  if (onEnter) {
                    onEnter()
                  }
                }
              }}
              value={upperCase ? field.value.toUpperCase() : field.value}
              disabled={disabled}
              InputLabelProps={{ shrink: true }}
              inputProps={inputProps}
              InputProps={{
                endAdornment: loading ? (
                  <CircularProgress size={'18px'} sx={{ mr: 1 }} />
                ) : field.value && clearable ? (
                  <IconButton
                    size="small"
                    color={'primary'}
                    onClick={() => {
                      field.onChange('')
                    }}
                    sx={{ height: '8px' }}
                  >
                    <Icono color={'primary'}>clear</Icono>
                  </IconButton>
                ) : type == 'password' ? (
                  <InputAdornment position="end">
                    <IconButton onClick={handleClickShowPassword}>
                      {showPassword ? (
                        <Icono color={'inherit'}>visibility</Icono>
                      ) : (
                        <Icono color={'inherit'}>visibility_off</Icono>
                      )}
                    </IconButton>
                  </InputAdornment>
                ) : undefined,
                ...InputProps,
              }}
            />
            {!!error && <FormHelperText error>{error?.message}</FormHelperText>}
          </>
        )}
        defaultValue={'' as PathValue<TFieldValues, TName>}
        rules={rules}
      />
    </div>
  )
}
