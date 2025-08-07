import { Alert, Box, Typography, alpha, useTheme } from '@mui/material'
import { ReactElement } from 'react'
import { Icono } from '../Icono'

type Props = {
  mensaje: string | ReactElement
  icono?: string
  color?: 'primary'
}

export const AlertCustom = ({
  mensaje,
  icono = 'task_alt',
  color = 'primary',
}: Props) => {
  const theme = useTheme()
  return (
    <Alert
      variant="outlined"
      color={color as any}
      sx={{
        border: 'unset',
        borderLeft: `solid ${theme.palette.primary.main} 4px`,
        bgcolor: alpha(theme.palette.primary.light, 0.1),
      }}
      icon={<Icono>{icono}</Icono>}
    >
      <Box display={'flex'} alignItems={'center'}>
        <Box>
          {typeof mensaje === 'string' ? (
            <Typography>{mensaje}</Typography>
          ) : (
            mensaje
          )}
        </Box>
      </Box>
    </Alert>
  )
}
