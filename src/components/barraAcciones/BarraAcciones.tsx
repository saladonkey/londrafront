import { Box, Button, useTheme } from '@mui/material'
import { Icono } from '@/components/Icono'
import { AccionItem } from '@/types/hojaRutaTypes'

type Props = {
  acciones: AccionItem[]
  justifyContent?: 'left' | 'right' | 'center'
  fullWidth?: boolean
}

export const BarraAcciones = ({
  acciones,
  justifyContent = 'left',
  fullWidth,
}: Props) => {
  const theme = useTheme()

  return (
    <Box
      position={'absolute'}
      display={'flex'}
      top={'12px'}
      left={'12px'}
      height={'56px'}
      zIndex={2}
      border={`solid ${theme.palette.divider} 1px`}
      borderRadius={'45px'}
      sx={{ backgroundColor: theme.palette.background.paper }}
    >
      <Box
        sx={{ width: '100%', maxWidth: fullWidth ? '100%' : '8.5in' }}
        display={'flex'}
        justifyContent={justifyContent}
        alignItems={'center'}
        p={1}
      >
        {acciones.map((accion, accionIndex) => {
          const variant = accion.variant || 'contained'
          return (
            <Box ml={accionIndex > 0 ? 1 : 0} key={accionIndex}>
              <Button
                variant={variant}
                onClick={accion.onClick}
                disabled={accion.disabled}
                startIcon={<Icono color="inherit">{accion.icono}</Icono>}
                sx={{ borderRadius: '45px' }}
              >
                {accion.label}
              </Button>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}
