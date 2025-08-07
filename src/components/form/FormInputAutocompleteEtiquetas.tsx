import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  PathValue,
  RegisterOptions,
} from 'react-hook-form'
import {
  Autocomplete,
  AutocompleteValue,
  Box,
  CircularProgress,
  FormHelperText,
  InputLabel,
  TextField,
  Typography,
  useTheme,
} from '@mui/material'
import React, { Fragment } from 'react'
import { IconoEtiquetaSvg } from '../etiquetas/renderizadoEtiqueta/IconoEtiquetaSvg'
import { normalizeString } from '@/utils'

export type optionEtiquetaType = {
  key: string
  value: string
  label: string
  disabled?: boolean
  color?: string
  nivel?: number
  idEtiquetaPadre?: string
  path?: string
}

type FormInputDropdownAutocompleteProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  idDisable?: string | null
  id: string
  name: TName
  control: Control<TFieldValues>
  label?: string
  options: optionEtiquetaType[]
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  disabled?: boolean
  onChange?: (keys: AutocompleteValue<unknown, false, false, false>) => void
  loading?: boolean
  placeholder?: string
  variant?: 'standard' | 'outlined' | 'filled'
  getOptionDisabled?: (option: optionEtiquetaType) => boolean
}

export const FormInputAutocompleteEtiquetas = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  idDisable,
  name,
  control,
  label,
  options,
  rules,
  disabled,
  onChange,
  loading,
  placeholder,
  variant = 'standard',
  getOptionDisabled,
}: FormInputDropdownAutocompleteProps<TFieldValues, TName>) => {
  const [value, setValue] = React.useState<string>('')
  const theme = useTheme()
  return (
    <>
      {variant !== 'standard' && label && (
        <InputLabel htmlFor={id}>
          <Typography
            sx={{
              pb: 0,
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
          <>
            <Autocomplete
              id={id}
              disabled={disabled}
              value={field.value}
              options={options}
              noOptionsText="Sin etiquetas encontradas"
              loading={loading}
              getOptionDisabled={getOptionDisabled}
              inputValue={value}
              onInputChange={(_event, newInputValue) => setValue(newInputValue)}
              isOptionEqualToValue={(option, value) => option.key === value.key}
              filterOptions={(options, { inputValue }) => {
                const opcionesNoPermitidas =
                  idDisable !== null && idDisable !== '' ? [idDisable] : []
                return options.filter((option) => {
                  if (
                    option.value === idDisable ||
                    opcionesNoPermitidas.includes(option.idEtiquetaPadre)
                  ) {
                    opcionesNoPermitidas.push(option.value)
                    return false
                  } else {
                    return normalizeString(option.label).includes(inputValue)
                  }
                })
              }}
              onChange={(_event, newValue) => {
                if (onChange) {
                  onChange(newValue)
                }
                field.onChange(newValue)
              }}
              getOptionLabel={(option) => option.label}
              renderOption={(props, option) => (
                <li
                  {...props}
                  key={option.key}
                  style={{
                    padding: 2,
                    margin: 2,
                    ...(idDisable === option.value && {
                      pointerEvents: 'none',
                      color: theme.palette.text.disabled,
                    }),
                  }}
                >
                  <Box px={1}>
                    <Box
                      display="flex"
                      ml={option.nivel ? option.nivel * 2 : 0}
                    >
                      <Box display={'flex'} alignItems={'center'} mr={0.5}>
                        <IconoEtiquetaSvg
                          color={
                            idDisable === option.value
                              ? theme.palette.text.disabled
                              : option.color
                          }
                        />
                      </Box>
                      <Typography>{option.label}</Typography>
                    </Box>
                  </Box>
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  error={!!error}
                  sx={{ width: '100%' }}
                  placeholder={placeholder}
                  variant={variant}
                  label={
                    label
                      ? variant === 'standard'
                        ? rules?.required
                          ? `${label} *`
                          : label
                        : ''
                      : ''
                  }
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: field.value && (
                      <Box sx={{ mr: 0.5 }}>
                        <IconoEtiquetaSvg
                          color={
                            idDisable === field.value.key
                              ? theme.palette.text.disabled
                              : field.value.color
                          }
                        />
                      </Box>
                    ),
                    endAdornment: (
                      <Fragment>
                        {loading && (
                          <CircularProgress color="inherit" size={20} />
                        )}
                        {params.InputProps.endAdornment}
                      </Fragment>
                    ),
                  }}
                />
              )}
            />
            {!!error && <FormHelperText error>{error?.message}</FormHelperText>}
          </>
        )}
        defaultValue={null as PathValue<TFieldValues, TName>}
        rules={rules}
      />
    </>
  )
}
