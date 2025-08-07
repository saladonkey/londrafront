import React, { ReactElement, useEffect, useRef, useState } from 'react'
import {
  Box,
  IconPropsSizeOverrides,
  Typography,
  TypographyPropsVariantOverrides,
  useTheme,
} from '@mui/material'
import { Icono } from '../Icono'
import { TooltipCustom } from '../tooltip/TooltipCustom'
import { Variant } from '@mui/material/styles/createTypography'
import { OverridableStringUnion } from '@mui/types'
import {
  ValorPrioridadDto,
  ValorTiempoAtencionDto,
} from '@/types/hojaRutaTypes'

type VariantType = OverridableStringUnion<
  Variant | 'inherit',
  TypographyPropsVariantOverrides
>

type PrioridadCustomProps = {
  //prioridad
  prioridad?: {
    prioridad?: ValorPrioridadDto | null
    tiempoAtencion?: ValorTiempoAtencionDto | null | undefined
  }
  variant?: VariantType
  color?: string
  icono: string
  flexDirectionColum?: boolean
  margin?: string
  contenidoLineas: number
  iconoTooltip?: string
  iconoFontSize?: OverridableStringUnion<
    'inherit' | 'large' | 'medium' | 'small',
    IconPropsSizeOverrides
  >
}

export const PrioridadCustom = ({
  prioridad,
  variant,
  color,
  icono,
  flexDirectionColum,
  margin,
  contenidoLineas,
  iconoTooltip,
  iconoFontSize = 'small',
}: PrioridadCustomProps): ReactElement => {
  const label = 'Plazo atención'
  const [overflow, setOverflow] = useState<boolean>(false)
  const textRef = useRef<HTMLDivElement>(null)
  const theme = useTheme()

  useEffect(() => {
    const checkOverflow = () => {
      const element = textRef.current
      if (element) {
        setOverflow(element.scrollHeight > element.clientHeight)
      }
    }
    checkOverflow()
    window.addEventListener('resize', checkOverflow)
    return () => window.removeEventListener('resize', checkOverflow)
  }, [prioridad?.tiempoAtencion?.titulo])

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'row',
        width: 'fit-content',
        maxWidth: '100%',
        minWidth: '30px',
        alignItems: icono
          ? flexDirectionColum
            ? 'center'
            : 'start'
          : 'flex-start',
        p: 0,
        m: 0,
        color: prioridad?.tiempoAtencion?.color,
        margin: margin,
      }}
    >
      {icono && prioridad && (
        <TooltipCustom
          title={
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                color: prioridad?.tiempoAtencion?.color,
              }}
            >
              <Icono
                fontSize={'inherit'}
                sx={{ mr: 0.2, color: 'text.primary' }}
              >
                {iconoTooltip}
              </Icono>
              <Typography color={'text.primary'} variant={'inherit'} mr={1}>
                Prioridad:
              </Typography>
              <Typography
                variant={'inherit'}
                color={prioridad?.prioridad?.color || 'inherit'}
              >
                {prioridad.prioridad?.codigo}
              </Typography>
            </Box>
          }
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {((prioridad?.prioridad?.codigo &&
              prioridad?.prioridad?.codigo !== 'NORMAL') ||
              prioridad.tiempoAtencion?.titulo) && (
              <Icono
                fontSize={iconoFontSize}
                sx={{
                  color: prioridad?.prioridad?.color || 'inherit',
                  mr: 0.2,
                }}
              >
                {icono}
              </Icono>
            )}
          </Box>
        </TooltipCustom>
      )}
      <TooltipCustom
        title={
          <Box>
            {label && prioridad?.tiempoAtencion?.titulo && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  color: theme.palette.primary.main,
                }}
              >
                <Icono color="inherit" fontSize={'inherit'} sx={{ mr: 0.2 }}>
                  {iconoTooltip}
                </Icono>
                <Typography color="inherit" variant={'inherit'}>
                  {label}
                </Typography>
              </Box>
            )}

            <Typography
              variant={'inherit'}
              color={
                prioridad?.tiempoAtencion?.color === 'error'
                  ? theme.palette.error.main
                  : 'inherit'
              }
            >
              {prioridad?.tiempoAtencion?.titulo}
            </Typography>

            {prioridad?.prioridad?.codigo && prioridad?.prioridad?.color && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  color: theme.palette.primary.main,
                  mt: 0.5,
                }}
              >
                <Icono
                  color="inherit"
                  fontSize={iconoFontSize}
                  sx={{ mr: 0.2 }}
                >
                  keyboard_arrow_right
                </Icono>
                <Typography color="inherit" variant={'inherit'}>
                  Prioridad:
                </Typography>
                <Typography
                  variant={'inherit'}
                  sx={{
                    ml: 1,
                    color: prioridad?.prioridad?.color,
                  }}
                >
                  {prioridad?.prioridad?.codigo}
                </Typography>
              </Box>
            )}
          </Box>
        }
        mostrarTooltip={overflow}
        closeDelayDispositivoTactil={3000}
        closeDelay={200}
      >
        <Typography
          variant={variant}
          color={
            prioridad?.tiempoAtencion?.color === 'error'
              ? theme.palette.error.main
              : prioridad?.tiempoAtencion?.color || color
          }
          ref={textRef}
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: contenidoLineas,
            WebkitBoxOrient: 'vertical',
            whiteSpace: 'normal',
          }}
        >
          {prioridad?.tiempoAtencion?.titulo
            ? prioridad?.tiempoAtencion?.titulo
            : prioridad?.prioridad?.codigo &&
                prioridad?.prioridad?.codigo !== 'NORMAL'
              ? `Prioridad:  ${prioridad?.prioridad?.codigo}`
              : ''}
        </Typography>
      </TooltipCustom>
    </Box>
  )
}
