import { Box, Typography, alpha, useTheme } from '@mui/material'
import { Icono } from '../Icono'

export type DatosPestania = {
  name: string
  titulo: string
  fijo?: boolean
  seleccionado?: boolean
  sePuedeCerrar?: boolean
  onClick?: () => void
  onDoubleClick?: () => void
  onClose?: () => void
}

type Props = {
  item: DatosPestania
}

export const PestaniaItem = ({ item }: Props) => {
  const theme = useTheme()
  return (
    <Box
      display={'flex'}
      alignItems={'center'}
      sx={{
        color: item.seleccionado ? theme.palette.primary.main : 'default',
        borderTop: `solid ${item.seleccionado ? theme.palette.primary.main : 'transparent'} 2px`,
        borderRight: `solid ${theme.palette.divider} 1px`,
        paddingLeft: '8px',
        paddingRight: '8px',
      }}
      height={'100%'}
    >
      <Box
        onClick={item.onClick}
        onDoubleClick={item.onDoubleClick}
        sx={{
          userSelect: 'none',
          color: item.seleccionado
            ? theme.palette.mode === 'dark'
              ? theme.palette.grey[200]
              : undefined
            : theme.palette.mode === 'dark'
              ? theme.palette.grey[300]
              : theme.palette.getContrastText(theme.palette.primary.main),
        }}
        height={'100%'}
        display={'flex'}
        flexDirection={'row'}
        alignItems={'center'}
        justifyContent={'center'}
      >
        <Typography
          variant="body2"
          fontStyle={item.fijo ? 'normal' : 'italic'}
          sx={{ cursor: 'pointer' }}
          noWrap
          color={'inherit'}
          alignContent={'center'}
        >
          {item.titulo}
        </Typography>
      </Box>
      {item.onClose && (
        <Box
          onClick={item.onClose}
          sx={{
            borderRadius: '50%',
            width: '20px',
            height: '20px',
            border: 'solid transparent 1px',
            '& :hover': {
              fontWeight: 'bold',
              color: item.seleccionado
                ? theme.palette.primary.main
                : theme.palette.mode === 'dark'
                  ? alpha(theme.palette.text.primary, 0.5)
                  : theme.palette.grey[200],
            },
            color: item.seleccionado
              ? theme.palette.primary.main
              : alpha(theme.palette.text.primary, 0.1),
          }}
        >
          <Icono fontSize="small" color="inherit">
            close
          </Icono>
        </Box>
      )}
    </Box>
  )
}
