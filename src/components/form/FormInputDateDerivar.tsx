import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  PathValue,
} from 'react-hook-form'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import {
  FormHelperText,
  InputLabel,
  TextField,
  TextFieldVariants,
  Typography,
  useTheme,
  Box,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import esMX from 'dayjs/locale/es-mx'
import { validarFechaFormato } from '@/utils/fechas'
import { Variant } from '@mui/material/styles/createTypography'
import { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { useState } from 'react'
import { Icono } from '../Icono'

type FormDatePickerProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  plazoAtencion?: string | Dayjs | null | undefined
  size?: 'small' | 'medium'
  format?: string
  disabled?: boolean
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  bgcolor?: string
  minDate?: Dayjs
  maxDate?: Dayjs
  labelVariant?: Variant
  desktopModeMediaQuery?: string
  variant?: TextFieldVariants
}

export const FormInputDateDerivar = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  plazoAtencion,
  format = 'DD/MM/YYYY',
  disabled,
  rules,
  bgcolor,
  minDate,
  maxDate,
  labelVariant = 'subtitle2',
  desktopModeMediaQuery = '',
  variant = 'standard',
}: FormDatePickerProps<TFieldValues, TName>) => {
  const [fechaValue, setFechaValue] = useState<Dayjs | null>(null)
  const theme = useTheme()

  return (
    <div>
      {variant !== 'standard' && (
        <InputLabel htmlFor={id}>
          <Typography
            variant={labelVariant}
            sx={{ fontWeight: 'fontWeightMedium', color: 'text.primary' }}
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
            <LocalizationProvider
              dateAdapter={AdapterDayjs}
              adapterLocale={esMX}
            >
              <DatePicker
                onChange={(date) => {
                  if (date) {
                    field.onChange(date)
                    setFechaValue(date)
                  } else {
                    field.onChange(null)
                  }
                }}
                label={
                  variant === 'standard'
                    ? rules?.required
                      ? `${label} *`
                      : label
                    : ''
                }
                value={field.value || null} // Aquí se asigna el valor del DatePicker
                ref={field.ref}
                mask={'__/__/____'}
                inputFormat={format}
                minDate={minDate}
                maxDate={maxDate}
                disabled={disabled}
                desktopModeMediaQuery={desktopModeMediaQuery}
                renderInput={(params) => (
                  <>
                    <TextField
                      id={id}
                      name={name}
                      sx={{
                        width: '100%',
                        bgcolor: bgcolor,
                      }}
                      {...params}
                      variant={variant}
                      error={!!error}
                    />
                    {!!error && (
                      <FormHelperText error>{error?.message}</FormHelperText>
                    )}
                  </>
                )}
              />
            </LocalizationProvider>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
              }}
            >
              {plazoAtencion ? (
                <>
                  <Box mr={1}>
                    <Icono
                      fontSize="small"
                      sx={{
                        color:
                          plazoAtencion !== 'string' &&
                          fechaValue &&
                          !fechaValue.isAfter(dayjs()) &&
                          !fechaValue.isSame(dayjs(), 'day')
                            ? theme.palette.error.main
                            : theme.palette.primary.main,
                      }}
                    >
                      access_time
                    </Icono>
                  </Box>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      color:
                        plazoAtencion !== 'string' &&
                        fechaValue &&
                        !fechaValue.isAfter(dayjs()) &&
                        !fechaValue.isSame(dayjs(), 'day')
                          ? theme.palette.error.main
                          : theme.palette.primary.main,
                    }}
                  >
                    {typeof plazoAtencion === 'string'
                      ? // Si plazoAtencion es una cadena de texto, intenta convertirla a una fecha
                        // Si no se puede convertir, muestra la cadena como está
                        dayjs(plazoAtencion).isValid()
                        ? `${dayjs(plazoAtencion).diff(dayjs(), 'days') + 1} días restantes`
                        : plazoAtencion
                      : // Si plazoAtencion no es una cadena de texto, muestra la diferencia en días
                        // entre la fecha actual y plazoAtencion
                        fechaValue
                        ? fechaValue.isAfter(dayjs())
                          ? `${fechaValue.diff(dayjs(), 'days') + 1} días restantes`
                          : fechaValue.isSame(dayjs(), 'day')
                            ? 'Para hoy'
                            : 'Fecha no válida'
                        : 'Sin fecha límite'}
                  </Typography>
                </>
              ) : (
                <>
                  <Box mr={1}>
                    <Icono
                      fontSize="small"
                      sx={{
                        color: theme.palette.primary.main,
                      }}
                    >
                      access_time
                    </Icono>
                  </Box>
                  <Typography
                    variant="subtitle2"
                    color={theme.palette.primary.main}
                  >
                    Sin fecha límite
                  </Typography>
                </>
              )}
            </Box>
          </>
        )}
        rules={{
          ...{
            validate: (val?: string) => {
              if (val && !validarFechaFormato(val, format)) {
                return 'La fecha no es válida'
              }
            },
          },
          ...rules,
        }}
        defaultValue={'' as PathValue<TFieldValues, TName>}
      />
    </div>
  )
}
