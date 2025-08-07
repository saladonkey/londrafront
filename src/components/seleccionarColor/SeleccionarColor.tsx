import { Box, CardActionArea, useTheme } from '@mui/material'
import { Icono } from '../Icono'

const generateVerticalGradientColors = (
  baseColor: string,
  steps: number
): string[] => {
  const colors: string[] = []
  const start = calculateDarkerColor(baseColor) // color dark
  const mid = parseInt(baseColor.slice(1), 16)
  const end = calculateLighterColor(baseColor) // color lighter

  for (let i = 0; i < steps; i++) {
    const ratio = i / (steps - 1)

    const r1 = ((i < steps / 2 ? start : mid) >> 16) & 0xff
    const g1 = ((i < steps / 2 ? start : mid) >> 8) & 0xff
    const b1 = (i < steps / 2 ? start : mid) & 0xff

    const r2 = ((i < steps / 2 ? mid : end) >> 16) & 0xff
    const g2 = ((i < steps / 2 ? mid : end) >> 8) & 0xff
    const b2 = (i < steps / 2 ? mid : end) & 0xff

    const r = Math.round(
      r1 + (r2 - r1) * (ratio < 0.5 ? ratio * 2 : (ratio - 0.5) * 2)
    )
    const g = Math.round(
      g1 + (g2 - g1) * (ratio < 0.5 ? ratio * 2 : (ratio - 0.5) * 2)
    )
    const b = Math.round(
      b1 + (b2 - b1) * (ratio < 0.5 ? ratio * 2 : (ratio - 0.5) * 2)
    )

    colors.push(
      `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
    )
  }

  return colors
}

const calculateDarkerColor = (baseColor: string): number => {
  const start = parseInt(baseColor.slice(1), 16)
  const r = (start >> 16) & 0xff
  const g = (start >> 8) & 0xff
  const b = start & 0xff

  const rDarker = Math.max(r - 80, 0)
  const gDarker = Math.max(g - 80, 0)
  const bDarker = Math.max(b - 80, 0)

  return (rDarker << 16) | (gDarker << 8) | bDarker
}

const calculateLighterColor = (baseColor: string): number => {
  const start = parseInt(baseColor.slice(1), 16)
  const r = (start >> 16) & 0xff
  const g = (start >> 8) & 0xff
  const b = start & 0xff

  const rLighter = Math.min(r + 80, 255)
  const gLighter = Math.min(g + 80, 255)
  const bLighter = Math.min(b + 80, 255)

  return (rLighter << 16) | (gLighter << 8) | bLighter
}

const generateColorGrid = (baseColors: string[], steps: number): string[][] => {
  return baseColors.map((baseColor) =>
    generateVerticalGradientColors(baseColor, steps)
  )
}

export const obtenerColorTexto = (color: string) => {
  const r = parseInt(color.slice(1, 3), 16)
  const g = parseInt(color.slice(3, 5), 16)
  const b = parseInt(color.slice(5, 7), 16)

  const luminance = 0.299 * r + 0.587 * g + 0.114 * b
  return luminance < 128 ? 'white' : 'black'
}

const baseColors: string[] = [
  //colores oscuros
  // '#2C2C2C', // Dark Grey
  // '#8B0000', // Dark Red
  // '#4B0082', // Indigo
  // '#00008B', // Dark Blue
  // '#006400', // Dark Green
  // '#A0522D', // Sienna
  // '#556B2F', // Dark Olive Green
  // '#DAA520', // Dark Gold
  // '#FF4500', // Orange Red
  // '#C71585', // Medium Violet Red
  // '#FF6347', // Tomato
  // '#8FBC8F', // Dark Sea Green

  //colores vivos
  '#8B0000', // Dark Red
  '#FF5733', // Vibrant Red-Orange
  '#FFBD00', // Bright Yellow
  '#33FF57', // Bright Green
  '#33AFFF', // Bright Sky Blue
  '#D433FF', // Bright Magenta
  '#FF33B2', // Hot Pink
  '#FF6F61', // Coral
  '#00B2FF', // Electric Blue
  '#FF9F00', // Vivid Orange
  // '#5DFF33', // Lime Green
  '#FF00FF', // Fuchsia
  '#FF6600', // Bright Orange

  //colores aleatorios
  //  '#8B0000', // Dark Red
  //     '#FF4500', // Orange Red
  //     '#FF6347', // Tomato
  //     '#DAA520', // Dark Gold
  //     '#4B0082', // Indigo
  //     '#C71585', // Medium Violet Red
  //     '#00008B', // Dark Blue
  //     '#006400', // Dark Green
  //     '#2C2C2C', // gris
]

const colorGrid = generateColorGrid(baseColors, 10)

function obtenerValorAleatorioDeMatriz<T>(matriz: T[][]): T | undefined {
  const filaAleatoria = matriz[Math.floor(Math.random() * matriz.length)]
  const elementoAleatorio =
    filaAleatoria[Math.floor(Math.random() * filaAleatoria.length)]
  return elementoAleatorio
}

export const obtenerColorAleatorio = () => {
  return obtenerValorAleatorioDeMatriz(colorGrid)
}

type Props = {
  color?: string
  onchange: (value: { color: string; colorTexto: string }) => void
}

const SeleccionarColor: React.FC<Props> = ({ color, onchange }) => {
  const theme = useTheme()
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${baseColors.length}, 1fr)`,
        width: '100%',
        height: '100%',
        maxHeight: '400px',
        overflow: 'auto',
        gap: 0.7,
        p: 0.7,
      }}
    >
      {colorGrid.map((columnColors, columnIndex) => (
        <Box
          key={`color-${columnIndex}`}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.7,
          }}
        >
          {columnColors.slice(0, -1).map((bgColor, rowIndex) => {
            const colorTexto = obtenerColorTexto(bgColor)
            return (
              <CardActionArea
                key={`color-${bgColor}-${rowIndex}`}
                sx={{
                  backgroundColor: bgColor,
                  height: '100%',
                  width: '100%',
                  borderRadius: '5px',
                  border: `1px solid ${theme.palette.divider}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  // boxShadow: boxShadowCustom(theme),
                  transition: 'transform 0.3s ease',
                  transform: color === bgColor ? 'scale(1.2)' : {},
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
        </Box>
      ))}
    </Box>
  )
}

export default SeleccionarColor
