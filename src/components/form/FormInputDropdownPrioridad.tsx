import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  PathValue,
} from 'react-hook-form'
import {
  Box,
  FormControl,
  FormHelperText,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import React, { useState } from 'react'
import { Variant } from '@mui/material/styles/createTypography'
import { Icono } from '@/components/Icono'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import esMX from 'dayjs/locale/es-mx'
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers'

export interface optionType {
  key: string
  value: string
  label: string
  descripcion: string
}

type FormInputDropdownPrioridadProps<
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

export const FormInputDropdownPrioridad = <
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
}: FormInputDropdownPrioridadProps<TFieldValues, TName>) => {
  //================= O P C I O N E S =========================================
  // 1. SI EL VALUE ES '-1' SE CAMBIA EL VALUE POR LA FECHA QUE SE SELECCIONE Y SE MANDA ESE DATO AL SERVIDOR
  // 2. SI EL VALUE ES '0' SE PASA EL PARAMETRO NULL AL SERVIDOR (NO TIENE DEFINIDO FECHA)
  // 3. SI EL VALUE ES 1 EN ADELANTE, SE MANDA ESE NUMERO AL SERVIDOR PARA  SUMARLO COMO DIAS
  //===========================================================================
  const [mostrarOtro, setMostrarOtro] = useState(false)

  const generateSelectOptions = () => {
    return options.map((option) => {
      if (mostrarOtro && option.value === '-1') {
        return null
      }
      return (
        <MenuItem key={option.key} value={option.value}>
          <div
            style={{
              display: 'flex',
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
            <span>{option.label}</span>
            <small style={{ marginLeft: 'auto' }}>
              {option.value === '0'
                ? `Tiempo indefinido`
                : option.value === '1'
                  ? `${option.value} día`
                  : option.value === '-1'
                    ? 'Asignar fecha'
                    : `${option.value} días`}
            </small>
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
                    ? !mostrarOtro
                      ? rules?.required
                        ? `${label} *`
                        : label
                      : ''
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

                  const selectedValue = event.target.value as string
                  if (selectedValue === '-1') {
                    field.onChange('')
                    setMostrarOtro(true)
                  } else {
                    setMostrarOtro(false)
                    field.onChange(event)
                  }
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

                {mostrarOtro && (
                  <MenuItem key="empty" value={field.value}>
                    <div
                      style={{
                        display: 'flex',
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
                          backgroundColor: '#2e86c1',
                        }}
                      />
                      <span>OTRO</span>
                      <small style={{ marginLeft: 'auto' }}>
                        Asignar Fecha
                      </small>{' '}
                    </div>
                  </MenuItem>
                )}
              </Select>
              {!!error && (
                <FormHelperText error>{error?.message}</FormHelperText>
              )}
            </FormControl>
            {mostrarOtro && (
              <Box>
                <LocalizationProvider
                  dateAdapter={AdapterDayjs}
                  adapterLocale={esMX}
                >
                  <DatePicker
                    onChange={field.onChange}
                    label={'Asignar fecha'}
                    value={field.value}
                    ref={field.ref}
                    mask={'__/__/____'}
                    inputFormat={'DD/MM/YYYY'}
                    disabled={disabled}
                    desktopModeMediaQuery={''}
                    renderInput={(params) => (
                      <>
                        <TextField
                          id={id}
                          name={name}
                          sx={{ width: '100%', bgcolor: bgcolor }}
                          size={size}
                          {...params}
                          variant={variant}
                          error={!!error}
                        />
                        {!!error && (
                          <FormHelperText error>
                            {error?.message}
                          </FormHelperText>
                        )}
                      </>
                    )}
                  />
                </LocalizationProvider>
              </Box>
            )}
          </>
        )}
        defaultValue={'' as PathValue<TFieldValues, TName>}
        rules={rules}
      />
    </div>
  )
}
