import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  PathValue,
  FieldError,
} from 'react-hook-form'
import {
  FormControl,
  FormHelperText,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Typography,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import React from 'react'
import { Variant } from '@mui/material/styles/createTypography'
import { Icono } from '@/components/Icono'

export interface optionType {
  key: string
  value: string
  label: string
  disabled?: boolean
  subtitle?: string
  metadata?: { [key: string]: unknown }
}

type FormInputDropdownProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  placeholder?: string
  size?: 'small' | 'medium'
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  disabled?: boolean
  renderValue?: (value: PathValue<TFieldValues, TName>) => React.ReactNode
  onChange?: (event: SelectChangeEvent) => void
  clearable?: boolean
  bgcolor?: string
  options: optionType[]
  labelVariant?: Variant
  variant?: 'standard' | 'outlined' | 'filled'
  error?: FieldError
}

export const FormInputDropdown = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  placeholder,
  size = 'small',
  rules,
  disabled,
  onChange,
  renderValue,
  options,
  clearable,
  bgcolor,
  labelVariant = 'subtitle2',
  variant = 'standard',
  error: customError,
}: FormInputDropdownProps<TFieldValues, TName>) => {
  const generateSelectOptions = () =>
    options.map((option) => (
      <MenuItem key={option.key} value={option.value}>
        {option.label}
      </MenuItem>
    ))

  return (
    <>
      {variant !== 'standard' && (
        <InputLabel htmlFor={id}>
          <Typography
            variant={labelVariant}
            sx={{
              pb: 1,
              fontWeight: 'fontWeightMedium',
              color: 'text.primary',
            }}
          >
            {rules?.required && label ? `${label} *` : label}
          </Typography>
        </InputLabel>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <FormControl
            variant={variant}
            fullWidth
            error={!!error || !!customError}
            sx={
              variant === 'standard'
                ? {
                    mt: '8px',
                    pointerEvents: disabled ? 'none' : undefined,
                  }
                : {
                    pointerEvents: disabled ? 'none' : undefined,
                  }
            }
          >
            {variant === 'standard' && (
              <InputLabel id={`form-input-select-${name}`} shrink>
                {variant === 'standard'
                  ? rules?.required
                    ? `${label} *`
                    : label
                  : ''}
              </InputLabel>
            )}
            <Select
              labelId={`form-input-select-${name}`}
              id={id}
              name={name}
              label={
                variant === 'standard'
                  ? rules?.required
                    ? `${label} *`
                    : label
                  : ''
              }
              sx={{
                width: '100%',
                bgcolor: bgcolor,
                '& .MuiSelect-iconOutlined': {
                  display:
                    field.value && field.value.length > 0 && clearable
                      ? 'none'
                      : '',
                },
                '&.Mui-focused .MuiIconButton-root': { color: 'primary.main' },
              }}
              size={size}
              error={!!error || !!customError}
              disabled={disabled}
              variant={variant}
              onChange={(event) => {
                if (onChange) {
                  onChange(event)
                }
                field.onChange(event)
              }}
              inputRef={field.ref}
              value={field.value}
              displayEmpty
              renderValue={
                renderValue ||
                (placeholder
                  ? (select: string) => {
                      if (select?.length === 0) {
                        return (
                          <Typography
                            fontStyle={'italic'}
                            color={'text.disabled'}
                          >
                            {placeholder}
                          </Typography>
                        )
                      }
                      const itemSeleccionado = options.find(
                        (opt) => opt.value === select
                      )
                      return itemSeleccionado ? itemSeleccionado.label : select
                    }
                  : undefined)
              }
              inputProps={{ 'aria-label': 'Without label' }}
              endAdornment={
                field.value && field.value.length > 0 && clearable ? (
                  <IconButton
                    sx={{
                      display: field.value ? '' : 'none',
                      mr: variant === 'standard' ? 2 : 0,
                      height: '8px',
                    }}
                    onClick={() => {
                      field.onChange('')
                    }}
                    color={'primary'}
                  >
                    <Icono color={'primary'}>clear</Icono>
                  </IconButton>
                ) : undefined
              }
            >
              {generateSelectOptions()}
            </Select>
            {!!error && <FormHelperText error>{error?.message}</FormHelperText>}
            {!error && !!customError && (
              <FormHelperText error>{customError?.message}</FormHelperText>
            )}
          </FormControl>
        )}
        defaultValue={'' as PathValue<TFieldValues, TName>}
        rules={rules}
      />
    </>
  )
}
