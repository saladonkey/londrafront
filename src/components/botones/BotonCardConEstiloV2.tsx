import {
  alpha,
  Box,
  Button,
  CircularProgress,
  Theme,
  Typography,
  useTheme,
} from '@mui/material'
import { Icono } from '../Icono'
type BotonesConEstiloProps = {
  bgColor?: string
  color?: string
  icono?: string
  colorIcono?: string
  label?: string
  colorCirculo2?: string
  loading?: boolean
  width?: string
  border?: string
  bgColorGradient?: string
  sizeIcono?: 'small' | 'inherit' | 'medium' | 'large'
  accionBoton: () => void
}

export const boxShadowCustom = (
  theme: Theme,
  value?: number
): React.CSSProperties => ({
  boxShadow: `0 2px 4px ${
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

export const BotonCardConEstiloV2 = ({
  bgColor,
  color,
  icono,
  colorIcono,
  label,
  loading,
  width,
  border,
  sizeIcono = 'large',
  bgColorGradient,
  accionBoton,
}: BotonesConEstiloProps) => {
  const theme = useTheme()

  return (
    <Button
      variant={'contained'}
      sx={{
        minWidth: '50px',
        position: 'relative',
        borderRadius: 2,
        color: loading ? theme.palette.text.disabled : color,
        boxShadow: boxShadowCustom(theme),
        overflow: 'hidden',
        display: 'inline-flex',
        width: width,
        background: loading
          ? theme.palette.divider
          : bgColorGradient
            ? `linear-gradient(to right, ${bgColorGradient} -20%, ${bgColor} 40%)`
            : bgColor,
        alignItems: 'center',
        justifyContent: 'center',
        border: border,
        '&:hover': {
          boxShadow: boxShadowHoverCustom(theme, 0.5),
        },
      }}
      onClick={loading ? undefined : accionBoton}
    >
      {icono && (
        <Box
          sx={{
            display: 'inline-flex',
            justifyContent: 'center',
            alignItems: 'center',
            pl: 2,
            borderRadius: 2,
          }}
        >
          {loading ? (
            <CircularProgress size={'25px'} color={'inherit'} />
          ) : (
            <Icono
              fontSize={sizeIcono}
              sx={{ color: colorIcono }}
              color={'inherit'}
            >
              {icono}
            </Icono>
          )}
        </Box>
      )}
      {label && (
        <Box
          sx={{
            px: 1,
            pr: 2,
          }}
        >
          <Typography variant={'subtitle1'} color={'inherit'}>
            {label}
          </Typography>
        </Box>
      )}
    </Button>
  )
}
