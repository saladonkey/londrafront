import { alpha, Box, Typography, useTheme } from '@mui/material'
import { Icono } from './Icono'

interface Props {
  mensaje: string
}

export default function DocSecreto(contenido: Props) {
  const { mensaje } = contenido
  const theme = useTheme()
  return (
    <Box
      sx={{
        display: 'flex',
        mr: 1,
        ml: 1,
        alignItems: 'center',
        border: `1px ${alpha(theme.palette.primary.main, 0.4)} solid`,
        padding: '0 2px 0 2px',
        borderRadius: 2,
        background: `${alpha(theme.palette.primary.main, 0.1)}`,
      }}
    >
      <Icono
        fontSize="small"
        sx={{ color: `${alpha(theme.palette.primary.main, 0.8)}` }}
      >
        lock
      </Icono>
      <Typography ml={0.5}>{mensaje}</Typography>
    </Box>
  )
}
