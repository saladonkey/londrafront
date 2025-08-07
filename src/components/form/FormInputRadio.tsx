import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  FieldError,
} from 'react-hook-form'
import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  Radio,
  RadioGroup,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import React from 'react'
import { Variant } from '@mui/material/styles/createTypography'

interface OptionType {
  value: string
  label: string
  key: string
  disabled?: boolean
}

type FormInputRadioProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  size?: 'small' | 'medium'
  options: OptionType[]
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  disabled?: boolean
  labelVariant?: Variant
  horizontal?: boolean
  onChange?: (value: string | null) => void
  error?: FieldError
}

export const FormInputRadio = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  options,
  rules,
  disabled,
  horizontal = false,
  onChange,
  error: customError,
}: FormInputRadioProps<TFieldValues, TName>) => (
  <div>
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <FormControl
          fullWidth
          error={!!error || !!customError}
          sx={{ pointerEvents: disabled ? 'none' : undefined }}
        >
          {label && (
            <InputLabel id={`form-input-radio-${name}`} shrink>
              {rules?.required ? `${label} *` : label}
            </InputLabel>
          )}
          <RadioGroup
            row={horizontal}
            value={field.value}
            onChange={(event, value) => {
              field.onChange(event, value)
              if (onChange) {
                onChange(value)
              }
            }}
            id={id}
            name={name}
            sx={{ ml: 1.5, mt: 1 }}
          >
            {options.map((singleOption, index) => (
              <FormControlLabel
                key={index}
                disabled={singleOption.disabled || disabled}
                value={singleOption.value}
                label={singleOption.label}
                control={<Radio />}
              />
            ))}
          </RadioGroup>
          {!!error && <FormHelperText error>{error?.message}</FormHelperText>}
          {!error && !!customError && (
            <FormHelperText error>{customError?.message}</FormHelperText>
          )}
        </FormControl>
      )}
      rules={rules}
    />
  </div>
)
