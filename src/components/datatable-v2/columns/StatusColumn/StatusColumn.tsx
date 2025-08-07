import { Box, useTheme } from '@mui/material'
import React, { ReactElement } from 'react'

type Props = {
  status: string
  color?: string
  background?: string
}

export const StatusColumn = ({
  status,
  color = '#000',
  background = '#fff',
}: Props): ReactElement => {
  const theme = useTheme()
  return (
    <Box
      padding={theme.spacing(0.5, 1)}
      margin={theme.spacing(0, 2)}
      textTransform={'uppercase'}
      textAlign={'center'}
      style={{ color, background }}
    >
      {status}
    </Box>
  )
}
