import {
  Control,
  Controller,
  FieldValues,
  FieldPath,
  PathString,
  FieldError,
} from 'react-hook-form'
import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import React from 'react'

type FormInputCheckboxProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: PathString
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  disabled?: boolean
  onChange?: (checked: boolean) => void
  error?: FieldError
}

export const FormInputCheckbox = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  rules,
  disabled,
  onChange,
  error: customError,
}: FormInputCheckboxProps<TFieldValues, TName>) => {
  return (
    <FormControl size={'small'} variant={'outlined'}>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => {
          return (
            <>
              <FormControlLabel
                label={label}
                control={
                  <Checkbox
                    {...field}
                    checked={(field.value || '') as unknown as boolean}
                    id={id}
                    disabled={disabled}
                    onChange={(event, checked) => {
                      field.onChange(event, checked)
                      if (onChange) {
                        onChange(checked)
                      }
                    }}
                  />
                }
              />
              {!!error && (
                <FormHelperText error>{error?.message}</FormHelperText>
              )}
              {!error && !!customError && (
                <FormHelperText error>{customError?.message}</FormHelperText>
              )}
            </>
          )
        }}
        rules={rules}
      />
    </FormControl>
  )
}
