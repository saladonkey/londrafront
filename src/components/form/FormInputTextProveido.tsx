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
  Autocomplete,
  Box,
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
import { ProveidoCRUDType } from '@/app/admin/(configuracion)/proveidos/types/proveidoCRUDTypes'

type FormInputTextProveidoProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  options: ProveidoCRUDType[]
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
  multiline?: boolean
  bgcolor?: string
  labelVariant?: Variant
  placeholder?: string
  upperCase?: boolean
}

export const FormInputTextProveido = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  options,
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
  multiline = false,
  bgcolor,
  labelVariant = 'subtitle2',
  placeholder,
  upperCase = false,
}: FormInputTextProveidoProps<TFieldValues, TName>) => {
  // Add these variables to your component to track the state
  const [showPassword, setShowPassword] = useState(false)
  const handleClickShowPassword = () => setShowPassword(!showPassword)
  const [isAutocompleteOpen, setAutocompleteOpen] = useState(false)

  return (
    <div>
      {variant !== 'standard' && (
        <InputLabel htmlFor={id}>
          <Typography variant={labelVariant} sx={{ color: 'text.primary' }}>
            {label}
          </Typography>
        </InputLabel>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <>
            <Box sx={{ position: 'relative' }}>
              <Box sx={{ zIndex: 1 }}>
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
                  }}
                  placeholder={placeholder}
                  onFocus={() => setAutocompleteOpen(true)}
                  onBlur={() => setAutocompleteOpen(false)}
                  size={size}
                  error={!!error}
                  rows={rows}
                  multiline={multiline}
                  type={showPassword ? 'text' : type}
                  onChange={(event) => {
                    if (onChange) {
                      onChange(event)
                    }
                    field.onChange(event)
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
                  inputProps={inputProps}
                  InputProps={{
                    endAdornment:
                      field.value && clearable ? (
                        <IconButton
                          size="small"
                          color={'primary'}
                          onClick={() => {
                            field.onChange('')
                          }}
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
                {!!error && (
                  <FormHelperText error>{error?.message}</FormHelperText>
                )}
              </Box>
              <Box
                mt={'-74px'}
                mb={3}
                sx={{ zIndex: 0, pointerEvents: 'none' }}
              >
                <Autocomplete
                  //multiple
                  options={options}
                  getOptionLabel={(option) => option.proveido}
                  onChange={(event, newValue) => {
                    const selectedProveido = newValue?.proveido + ' ' || ''
                    field.onChange(selectedProveido)
                  }}
                  //open={isAutocompleteOpen}
                  open={
                    options.some((option) =>
                      option.proveido
                        .toLowerCase()
                        .includes(field.value.toLowerCase())
                    ) && isAutocompleteOpen
                  }
                  noOptionsText={'sin cincidencias'}
                  inputValue={field.value}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      id={id}
                      name={name}
                      variant="outlined"
                      sx={{
                        '& .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                        '& .MuiInputBase-input': {
                          color: 'transparent',
                        },
                      }}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: <React.Fragment />, // Esto deja el adornos final vacío
                      }}
                    />
                  )}
                />
              </Box>
            </Box>
          </>
        )}
        defaultValue={'' as PathValue<TFieldValues, TName>}
        rules={rules}
      />
    </div>
  )
}
