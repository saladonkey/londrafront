import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  PathValue,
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
  descripcion: string
}

type FormInputDropdownPrioridadDerProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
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
}

export const FormInputDropdownPrioridadDer = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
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
}: FormInputDropdownPrioridadDerProps<TFieldValues, TName>) => {
  const generateSelectOptions = () => {
    return options.map((option) => {
      return (
        <MenuItem key={option.key} value={option.value}>
          <div
            style={{
              //display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                marginRight: '8px',
                backgroundColor: option.descripcion,
              }}
            />
            <span>{option.value}</span>
          </div>
        </MenuItem>
      )
    })
  }

  return (
    <div>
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
            {label}
          </Typography>
        </InputLabel>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <>
            <FormControl variant={variant} fullWidth error={!!error}>
              {variant === 'standard' && (
                <InputLabel id={`form-input-select-${name}`}>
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
                  '&.Mui-focused .MuiIconButton-root': {
                    color: 'primary.main',
                  },
                  '& .MuiMenuItem-root': {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  },
                  '& .MuiSelect-select': { ml: '5px' },
                }}
                size={size}
                error={!!error}
                disabled={disabled}
                variant={variant}
                onChange={(event) => {
                  //handleSelectChange(event)
                  if (onChange) {
                    onChange(event)
                  }
                  field.onChange(event)
                }}
                inputRef={field.ref}
                value={field.value}
                displayEmpty
                renderValue={renderValue}
                endAdornment={
                  field.value && field.value.length > 0 && clearable ? (
                    <IconButton
                      sx={{ display: field.value ? '' : 'none' }}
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
              {!!error && (
                <FormHelperText error>{error?.message}</FormHelperText>
              )}
            </FormControl>
          </>
        )}
        defaultValue={'' as PathValue<TFieldValues, TName>}
        rules={rules}
      />
    </div>
  )
}
