import { FormControl, TextField, useTheme } from '@mui/material'
import React, { ReactElement } from 'react'

type Props = {
  name: string
  label: string
  value?: string
  onChange: (name: string, value: string) => void
}

export const TextFilter = ({
  name,
  label,
  value,
  onChange,
}: Props): ReactElement => {
  const theme = useTheme()

  return (
    <FormControl
      fullWidth
      variant="outlined"
      sx={{ margin: theme.spacing(0, 1), overflow: 'hidden' }}
    >
      <TextField
        name={name}
        variant="outlined"
        label={label}
        value={value || ''}
        onChange={(evt) =>
          onChange(evt.target.name as string, evt.target.value as string)
        }
      />
    </FormControl>
  )
}
