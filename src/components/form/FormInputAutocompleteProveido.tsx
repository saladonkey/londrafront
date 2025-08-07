import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  PathValue,
} from 'react-hook-form'
import {
  Autocomplete,
  AutocompleteValue,
  Box,
  CircularProgress,
  FilterOptionsState,
  FormHelperText,
  InputLabel,
  TextField,
  Typography,
  useTheme,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import React, { Fragment } from 'react'
import { Variant } from '@mui/material/styles/createTypography'
import { AutocompleteInputChangeReason } from '@mui/base/useAutocomplete/useAutocomplete'

import { OutlinedInputProps } from '@mui/material/OutlinedInput'
import { Icono } from '@/components/Icono'
import { imprimir } from '@/utils/imprimir'

export type CustomOptionType<K> = K & { key: string }

type FormInputDropdownAutocompleteProps<
  K,
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  multiple?: boolean
  freeSolo?: boolean
  forcePopupIcon?: boolean
  searchIcon?: boolean
  size?: 'small' | 'medium'
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  disabled?: boolean
  onChange?: (keys: AutocompleteValue<unknown, false, false, false>) => void
  InputProps?: Partial<OutlinedInputProps>
  filterOptions?: (
    options: CustomOptionType<K>[],
    state: FilterOptionsState<CustomOptionType<K>>
  ) => CustomOptionType<K>[]
  onInputChange?: (
    event: React.SyntheticEvent,
    value: string,
    reason: AutocompleteInputChangeReason
  ) => void
  isOptionEqualToValue?: (
    option: CustomOptionType<K>,
    value: CustomOptionType<K>
  ) => boolean
  getOptionLabel: (option: CustomOptionType<K>) => string
  renderOption: (option: CustomOptionType<K>) => React.ReactNode
  newValues?: boolean
  clearable?: boolean
  bgcolor?: string
  loading?: boolean
  selectOnFocus?: boolean
  options: CustomOptionType<K>[]
  labelVariant?: Variant
  noOptionsText?: string
  onScrollEnd?: () => void
  loadingMoreOptions?: boolean
  variant?: 'standard' | 'outlined' | 'filled'
  placeholder?: string
}

export const FormInputAutocompleteProveido = <
  K,
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  multiple,
  freeSolo,
  forcePopupIcon,
  searchIcon,
  size = 'small',
  rules,
  disabled,
  onChange,
  InputProps,
  filterOptions,
  onInputChange,
  isOptionEqualToValue,
  getOptionLabel,
  renderOption,
  options,
  bgcolor,
  loading,
  selectOnFocus,
  labelVariant = 'subtitle2',
  noOptionsText = 'Sin opciones encontradas',
  onScrollEnd,
  loadingMoreOptions,
  variant = 'standard',
  placeholder,
}: FormInputDropdownAutocompleteProps<K, TFieldValues, TName>) => {
  const [value, setValue] = React.useState<string>('')

  const handleScroll = (event: any) => {
    const listboxNode = event.currentTarget

    const position = listboxNode.scrollTop + listboxNode.clientHeight
    if (listboxNode.scrollHeight - position <= 1) {
      imprimir('scroll end autocomplete')
      onScrollEnd && onScrollEnd()
    }
  }

  const theme = useTheme()

  return (
    <>
      {variant !== 'standard' && (
        <InputLabel htmlFor={id}>
          <Typography
            variant={labelVariant}
            sx={{
              pb: 0,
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
            <Autocomplete
              id={id}
              multiple={multiple}
              freeSolo={freeSolo}
              forcePopupIcon={forcePopupIcon}
              size={size}
              onScroll={handleScroll}
              disabled={disabled}
              value={field.value}
              options={options}
              selectOnFocus={selectOnFocus}
              filterSelectedOptions={false}
              noOptionsText={noOptionsText}
              loadingText={'Cargando...'}
              loading={loading}
              filterOptions={filterOptions}
              inputValue={value}
              onInputChange={(event, newInputValue, reason) => {
                if (onInputChange) {
                  onInputChange(event, newInputValue, reason)
                }
                setValue(newInputValue)
              }}
              isOptionEqualToValue={isOptionEqualToValue}
              onChange={(_event, newValue) => {
                if (onChange) {
                  onChange(newValue)
                }
                field.onChange(newValue)
              }}
              getOptionLabel={(option) =>
                typeof option === 'string'
                  ? option
                  : (getOptionLabel(option) ?? '')
              }
              renderOption={(props, option) => (
                <Fragment key={props.id}>
                  <li {...props} key={props.id}>
                    {renderOption(option)}
                  </li>
                  {option.key === options[options.length - 2]?.key &&
                    loadingMoreOptions && (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'center',
                          padding: '8px',
                        }}
                      >
                        <CircularProgress color="inherit" size={20} />
                      </div>
                    )}
                </Fragment>
              )}
              renderInput={(params) => {
                return (
                  <TextField
                    {...params}
                    error={!!error}
                    inputRef={field.ref}
                    sx={{
                      width: '100%',
                      bgcolor: bgcolor,
                    }}
                    placeholder={placeholder}
                    variant={variant}
                    label={
                      variant === 'standard'
                        ? rules?.required
                          ? `${label} *`
                          : label
                        : ''
                    }
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <Fragment>
                          {loading && (
                            <CircularProgress color="inherit" size={20} />
                          )}
                          {params.InputProps.endAdornment}
                        </Fragment>
                      ),
                      startAdornment:
                        variant !== 'standard' ? (
                          <Fragment>
                            {searchIcon && (
                              <Box
                                sx={{
                                  display: 'flex',
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  pl: 1,
                                }}
                              >
                                <Icono
                                  style={{ color: theme.palette.primary.main }}
                                  fontSize="small"
                                >
                                  search
                                </Icono>
                              </Box>
                            )}
                            {params.InputProps.startAdornment}
                          </Fragment>
                        ) : undefined,
                      ...InputProps,
                    }}
                  />
                )
              }}
              ListboxProps={{
                onScroll: handleScroll,
              }}
            />
            {!!error && <FormHelperText error>{error?.message}</FormHelperText>}
          </>
        )}
        defaultValue={[] as PathValue<TFieldValues, TName>}
        rules={rules}
      />
    </>
  )
}
