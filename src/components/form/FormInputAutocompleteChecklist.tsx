import {
  Autocomplete,
  Box,
  Checkbox,
  Chip,
  CircularProgress,
  FormHelperText,
  InputLabel,
  Paper,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  PathValue,
  RegisterOptions,
} from 'react-hook-form'
import {
  CancelRounded,
  CheckBox,
  CheckBoxOutlineBlankOutlined,
} from '@mui/icons-material'
import { Variant } from '@mui/material/styles/createTypography'
import React, { Fragment, useEffect, useRef, useState } from 'react'
import { Icono } from '../Icono'
import { normalizeString } from '@/utils'
import { optionType } from '@/components/form'
export type CustomOptionType<K> = K & { key: string }

type FormInputAutocompleteChecklistProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  variant?: 'standard' | 'outlined' | 'filled'
  labelVariant?: Variant
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  bgcolor?: string
  options: optionType[]
  onChange?: (values: optionType[]) => void
  filtro?: (input: string | undefined) => void
  accionCerrar: () => void
  cargando?: boolean
  loading?: boolean
  searchIcon?: boolean
  disabled?: boolean
  limitTags?: number
  colorChip?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning'
    | undefined
  variantChip?: 'outlined' | 'filled' | undefined
  mostrarCheckList?: boolean
  cerrarAutomaticamente?: boolean
  posicionSelecciodados?: 'start' | 'end' | undefined
  mostrarChip?: boolean | undefined
  mostrarChipInicial?: boolean | undefined
  totalDatos?: number
  posicionTotal?: 'start' | 'end'
}

