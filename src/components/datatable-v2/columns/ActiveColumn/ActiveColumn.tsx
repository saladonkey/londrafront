import { Box, Switch } from '@mui/material'
import React, { ReactElement, useState } from 'react'

type Props = {
  active: boolean
  onActiveChange?: (newValue: boolean) => Promise<void>
}

export const ActiveColumn = ({
  active,
  onActiveChange,
}: Props): ReactElement => {
  const [loading, setLoading] = useState<boolean>(false)

  const handleClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.checked
    setLoading(true)
    if (onActiveChange) {
      onActiveChange(newValue).finally(() => setLoading(false))
    }
  }

  return (
    <Box position={'relative'} display={'flex'} justifyContent={'center'}>
      <Switch
        checked={active}
        onChange={handleClick}
        disabled={loading}
        name="checked"
        inputProps={{ 'aria-label': 'secondary checkbox' }}
      />
    </Box>
  )
}
