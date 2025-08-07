import { alpha, Box, Typography, useTheme } from '@mui/material'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { Icono } from '@/components/Icono'
import { useEtiquetas } from '@/context/EtiquetasProvider'
import { useState } from 'react'

type Props = {
  idEtiqueta?: string
  color?: string
  nombre?: string
  ocultarTooltip?: boolean
  ocultarBotonEliminar?: boolean
  accionSeleccionar?: () => void
  accionEliminar?: () => Promise<void>
}

export const EtiquetaLabel = ({
  idEtiqueta,
  color,
  nombre,
  ocultarTooltip,
  ocultarBotonEliminar,
  accionSeleccionar,
  accionEliminar,
}: Props) => {
  const theme = useTheme()
  const [eliminandoEtiqueta, setEliminandoEtiqueta] = useState(false)
  const { armarNombreCompleto, etiquetasArray } = useEtiquetas()

  const etiquetaInfo = etiquetasArray.find((item) => item.value === idEtiqueta)
  const colorEtiqueta = etiquetaInfo?.color
    ? etiquetaInfo.color
    : color || theme.palette.divider
  const nombreEtiqueta = etiquetaInfo?.label || nombre || undefined
  const rutaCompletaEtiqueta = etiquetaInfo
    ? armarNombreCompleto(etiquetaInfo.value)
    : nombreEtiqueta

  const handleAccionEliminar = async () => {
    if (!accionEliminar) return
    if (eliminandoEtiqueta) return
    setEliminandoEtiqueta(true)
    await accionEliminar()
    setEliminandoEtiqueta(false)
  }

  if (nombreEtiqueta) {
    return (
      <Box display={'flex'}>
        <TooltipCustom
          mostrarTooltip={!ocultarTooltip && !!nombreEtiqueta}
          title={
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              Buscar todas las hojas de ruta con la etiqueta
              <Typography
                variant={'body2'}
                sx={{
                  display: 'inline-block',
                  borderRadius: '5px',
                  background: colorEtiqueta,
                  color: theme.palette.getContrastText(colorEtiqueta),
                  alignSelf: 'flex-start',
                  px: 0.5,
                }}
              >
                {rutaCompletaEtiqueta}
              </Typography>
            </Box>
          }
        >
          <Typography color={'inherit'} align="left" variant="caption" noWrap>
            <Box
              sx={{
                p: ocultarBotonEliminar ? '0 8px 0 8px' : '0 4px 0 8px',
                borderRadius: ocultarBotonEliminar ? '8px' : '8px 0 0 8px',
                color: theme.palette.getContrastText(colorEtiqueta),
                bgcolor: alpha(colorEtiqueta, 1),
                height: '20px',
                userSelect: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                ':hover': {
                  bgcolor: alpha(colorEtiqueta, 0.8),
                },
              }}
              onClick={accionSeleccionar}
            >
              <Typography noWrap component={'p'} align="center">
                {nombreEtiqueta}
              </Typography>
            </Box>
          </Typography>
        </TooltipCustom>
        {!ocultarBotonEliminar && (
          <TooltipCustom
            mostrarTooltip={!ocultarTooltip}
            title={`Eliminar etiqueta "${rutaCompletaEtiqueta}" de esta Hoja de ruta`}
          >
            <Box
              sx={{
                px: '4px',
                bgcolor: alpha(colorEtiqueta, 1),
                borderRadius: '0 8px 8px 0',
                height: '20px',
                color: theme.palette.text.disabled,
                ':hover': {
                  color: theme.palette.text.primary,
                  cursor: 'pointer',
                  bgcolor: alpha(colorEtiqueta, 0.8),
                },
              }}
              onClick={handleAccionEliminar}
            >
              <Icono
                color="inherit"
                sx={{
                  color: theme.palette.getContrastText(colorEtiqueta),
                  fontSize: '20px',
                }}
              >
                close
              </Icono>
            </Box>
          </TooltipCustom>
        )}
      </Box>
    )
  }
}
