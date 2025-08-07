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

export type VariantType = OverridableStringUnion<
  Variant | 'inherit',
  TypographyPropsVariantOverrides
>

type TruncatedTextProps = {
  text: string
  label?: string
  textoTooltip?: string
  variant?: VariantType
  color?: string
  icono?: string
  fontWeight?: number
  iconoFontSize?: OverridableStringUnion<
    'inherit' | 'large' | 'medium' | 'small',
    IconPropsSizeOverrides
  >
  iconoTooltip?: string
  contenidoLineas: number
  flexDirectionColum?: boolean
  margin?: string
  mostrarSiempreTooltip?: boolean
  enterDelayTooltip?: number
  tieneBorder?: boolean
  textAlign?:
    | 'center'
    | 'left'
    | 'right'
    | 'justify'
    | 'inherit'
    | 'initial'
    | 'unset'
}

export const TextoTruncado = ({
  text,
  label,
  textoTooltip,
  variant,
  color,
  icono,
  iconoFontSize = 'inherit',
  iconoTooltip,
  contenidoLineas,
  flexDirectionColum,
  margin,
  fontWeight,
  mostrarSiempreTooltip = false,
  enterDelayTooltip,
  textAlign,
  tieneBorder,
}: TruncatedTextProps): ReactElement => {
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
  }, [text])

  return (
    <TooltipCustom
      title={
        <Box>
          {label && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                color: theme.palette.primary.main,
              }}
            >
              <Icono color="inherit" fontSize={iconoFontSize} sx={{ mr: 0.2 }}>
                {iconoTooltip}
              </Icono>
              <Typography color="inherit" variant={'inherit'}>
                {label}
              </Typography>
            </Box>
          )}

          <Typography variant={'inherit'}>
            {textoTooltip ? textoTooltip : text}
          </Typography>
        </Box>
      }
      mostrarTooltip={overflow || mostrarSiempreTooltip}
      closeDelayDispositivoTactil={3000}
      closeDelay={200}
      enterDelay={enterDelayTooltip}
    >
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'row',
          width: 'fit-content',
          maxWidth: '100%',
          minWidth: '20px',
          alignItems: icono
            ? flexDirectionColum
              ? 'center'
              : 'start'
            : 'flex-start',
          px: tieneBorder ? 0.5 : 0,
          m: 0,
          color: color,
          margin: margin,
          borderRadius: tieneBorder ? 2 : 0,
          border: tieneBorder ? `1px solid ${color}` : {},
        }}
      >
        {icono && (
          <Icono fontSize={iconoFontSize} color={'inherit'} sx={{ mr: 0.2 }}>
            {icono}
          </Icono>
        )}
        <Typography
          variant={variant}
          fontWeight={fontWeight}
          color={color}
          ref={textRef}
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: contenidoLineas,
            WebkitBoxOrient: 'vertical',
            whiteSpace: 'normal',
            textAlign: textAlign,
          }}
        >
          {text}
        </Typography>
      </Box>
    </TooltipCustom>
  )
}
