import React, { ReactElement } from 'react'

import { FilterOption } from '../Types'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'

type Props = {
  name: string
  label: string
  value?: string
  options: FilterOption[]
  onChange: (name: string, value: string | number) => void
}

export const SelectFilter = ({
  name,
  label,
  value,
  options,
  onChange,
}: Props): ReactElement => {
  return (
    <FormControl variant="outlined" fullWidth>
      <InputLabel id={`form-input-select-${name}`}>{label}</InputLabel>
      <Select
        labelId={`form-input-select-${name}`}
        name={name}
        value={value || ''}
        label={label}
        variant="outlined"
        onChange={(evt) =>
          onChange(
            evt.target.name as string,
            evt.target.value as string | number
          )
        }
        displayEmpty
      >
        <MenuItem key="0" value="1">
          TODOS
        </MenuItem>
        {options.map((opt, optIndex) => {
          return (
            <MenuItem key={optIndex} value={opt.value}>
              {opt.label}
            </MenuItem>
          )
        })}
      </Select>
    </FormControl>
  )
}
