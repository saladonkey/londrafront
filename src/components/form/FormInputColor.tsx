import { Control, Controller, FieldValues, FieldPath } from 'react-hook-form'
import Typography from '@mui/material/Typography'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import { IconButton, InputLabel, PopoverProps } from '@mui/material'
import { Variant } from '@mui/material/styles/createTypography'
import {
  MuiColorInput,
  MuiColorInputFormat,
  MuiColorInputValue,
  MuiColorButtonProps,
} from 'mui-color-input'
import { regexp } from '@/config/Constantes'

declare type ColorButtonElement = (props: MuiColorButtonProps) => JSX.Element

type FormInputColorProps<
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
  onClear?: () => void
  variant?: 'standard' | 'outlined' | 'filled'
  bgcolor?: string
  placeholder?: string
  labelVariant?: Variant
  format?: MuiColorInputFormat
  adornment?: ColorButtonElement
  fallbackValue?: MuiColorInputValue
  disablePopover?: boolean
  isAlphaHidden?: boolean
  popoverProps?: PopoverProps
}

export const FormInputColor = <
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
  onClear,
  variant,
  bgcolor,
  labelVariant = 'subtitle2',
  placeholder,
  format = 'hex',
  isAlphaHidden,
  fallbackValue,
  disablePopover,
  adornment,
  popoverProps,
}: FormInputColorProps<TFieldValues, TName>) => {
  return (
    <div>
      <InputLabel htmlFor={id}>
        <Typography variant={labelVariant} sx={{ color: 'text.primary' }}>
          {label}
        </Typography>
      </InputLabel>
      <Controller
        name={name}
        control={control}
        rules={{
          ...(rules ? rules : {}),
          pattern: {
            value: regexp.colorValido,
            message: 'El color ingresado es inválido',
          },
        }}
        render={({ field, fieldState: { error, invalid } }) => (
          <MuiColorInput
            {...field}
            id={id}
            sx={{
              width: '100%',
              bgcolor: bgcolor,
            }}
            format={format}
            helperText={!!error ? error.message : ''}
            error={invalid || !!error}
            variant={variant}
            size={size}
            disabled={disabled}
            placeholder={placeholder}
            InputProps={{
              endAdornment: field.value && onClear && (
                <IconButton
                  size="small"
                  color="primary"
                  onClick={() => {
                    if (onClear) {
                      onClear()
                    }
                  }}
                ></IconButton>
              ),
            }}
            isAlphaHidden={isAlphaHidden}
            fallbackValue={fallbackValue}
            disablePopover={disablePopover}
            Adornment={adornment}
            PopoverProps={popoverProps}
          />
        )}
      />
    </div>
  )
}
