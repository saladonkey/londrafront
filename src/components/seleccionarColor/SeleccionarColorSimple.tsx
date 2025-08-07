import { Box, CardActionArea, Typography, useTheme } from '@mui/material'
import Icono from '@mui/icons-material/Check'
import { boxShadowCustom } from '../botones/BotonCardConEstilo'

export const colors = [
  '#FF5733', // Red-Orange
  '#FFC300', // Bright Yellow
  '#28B463', // Vibrant Green
  '#3498DB', // Bright Blue
  '#8E44AD', // Purple
  '#E74C3C', // Bright Red
  '#F39C12', // Orange
  '#1ABC9C', // Turquoise
  '#9B59B6', // Amethyst
  '#2980B9', // Royal Blue
  '#16A085', // Teal
  '#D35400', // Burnt Orange
]

export const obtenerColorAleatorio = () => {
  return colors[Math.floor(Math.random() * colors.length)]
}

type Props = {
  color?: string
  mostrarAdicion?: boolean
  onchange: (value: { color: string; colorTexto: string }) => void
  personalizarColor?: () => void
}

export const SeleccionarColorSimple = ({
  color,
  mostrarAdicion,
  onchange,
  personalizarColor,
}: Props) => {
  const theme = useTheme()
  return (
    <Box sx={{ width: '100%', height: '100%' }}>
      <Typography variant={'body2'} mb={1}>
        Color de etiqueta
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(6, 1fr)`,
          gap: 1.2,
        }}
      >
        {colors.map((bgColor, index) => {
          const colorTexto = color
            ? theme.palette.getContrastText(color)
            : theme.palette.text.primary

          return (
            <CardActionArea
              key={`color-${bgColor}-${index}`}
              sx={{
                backgroundColor: bgColor,
                height: 30,
                width: '100%',
                borderRadius: 1.5,
                border: `1px solid ${theme.palette.divider}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: boxShadowCustom(theme),
                transition: 'transform 0.3s ease',
                transform: color === bgColor ? 'scale(1.2)' : 'scale(1)',
              }}
              onClick={() => {
                onchange({ color: bgColor, colorTexto: colorTexto })
              }}
            >
              {color === bgColor && (
                <Icono fontSize={'medium'} sx={{ color: colorTexto }}>
                  check
                </Icono>
              )}
            </CardActionArea>
          )
        })}

        {mostrarAdicion && (
          <CardActionArea
            key={'customize-color'}
            sx={{
              backgroundColor: 'transparent',
              height: 40,
              width: '100%',
              borderRadius: 1.5,
              border: `1px solid ${theme.palette.divider}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: boxShadowCustom(theme),
              transition: 'transform 0.3s ease',
            }}
            onClick={personalizarColor}
          >
            <Typography
              variant={'body2'}
              color={'text.primary'}
              textAlign={'center'}
            >
              otro color
            </Typography>
          </CardActionArea>
        )}
      </Box>
    </Box>
  )
}
