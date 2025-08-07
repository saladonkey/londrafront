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
import { QueryBuilderRounded } from '@mui/icons-material'

type FormDatePickerProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  plazoAtencion?: string | Dayjs | null | undefined
  prioridad?: string
  plazo?: string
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

export const FormInputDateDerivarV2 = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  bgcolor,
  format = 'DD/MM/YYYY',
  disabled,
  plazoAtencion,
  rules,
  minDate,
  maxDate,
  desktopModeMediaQuery = '',
  variant = 'standard',
}: FormDatePickerProps<TFieldValues, TName>) => {
  const [fechaValue, setFechaValue] = useState<Dayjs | null>(null)
  const theme = useTheme()

  return (
    <div>
      <Typography
        sx={{
          fontSize: '10px',
          fontWeight: 'small',
          color: theme.palette.secondary.dark,
          mb: '-7px',
          mt: '8px',
        }}
      >
        {label}
      </Typography>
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
                value={field.value || null}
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
                        '& .MuiInputBase-input': {
                          color: 'transparent',
                        },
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
                mt: '-30px',
                color: theme.palette.primary.main,
                position: 'absolute',
                zIndex: 1,
              }}
            >
              <QueryBuilderRounded sx={{ mr: '5px' }} />
              {plazoAtencion ? (
                <Typography>
                  {typeof plazoAtencion === 'string'
                    ? dayjs(plazoAtencion).isValid()
                      ? `${dayjs(plazoAtencion).diff(dayjs(), 'days') + 1} días restantes`
                      : plazoAtencion
                    : fechaValue
                      ? fechaValue.isAfter(dayjs())
                        ? `${fechaValue.diff(dayjs(), 'days') + 1} días restantes`
                        : fechaValue.isSame(dayjs(), 'day')
                          ? 'Para hoy'
                          : 'Fecha no válida'
                      : 'Sin fecha límite'}
                </Typography>
              ) : (
                <Typography>Fecha no válida</Typography>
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
