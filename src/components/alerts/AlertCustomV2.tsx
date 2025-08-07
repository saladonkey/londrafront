import {
  Alert,
  AlertTitle,
  Collapse,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'
import { ReactElement, useState } from 'react'
import { IconoTooltip } from '../botones/IconoTooltip'
import { Icono } from '../Icono'

type Props = {
  titulo?: string | ReactElement
  mensaje: string | ReactElement
  variant?: 'success' | 'info' | 'warning' | 'error'
  icono?: string
  sizeIcono?: 'inherit' | 'large' | 'medium' | 'small'
  color?: 'primary'
  mostrarBotonCerrar?: boolean
  tieneBorde?: 'izquierdo' | 'completo'
}

export const AlertCustomV2 = ({
  mensaje,
  titulo,
  variant = 'info',
  mostrarBotonCerrar = false,
  tieneBorde = 'completo',
  icono,
  sizeIcono = 'medium',
}: Props) => {
  const theme = useTheme()
  sizeIcono = sizeIcono ? sizeIcono : 'medium'
  const [open, setOpen] = useState(true)
  const esDark = theme.palette.mode === 'dark'

  const getColorBordeIzquierdo = (alphaValue: number) => {
    let baseColor
    switch (variant) {
      case 'success':
        baseColor = esDark
          ? theme.palette.success.dark
          : theme.palette.success.main
        break
      case 'warning':
        baseColor = esDark
          ? theme.palette.warning.dark
          : theme.palette.warning.main
        break
      case 'error':
        baseColor = esDark //
          ? theme.palette.error.dark
          : theme.palette.error.main
        break
      case 'info':
      default:
        baseColor = esDark //
          ? theme.palette.info.dark
          : theme.palette.info.main
        break
    }
    return alpha(baseColor, alphaValue)
  }
  const colorPrincipal =
    tieneBorde === 'izquierdo'
      ? getColorBordeIzquierdo(1)
      : tieneBorde === 'completo'
        ? getColorBordeIzquierdo(0.5)
        : ''

  const renderIconosPorDefecto = {
    success: (
      <Icono
        fontSize={sizeIcono}
        color={'inherit'}
        sx={{ mt: titulo ? 0 : 0.5 }}
      >
        check_circle
      </Icono>
    ),
    warning: (
      <Icono
        fontSize={sizeIcono}
        color={'inherit'}
        sx={{ mt: titulo ? 0 : 0.5 }}
      >
        warning_amber
      </Icono>
    ),
    error: (
      <Icono
        fontSize={sizeIcono}
        color={'inherit'}
        sx={{ mt: titulo ? 0 : 0.5 }}
      >
        error_outline
      </Icono>
    ),
    info: (
      <Icono
        fontSize={sizeIcono}
        color={'inherit'}
        sx={{ mt: titulo ? 0 : 0.5 }}
      >
        info
      </Icono>
    ),
  }

  const colorBordeCompleto = alpha(colorPrincipal, 0.1)
  const colorBordeIzquierdo = alpha(colorPrincipal, 0.5)

  return (
    <>
      <Collapse in={open}>
        <Alert
          severity={variant}
          action={
            mostrarBotonCerrar ? (
              <IconoTooltip
                id={`btn-cerrar-alerta`}
                name={`btn-cerrar-alerta`}
                titulo={'Cerrar alerta'}
                color={'inherit'}
                accion={() => {
                  setOpen(!open)
                }}
                icono={'close'}
                fontSize={'small'}
              />
            ) : null
          }
          sx={{
            border:
              tieneBorde === 'completo'
                ? `solid ${colorBordeCompleto} 1px`
                : `solid ${colorBordeCompleto} 1px`,
            borderLeft:
              tieneBorde === 'izquierdo' //
                ? `solid ${colorBordeIzquierdo} 2px`
                : undefined,
          }}
          icon={
            icono ? (
              <Icono
                color="inherit"
                fontSize={sizeIcono}
                sx={{ mt: titulo ? 0 : 0.5 }}
              >
                {icono}
              </Icono>
            ) : undefined
          }
          iconMapping={renderIconosPorDefecto}
        >
          <AlertTitle>{titulo}</AlertTitle>
          {typeof mensaje === 'string' ? (
            <Typography>{mensaje}</Typography>
          ) : (
            mensaje
          )}
        </Alert>
      </Collapse>
    </>
  )
}
