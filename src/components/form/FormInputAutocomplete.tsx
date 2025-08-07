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
  Paper,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import React, { Fragment } from 'react'
import { Variant } from '@mui/material/styles/createTypography'
import { AutocompleteInputChangeReason } from '@mui/base/useAutocomplete/useAutocomplete'

import { OutlinedInputProps } from '@mui/material/OutlinedInput'
import { Icono } from '@/components/Icono'
import { imprimir } from '@/utils/imprimir'
import { boxShadowCustom } from '../botones/BotonCardConEstilo'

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
  nowrapLabel?: boolean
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
  getOptionDisabled?: (option: CustomOptionType<K>) => boolean
  disableClearable?: boolean
  totalDatos?: number
  posicionTotal?: 'start' | 'end'
  soloValue?: boolean
  siempreVacio?: boolean
}

export const FormInputAutocomplete = <
  K,
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  nowrapLabel = false,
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
  getOptionDisabled,
  disableClearable,
  totalDatos,
  posicionTotal,
  soloValue,
  siempreVacio,
}: FormInputDropdownAutocompleteProps<K, TFieldValues, TName>) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  posicionTotal = posicionTotal ? posicionTotal : 'end'
  const [value, setValue] = React.useState<string>('')

  const handleScroll = (event: any) => {
    const listboxNode = event.currentTarget
    const position = listboxNode.scrollTop + listboxNode.clientHeight
    if (listboxNode.scrollHeight - position <= 1) {
      imprimir('scroll end autocomplete')
      onScrollEnd && onScrollEnd()
    }
  }

  return (
    <>
      {variant !== 'standard' && (
        <InputLabel htmlFor={id}>
          <Typography
            noWrap={nowrapLabel}
            variant={labelVariant}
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
              PaperComponent={(props) => (
                <Paper
                  {...props}
                  sx={{
                    boxShadow: boxShadowCustom(theme, 0.3),
                    border: `1px solid ${theme.palette.divider}`,
                  }}
                />
              )}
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
              disableClearable={disableClearable}
              filterOptions={filterOptions}
              inputValue={siempreVacio ? '' : value}
              {...(totalDatos && {
                groupBy: () => 'cabecera',
                renderGroup: (params) => {
                  const count = React.Children.toArray(params.children).length
                  const renderTotal = (
                    <div key="total-resultados">
                      <Typography
                        sx={{
                          p: '0px 10px 0px 0px',
                          display: 'flex',
                          justifyContent: 'right',
                          m: 0,
                        }}
                        variant={'caption'}
                        color={theme.palette.text.disabled}
                      >
                        {!xs && 'Mostrando'} {count} de {totalDatos} resultados.
                      </Typography>
                    </div>
                  )

                  return (
                    <div key={params.key}>
                      {posicionTotal === 'start' && renderTotal}
                      {params.children}
                      {posicionTotal === 'end' && renderTotal}
                    </div>
                  )
                },
              })}
              onInputChange={(event, newInputValue, reason) => {
                if (onInputChange) {
                  onInputChange(event, newInputValue, reason)
                }
                setValue(newInputValue)
              }}
              isOptionEqualToValue={isOptionEqualToValue}
              onChange={(_event, newValue) => {
                const selectedValue = soloValue
                  ? typeof newValue === 'object' &&
                    newValue !== null &&
                    'value' in newValue
                    ? newValue.value
                    : ''
                  : newValue
                if (onChange) {
                  onChange(selectedValue)
                }
                field.onChange(selectedValue)
              }}
              getOptionLabel={(option) =>
                typeof option === 'string'
                  ? option
                  : (getOptionLabel(option) ?? '')
              }
              renderOption={(props, option) => {
                const isDisabled = getOptionDisabled
                  ? getOptionDisabled(option)
                  : false
                return (
                  <Fragment key={props.id}>
                    <li
                      {...props}
                      key={props.id}
                      style={{
                        opacity: isDisabled ? 0.7 : 1,
                        pointerEvents: isDisabled ? 'none' : 'auto',
                      }}
                    >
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
                )
              }}
              renderInput={(params) => {
                return (
                  <TextField
                    {...params}
                    error={!!error}
                    inputRef={field.ref}
                    sx={{ width: '100%', bgcolor: bgcolor }}
                    placeholder={variant === 'standard' ? placeholder : ''}
                    variant={variant}
                    label={
                      variant === 'standard'
                        ? rules?.required
                          ? `${label} *`
                          : label
                        : ''
                    }
                    InputLabelProps={{ shrink: true }}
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
              ListboxProps={{ onScroll: handleScroll }}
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