export const FormInputAutocompleteChecklist = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  labelVariant = 'subtitle2',
  variant = 'standard',
  bgcolor,
  rules,
  onChange,
  options,
  filtro,
  loading,
  searchIcon,
  disabled,
  limitTags = 1, //límite de chips que se muestran inicialmente
  colorChip, // color de chip
  variantChip = 'filled', // tipo fondo de chip
  mostrarCheckList = true, //por true muestra el checklist en el listado del select
  cerrarAutomaticamente = true, //por verdad cada vez que se seleccione alguna coincidencia, esto hace que no aparezca el select hasta escribir por lo menos una palabra
  posicionSelecciodados = 'end', // posición  del chip de cantidad de seleccionados
  mostrarChip = false, //mostrar chips
  mostrarChipInicial = false, //mostrar el primer chip en el input
  totalDatos,
  posicionTotal,
  accionCerrar,
}: FormInputAutocompleteChecklistProps<TFieldValues, TName>) => {
  // Proveedor de la sesión
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  posicionTotal = posicionTotal ? posicionTotal : 'end'
  const icon = <CheckBoxOutlineBlankOutlined fontSize="small" />
  const checkedIcon = <CheckBox fontSize="small" />
  const [showAllChips, setShowAllChips] = useState<boolean>(false)
  const [openSelect, setOpenSelect] = useState<boolean>(false)
  const [filteredOptions, setFilteredOptions] = useState<optionType[]>([])
  const [fieldValue, setFieldValue] = useState<optionType[]>([])
  const [filtroValue, setFiltroValue] = useState<string>('')

  interface CustomChipProps {
    id: string
    option: { value: any; label: string }
  }

  //componente de chips de rendertags
  const CustomChip: React.FC<CustomChipProps> = ({
    id,
    option,
    ...restProps
  }) => {
    return (
      <Chip
        {...restProps}
        key={`${id}-${option.value}`}
        label={option.label}
        color={colorChip}
        variant={variantChip}
        deleteIcon={<CancelRounded style={{ fontSize: '20px' }} />}
        sx={{
          display: 'inline-flex',
          m: 0,
          p: 0,
          borderRadius: '20px',
          whiteSpace: 'nowrap',
          minWidth: '20px',
          height: '25px',
        }}
      />
    )
  }

  //función para actualizar el scroll de tal forma que se desplace hasta el final (abajo)
  const boxRef = useRef<HTMLDivElement | null>(null)
  const ActualizarScroll = () => {
    if (boxRef.current) {
      boxRef.current.scrollTop = boxRef.current.scrollHeight
    }
  }

  //filtro de options filtrado con los datos de seleccionado, para que se muestre primero los seleccionados
  const getFilteredOptions = (
    fieldValue: optionType[],
    options: optionType[]
  ): optionType[] => {
    return [
      ...fieldValue,
      ...options.filter(
        (option) =>
          !fieldValue.some((selected) => selected.value === option.value)
      ),
    ]
  }

  //función para ordenar los options por el label
  const ordenarPorLabel = (options: optionType[]): optionType[] => {
    return options.slice().sort((a, b) => a.label.localeCompare(b.label))
  }

  //filtrado de options con las coincidencias del buscador
  const filterOptions = (
    options: optionType[],
    selectedValues: optionType[],
    filtroValue: string
  ): optionType[] => {
    //normaliza la búsqueda(para que discrimine los acentos)
    const inputValue = normalizeString(filtroValue)
    const filteredOptions = options.filter((option) =>
      normalizeString(option.label).includes(inputValue)
    )

    //filtramos los datos para que no se repita en el panel de selección
    const uniqueOptions = filteredOptions.filter(
      (option) =>
        !selectedValues.some(
          (selectedValue) => selectedValue.key === option.key
        )
    )
    return [...ordenarPorLabel(selectedValues), ...uniqueOptions]
  }

  //cada vez que ingresa options filtramos para asignarle datos  a filteredOptions
  useEffect(() => {
    setFilteredOptions(getFilteredOptions(ordenarPorLabel(fieldValue), options))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options])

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
          <div style={{ position: 'relative', zIndex: 1, height: '45px' }}>
            <div
              style={{
                position: 'absolute',
                zIndex: 2,
                width: '100%',
              }}
            >
              <Autocomplete
                PaperComponent={(props) => (
                  <Paper
                    {...props}
                    sx={{
                      boxShadow: theme.shadows[10],
                      border: `1px solid ${theme.palette.divider}`,
                    }}
                  />
                )}
                {...(totalDatos && {
                  groupBy: () => 'cabecera',
                  renderGroup: (params) => {
                    const count = React.Children.toArray(params.children).length
                    const renderTotal = (
                      <div key="total-resultados">
                        <Typography
                          sx={{
                            p:
                              posicionTotal === 'end'
                                ? '5px 10px 0px 0px'
                                : '0px 10px 0px 0px',
                            display: 'flex',
                            justifyContent: 'right',
                            m: 0,
                          }}
                          variant={'caption'}
                          color={theme.palette.text.disabled}
                        >
                          {!xs && 'Mostrando'} {count} de {totalDatos}{' '}
                          resultados.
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
                multiple
                options={filteredOptions.length > 0 ? filteredOptions : options}
                filterSelectedOptions={!mostrarCheckList}
                disableCloseOnSelect
                getOptionLabel={(option) => option.label}
                noOptionsText="No existe coincidencias"
                value={field.value}
                loading={loading}
                disabled={disabled}
                clearText={'Limpiar'}
                isOptionEqualToValue={(option, value) =>
                  option.value === value.value
                }
                onClose={accionCerrar}
                onChange={(_event, newValue, reason) => {
                  if (onChange) {
                    onChange(newValue)
                  }
                  if (reason === 'clear') {
                    if (filtro) {
                      setFiltroValue('')
                      filtro('')
                    }
                  }
                  field.onChange(newValue)
                }}
                renderOption={(props, option, { selected }) => {
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  const { key, ...restProps } = props as { key: any }
                  return (
                    <li
                      key={`${id}-${option.value}`}
                      {...restProps}
                      style={{
                        borderBottom: `1px solid ${theme.palette.background.default}`,
                        padding: mostrarCheckList ? '0px' : '7px',
                      }}
                    >
                      {mostrarCheckList && (
                        <Checkbox
                          icon={icon}
                          checkedIcon={checkedIcon}
                          style={{ marginRight: 8 }}
                          checked={selected}
                        />
                      )}

                      {option.subtitle && (
                        <Box display={'flex'} flexDirection={'column'} mb={1}>
                          <Typography color={'primary'}>
                            {option.label}
                          </Typography>
                          <Typography>{option.subtitle}</Typography>
                        </Box>
                      )}
                      {!option.subtitle && <>{option.label}</>}
                    </li>
                  )
                }}
                filterOptions={(options) =>
                  filterOptions(options, fieldValue, filtroValue)
                }
                renderTags={(value, getTagProps) => (
                  <Box
                    ref={boxRef}
                    sx={{
                      display: 'flex',
                      flexWrap: limitTags
                        ? showAllChips
                          ? 'wrap'
                          : {}
                        : 'wrap',
                      maxWidth: showAllChips ? '100%' : '70%',
                      alignItems: 'center',
                      mt: '-3px',
                      mb: '-2px',
                      maxHeight: '160px',
                      overflowY: 'auto',
                    }}
                  >
                    {showAllChips && mostrarChip
                      ? value.map((option, index) => {
                          // eslint-disable-next-line @typescript-eslint/no-unused-vars
                          const { key, ...restProps } = getTagProps({
                            index,
                          }) as {
                            key: any
                          }
                          return (
                            <CustomChip
                              key={`${id}-showAll-${option.value}`}
                              {...restProps}
                              id={`${id}-showAll-{option.value}`}
                              option={option}
                            />
                          )
                        })
                      : value
                          .slice(
                            0,
                            limitTags === 0 &&
                              value.length === 1 &&
                              mostrarChipInicial
                              ? value.length + 1
                              : limitTags
                          )
                          .map((option, index) => {
                            // eslint-disable-next-line @typescript-eslint/no-unused-vars
                            const { key, ...restProps } = getTagProps({
                              index,
                            }) as {
                              key: any
                            }
                            return (
                              <CustomChip
                                {...restProps}
                                key={`${id}-${option.value}`}
                                id={`${id}-${option.value}`}
                                option={option}
                              />
                            )
                          })}

                    {((limitTags && value.length > limitTags) ||
                      (limitTags === 0 && value.length - limitTags !== 1)) &&
                      (showAllChips || posicionSelecciodados === 'start') && (
                        <Chip
                          key={`${id}-mostrar-mas`}
                          label={
                            showAllChips
                              ? 'ocultar'
                              : limitTags === 0
                                ? value.length - limitTags === 1
                                  ? `+${value.length - limitTags} seleccionado`
                                  : `+${value.length - limitTags} seleccionados`
                                : `+${value.length - limitTags}`
                          }
                          title={
                            showAllChips
                              ? ''
                              : `mostrar todos los seleccionados`
                          }
                          variant={'outlined'}
                          color={showAllChips ? 'error' : 'primary'}
                          onClick={() => {
                            setShowAllChips(!showAllChips)
                            ActualizarScroll()
                          }}
                          sx={{
                            display: 'inline-flex',
                            ml: 'auto',
                            borderRadius: showAllChips
                              ? '20px'
                              : limitTags === 0
                                ? '10px'
                                : '40px',
                            whiteSpace: 'nowrap',
                            minWidth: 'auto',
                            height:
                              limitTags === 0 || showAllChips ? '25px' : '25px',
                            fontWeight: 600,
                          }}
                        />
                      )}
                  </Box>
                )}
                onFocus={() => setOpenSelect(field.value.length > 0)}
                onBlur={() => {
                  setOpenSelect(false)
                  setShowAllChips(false)
                  setFieldValue(field.value)
                  setFilteredOptions(
                    getFilteredOptions(field.value as optionType[], options)
                  )
                }}
                {...(cerrarAutomaticamente ? { open: openSelect } : {})}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Buscar"
                    variant={variant}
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
                      boxShadow: showAllChips
                        ? `0px 0px 7px ${theme.palette.primary.main}`
                        : {},
                    }}
                    onChange={(event) => {
                      setFiltroValue(event.target.value.trim())
                      setOpenSelect(true)
                      if (filtro) {
                        filtro(event.target.value.trim())
                      }

                      setFieldValue(field.value)
                      setFilteredOptions(
                        getFilteredOptions(field.value as optionType[], options)
                      )
                    }}
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          <Fragment>
                            {loading && (
                              <CircularProgress color="inherit" size={20} />
                            )}
                            {params.InputProps.endAdornment}
                          </Fragment>
                          {!showAllChips &&
                            posicionSelecciodados === 'end' &&
                            (mostrarChipInicial
                              ? field.value.length - limitTags > 1
                              : field.value.length - limitTags > 0) && (
                              <Chip
                                key={`${id}-mostrar-mas`}
                                label={
                                  showAllChips
                                    ? 'ocultar'
                                    : `+${field.value.length - limitTags}`
                                }
                                title={
                                  showAllChips
                                    ? ''
                                    : `mostrar todos los seleccionados`
                                }
                                variant={'outlined'}
                                color={showAllChips ? 'error' : 'primary'}
                                onClick={() => {
                                  if (mostrarChip) {
                                    ActualizarScroll()
                                    setShowAllChips(true)
                                    setOpenSelect(false)
                                  }
                                }}
                                sx={{
                                  display: 'inline-flex',
                                  ml: 'auto',
                                  borderRadius: showAllChips
                                    ? '20px'
                                    : limitTags === 0
                                      ? '10px'
                                      : '40px',
                                  whiteSpace: 'nowrap',
                                  minWidth: 'auto',
                                  height:
                                    limitTags === 0 || showAllChips
                                      ? '25px'
                                      : '25px',
                                  fontWeight: 600,
                                }}
                              />
                            )}
                        </>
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
                                  style={{
                                    color: theme.palette.primary.main,
                                  }}
                                  fontSize="small"
                                >
                                  search
                                </Icono>
                              </Box>
                            )}
                            {params.InputProps.startAdornment}
                          </Fragment>
                        ) : undefined,
                    }}
                  />
                )}
              />
            </div>

            {!!error && <FormHelperText error>{error?.message}</FormHelperText>}
          </div>
        )}
        defaultValue={[] as PathValue<TFieldValues, TName>}
        rules={rules}
      />
    </>
  )
}
