import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { Box, useTheme } from '@mui/material'
import { ReactNode } from 'react'

type Props = {
  children: ReactNode
  loading?: boolean
}

export const PanelContenido = ({ children, loading }: Props) => {
  const theme = useTheme()
  return (
    <Box
      position={'relative'}
      height={`100%`}
      sx={{ borderTop: `solid ${theme.palette.divider} 1px` }}
      overflow={'auto'}
    >
      {children}
      <Box position={'absolute'} height={4} top={0} left={0} width={'100%'}>
        {loading && <ProgresoLineal />}
      </Box>
    </Box>
  )
}
