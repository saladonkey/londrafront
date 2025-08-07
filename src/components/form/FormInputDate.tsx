import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  PathValue,
  FieldError,
} from 'react-hook-form'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import {
  FormHelperText,
  InputLabel,
  TextField,
  TextFieldVariants,
  Typography,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import esMX from 'dayjs/locale/es-mx'
import { validarFechaFormato } from '@/utils/fechas'
import { Variant } from '@mui/material/styles/createTypography'
import { Dayjs } from 'dayjs'

type FormDatePickerProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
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
  onChange?: (value: Dayjs | null) => void
  displayFlex?: boolean
  error?: FieldError
}

export const FormInputDate = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  size = 'small',
  format = 'DD/MM/YYYY',
  disabled,
  rules,
  bgcolor,
  minDate,
  maxDate,
  labelVariant = 'subtitle2',
  desktopModeMediaQuery = '',
  variant = 'standard',
  displayFlex = false,
  onChange,
  error: customError,
}: FormDatePickerProps<TFieldValues, TName>) => {
  return (
    <div
      style={
        displayFlex
          ? {
              display: 'flex',
              alignItems: 'center',
              pointerEvents: disabled ? 'none' : undefined,
            }
          : {
              pointerEvents: disabled ? 'none' : undefined,
            }
      }
    >
      {variant !== 'standard' && (
        <InputLabel htmlFor={id}>
          <Typography
            variant={labelVariant}
            sx={{
              fontWeight: 'fontWeightMedium',
              color: 'text.primary',
              pr: displayFlex ? '15px' : {},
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
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={esMX}>
            <DatePicker
              onChange={(value, keyboardInputValue) => {
                field.onChange(value, keyboardInputValue)
                if (onChange) {
                  onChange(value)
                }
              }}
              label={
                variant === 'standard'
                  ? rules?.required
                    ? `${label} *`
                    : label
                  : ''
              }
              value={field.value}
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
                    sx={{ width: '100%', bgcolor: bgcolor }}
                    size={size}
                    {...params}
                    variant={variant}
                    error={!!error || !!customError}
                    InputLabelProps={{ shrink: true }}
                  />
                  {!!error && (
                    <FormHelperText error>{error?.message}</FormHelperText>
                  )}
                  {!error && !!customError && (
                    <FormHelperText error>
                      {customError?.message}
                    </FormHelperText>
                  )}
                </>
              )}
            />
          </LocalizationProvider>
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
