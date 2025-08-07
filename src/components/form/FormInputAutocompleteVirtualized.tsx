import TextField from '@mui/material/TextField'
import Autocomplete, {
  AutocompleteInputChangeReason,
  AutocompleteValue,
  autocompleteClasses,
} from '@mui/material/Autocomplete'
import useMediaQuery from '@mui/material/useMediaQuery'
import Popper from '@mui/material/Popper'
import { useTheme, styled } from '@mui/material/styles'
import { VariableSizeList, ListChildComponentProps } from 'react-window'
import Typography from '@mui/material/Typography'
import {
  Box,
  CircularProgress,
  FilterOptionsState,
  FormHelperText,
  InputLabel,
  OutlinedInputProps,
} from '@mui/material'
import { Variant } from '@mui/material/styles/createTypography'
import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  PathValue,
  RegisterOptions,
} from 'react-hook-form'
import React, { Fragment } from 'react'
import { Icono } from '../Icono'

type CustomOptionType<K> = K & { key: string }

const LISTBOX_PADDING = 8 // px

function renderRow(props: ListChildComponentProps) {
  const { data, index, style } = props
  const dataSet = data[index]
  const inlineStyle = {
    ...style,
    top: (style.top as number) + LISTBOX_PADDING,
  }

  return (
    <Typography component="li" {...dataSet[0]} noWrap style={inlineStyle}>
      {dataSet}
    </Typography>
  )
}

const OuterElementContext = React.createContext({})

// eslint-disable-next-line react/display-name
const OuterElementType = React.forwardRef<HTMLDivElement>((props, ref) => {
  const outerProps = React.useContext(OuterElementContext)
  return <div ref={ref} {...props} {...outerProps} />
})

function useResetCache(data: any) {
  const ref = React.useRef<VariableSizeList>(null)
  React.useEffect(() => {
    if (ref.current != null) {
      ref.current.resetAfterIndex(0, true)
    }
  }, [data])
  return ref
}

// Adapter for react-window
const ListboxComponent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLElement>
>(function ListboxComponent(props, ref) {
  const { children, ...other } = props
  const itemData: React.ReactElement[] = []
  ;(children as React.ReactElement[]).forEach(
    (item: React.ReactElement & { children?: React.ReactElement[] }) => {
      itemData.push(item)
      itemData.push(...(item.children || []))
    }
  )

  const theme = useTheme()
  const smUp = useMediaQuery(theme.breakpoints.up('sm'), {
    noSsr: true,
  })
  const itemCount = itemData.length
  const itemSize = smUp ? 36 : 48

  const getChildSize = (child: React.ReactElement) => {
    if (child.hasOwnProperty('group')) {
      return 48
    }

    return itemSize
  }

  const getHeight = () => {
    if (itemCount > 8) {
      return 8 * itemSize
    }
    return itemData.map(getChildSize).reduce((a, b) => a + b, 0)
  }

  const gridRef = useResetCache(itemCount)

  return (
    <div ref={ref}>
      <OuterElementContext.Provider value={other}>
        <VariableSizeList
          itemData={itemData}
          height={getHeight() + 2 * LISTBOX_PADDING}
          width="100%"
          ref={gridRef}
          outerElementType={OuterElementType}
          innerElementType="ul"
          itemSize={(index) => getChildSize(itemData[index])}
          overscanCount={5}
          itemCount={itemCount}
        >
          {renderRow}
        </VariableSizeList>
      </OuterElementContext.Provider>
    </div>
  )
})

const StyledPopper = styled(Popper)({
  [`& .${autocompleteClasses.listbox}`]: {
    boxSizing: 'border-box',
    '& ul': {
      padding: 0,
      margin: 0,
    },
  },
})

type Props<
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
  variant?: 'standard' | 'outlined' | 'filled'
  placeholder?: string
}

export const FormInputAutocompleteVirtualized = <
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
  variant = 'standard',
  placeholder,
}: Props<K, TFieldValues, TName>) => {
  const [value, setValue] = React.useState<string>('')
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
              disableListWrap
              PopperComponent={StyledPopper}
              ListboxComponent={ListboxComponent}
              renderGroup={(params) => params as any}
              id={id}
              multiple={multiple}
              freeSolo={freeSolo}
              forcePopupIcon={forcePopupIcon}
              size={size}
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
