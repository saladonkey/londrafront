import { Box, useMediaQuery, useTheme } from '@mui/material'

const ANCHO_MAXIMO_POR_DEFECTO = '2048px'

type Props = {
  children: React.ReactNode
  variant?: 'top0' | 'bottom0'
  fullwidth?: boolean
}

export const MainContainer = ({ children, variant, fullwidth }: Props) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  if (variant === 'top0') {
    return (
      <Box display={'flex'} justifyContent={'center'}>
        <Box
          maxWidth={fullwidth ? '100%' : ANCHO_MAXIMO_POR_DEFECTO}
          sx={{
            width: '100%',
            pt: 0,
            pr: xs ? 1 : 4,
            pb: xs ? 1 : 4,
            pl: xs ? 1 : 4,
          }}
        >
          {children}
        </Box>
      </Box>
    )
  }

  if (variant === 'bottom0') {
    return (
      <Box display={'flex'} justifyContent={'center'}>
        <Box
          maxWidth={fullwidth ? '100%' : ANCHO_MAXIMO_POR_DEFECTO}
          sx={{
            width: '100%',
            pt: xs ? 1 : 4,
            pr: xs ? 1 : 4,
            pb: 0,
            pl: xs ? 1 : 4,
          }}
        >
          {children}
        </Box>
      </Box>
    )
  }

  return (
    <Box display={'flex'} justifyContent={'center'}>
      <Box
        maxWidth={fullwidth ? '100%' : ANCHO_MAXIMO_POR_DEFECTO}
        sx={{
          width: '100%',
          p: xs ? 1 : 4,
        }}
      >
        {children}
      </Box>
    </Box>
  )
}
