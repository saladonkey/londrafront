import {
  alpha,
  Box,
  CardActionArea,
  CircularProgress,
  keyframes,
  Theme,
  Typography,
  TypographyPropsVariantOverrides,
  useTheme,
} from '@mui/material'
import { Icono } from '../Icono'
import { OverridableStringUnion } from '@mui/types'
import { Variant } from '@mui/material/styles/createTypography'
import { ReactNode } from 'react'

type VariantType = OverridableStringUnion<
  Variant | 'inherit',
  TypographyPropsVariantOverrides
>

type BotonesConEstiloProps = {
  bgColor?: string
  color?: string
  icono?: string
  colorIcono?: string
  label?: string
  texto?: string | ReactNode
  colorCirculo1?: string
  colorCirculo2?: string
  loading?: boolean
  margin?: string
  variantLabel?: VariantType
  iconoReact?: React.ReactNode
  height?: string
  colorBorder?: string
  accionBoton?: () => void
}

export const boxShadowCustom = (
  theme: Theme,
  value?: number
): React.CSSProperties => ({
  boxShadow: `0 2px 7px ${
    theme.palette.mode === 'dark'
      ? alpha('#000000', value ? value : 0 + 0.5)
      : alpha('#000000', value ? value : 0 + 0.1)
  }`,
})

export const boxShadowHoverCustom = (
  theme: Theme,
  value?: number
): React.CSSProperties => ({
  boxShadow: `0 0px 10px ${
    theme.palette.mode === 'dark'
      ? alpha(theme.palette.primary.main, value ? value : 0 + 0.3)
      : alpha(theme.palette.primary.main, value ? value : 0 + 0.3)
  }`,
})

const skeletonKeyframes = keyframes`
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: calc(200px + 100%) 0;
  }
`

const getSkeletonAnimation = (color: string) => ({
  background: `linear-gradient(90deg, ${alpha(color, 0)} 0%, ${alpha(color, 0.2)} 20%, ${alpha(color, 0.5)} 60%, ${alpha(color, 0)} 100%)`,
  backgroundSize: '200px 100%',
  animation: `${skeletonKeyframes} 3s ease-in-out infinite`,
})

export const BotonCardConEstilo = ({
  bgColor,
  color,
  icono,
  colorIcono,
  label,
  texto,
  loading,
  colorCirculo1 = '#fff',
  colorCirculo2 = '#fff',
  variantLabel,
  margin,
  iconoReact,
  height,
  colorBorder,
  accionBoton,
}: BotonesConEstiloProps) => {
  const theme = useTheme()

  const beforeCircleStyles: () => React.CSSProperties = () => ({
    content: '""',
    position: 'absolute',
    top: -20,
    right: 130,
    width: 120,
    height: 120,
    borderRadius: '50%',
    background: `linear-gradient(to bottom, ${alpha(colorCirculo1, 0.5)}, ${alpha(colorCirculo1, 0)})`,
    transform: 'translate(50%, -50%)',
  })

  const beforeCircle2Styles: () => React.CSSProperties = () => ({
    content: '""',
    position: 'absolute',
    top: 20,
    right: 0,
    width: 240,
    height: 240,
    borderRadius: '50%',
    background: `linear-gradient(to bottom, ${alpha(colorCirculo2, 0.6)}, ${alpha(colorCirculo2, 0)})`,
    transform: 'translate(50%, -50%) rotate(45deg)',
  })

  const skeletonAnimation = getSkeletonAnimation(theme.palette.background.paper)

  return (
    <CardActionArea
      sx={{
        m: margin,
        position: 'relative',
        borderRadius: 2,
        height: height,
        p: 2,
        color: loading ? theme.palette.text.disabled : color,
        border: `1px solid ${colorBorder ? colorBorder : theme.palette.divider}`,
        boxShadow: boxShadowCustom(theme, 0.2),
        overflow: 'hidden',
        backgroundColor: loading ? theme.palette.divider : bgColor,
        ...(loading && skeletonAnimation),
      }}
      onClick={loading ? undefined : accionBoton}
    >
      <Box sx={beforeCircleStyles} />
      <Box sx={beforeCircle2Styles} />
      <Box>
        {icono && (
          <Box
            sx={{
              bgcolor: alpha(theme.palette.divider, 0.1),
              display: 'inline-block',
              justifyContent: 'center',
              alignItems: 'center',
              mt: 0.5,
              pt: 0.5,
              px: 1,
              borderRadius: 2,
            }}
          >
            {loading ? (
              <CircularProgress size={'25px'} color={'inherit'} />
            ) : (
              <Icono
                fontSize={'large'}
                sx={{ color: colorIcono }}
                color={'inherit'}
              >
                {icono}
              </Icono>
            )}
          </Box>
        )}

        {iconoReact && (
          <Box
            sx={{
              bgcolor: alpha(theme.palette.divider, 0.07),
              display: 'inline-block',
              justifyContent: 'center',
              alignItems: 'center',
              mt: 0.5,
              pt: 0.5,
              px: 1,
              borderRadius: 2,
            }}
          >
            {iconoReact}
          </Box>
        )}
      </Box>

      <Box>
        {label && (
          <Typography
            mt={1}
            variant={variantLabel ? variantLabel : 'body1'}
            color={'inherit'}
          >
            {label}
          </Typography>
        )}
        {typeof texto === 'string' ? (
          <Typography variant={'h6'}>{texto}</Typography>
        ) : (
          texto
        )}
      </Box>
    </CardActionArea>
  )
}
