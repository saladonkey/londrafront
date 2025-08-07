import { FormControl } from '@mui/material'
import { optionTypeRegional } from '@/context/UsuarioProvider'
import { Dot } from '../../dot/Dot'
import { FormInputAutocomplete } from '../FormInputAutocomplete'
import {
  Control,
  FieldValues,
  FieldPath,
  RegisterOptions,
} from 'react-hook-form'

type Props<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  disabled?: boolean
  options: optionTypeRegional[]
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  onChange?: (value: optionTypeRegional | null) => void
  loading?: boolean
  initialOptions?: optionTypeRegional[]
  variant?: 'standard' | 'outlined'
  placeholder?: string
  disableClearable?: boolean
}

export const FormInputRegional = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>(
  props: Props<TFieldValues, TName>
) => {
  return (
    <>
      <FormControl fullWidth>
        <FormInputAutocomplete
          {...props}
          options={props.options}
          getOptionLabel={(option: optionTypeRegional) => {
            return option.label
          }}
          getOptionDisabled={(option) => Boolean(option.disabled)}
          onChange={(opt) => {
            if (props.onChange) props.onChange(opt as optionTypeRegional | null)
          }}
          isOptionEqualToValue={(option, value) => {
            return option.value === value.value
          }}
          renderOption={(option) => (
            <Dot
              color={option.metadata.color}
              variant="regional"
              label={option.label}
            />
          )}
          variant="standard"
          noOptionsText={'No se encontraron opciones, intenta nuevamente.'}
        />
      </FormControl>
    </>
  )
}
