import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import {
  Control,
  Controller,
  FieldPath,
  FieldValues,
  PathValue,
} from 'react-hook-form'
import { FormHelperText, TextField, TextFieldVariants } from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import esMX from 'dayjs/locale/es-mx'
import { Variant } from '@mui/material/styles/createTypography'
import dayjs, { Dayjs } from 'dayjs'
import { TimePicker } from '@mui/x-date-pickers'

type FormTimePickerProps<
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
}

export const FormInputTime = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  size = 'small',
  disabled,
  rules,
  bgcolor,
  variant = 'standard',
  desktopModeMediaQuery = '',
}: FormTimePickerProps<TFieldValues, TName>) => {
  return (
    <div>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={esMX}>
            <TimePicker
              label={
                variant === 'standard'
                  ? rules?.required
                    ? `${label} *`
                    : label
                  : ''
              }
              onChange={(data) => {
                if (data) {
                  field.onChange(dayjs(data).format('HH:mm'))
                  return
                }
                field.onChange(data)
              }}
              value={field.value ? dayjs(`2023-01-01 ${field.value}`) : ''}
              ref={field.ref}
              disabled={disabled}
              desktopModeMediaQuery={desktopModeMediaQuery}
              renderInput={(params) => (
                <>
                  <TextField
                    id={id}
                    name={name}
                    variant={variant}
                    sx={{ width: '100%', bgcolor: bgcolor }}
                    size={size}
                    {...params}
                    error={disabled ? undefined : !!error}
                    InputLabelProps={{ shrink: true }}
                  />
                  {!!error && !disabled && (
                    <FormHelperText error>{error?.message}</FormHelperText>
                  )}
                </>
              )}
            />
          </LocalizationProvider>
        )}
        rules={rules}
        defaultValue={'' as PathValue<TFieldValues, TName>}
      />
    </div>
  )
}
