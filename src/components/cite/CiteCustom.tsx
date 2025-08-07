import React, { ReactElement } from 'react'
import { Box, Chip, Typography, alpha, useTheme } from '@mui/material'
import { CopiarIconoPortapapel } from '../copyText/CopiarIconoPortapapel'
import {
  MENSAJE_DOCUMENTO_NUEVO_DOCUMENTO,
  MENSAJE_DOCUMENTO_SIN_CITE,
  MENSAJE_HOJA_RUTA_SIN_CITE,
} from '@/config/Constantes'
import { TooltipOverflow } from '../tooltip/TooltipOverflow'
import { TooltipCustom } from '../tooltip/TooltipCustom'
import { Icono } from '../Icono'

type Props = {
  cite: string
  tipo?: 'documento' | 'hojaRuta'
  citePadre?: string | null
  maxWidth?: string
  fontSize?: string
  fontWeight?: string
  color?: string
  bordeDegradado?: number
  tieneBorde?: boolean
  tipoCopia?: 'chip' | 'icono'
  textVariant?:
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6'
    | 'subtitle1'
    | 'subtitle2'
    | 'body1'
    | 'body2'
  bgColorIconoCopiar?: string
  colorBorder?: string
  maxWidthNoNuevo?: string
}

export const CiteCustom = ({
  tipo = 'hojaRuta',
  maxWidth = '200px',
  maxWidthNoNuevo,
  fontSize,
  color,
  fontWeight,
  tieneBorde = true,
  bordeDegradado,
  tipoCopia = 'chip',
  citePadre,
  cite,
  textVariant = 'body2',
  bgColorIconoCopiar,
  colorBorder,
}: Props): ReactElement => {
  const theme = useTheme()

  cite =
    tipo === 'hojaRuta'
      ? cite === MENSAJE_HOJA_RUTA_SIN_CITE
        ? MENSAJE_HOJA_RUTA_SIN_CITE
        : cite
      : cite === MENSAJE_DOCUMENTO_SIN_CITE
        ? MENSAJE_DOCUMENTO_NUEVO_DOCUMENTO
        : cite

  const esNuevo =
    cite === MENSAJE_HOJA_RUTA_SIN_CITE ||
    cite === MENSAJE_DOCUMENTO_NUEVO_DOCUMENTO ||
    cite === MENSAJE_DOCUMENTO_SIN_CITE
  return (
    <Box
      sx={{
        maxWidth: maxWidthNoNuevo
          ? !esNuevo
            ? maxWidthNoNuevo
            : maxWidth
          : maxWidth,
        width: 'fit-content',
        border: tieneBorde
          ? esNuevo
            ? `1px solid ${bordeDegradado ? alpha(theme.palette.divider, bordeDegradado) : theme.palette.divider}`
            : `1px solid ${colorBorder ? colorBorder : alpha(theme.palette.primary.main, 0.3)}`
          : {},
        borderRadius: tieneBorde ? '10px' : {},
        p: tieneBorde ? '3px 7px 3px 7px' : {},
        cursor: 'pointer',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        color: color
          ? color
          : esNuevo
            ? theme.palette.text.secondary
            : theme.palette.primary.main,
        position: 'relative',
        '&:hover .icono-copiar': { visibility: 'visible' },
        mr: !esNuevo ? '25px' : undefined,
      }}
      gap={tieneBorde ? 1 : 0}
    >
      <TooltipOverflow
        text={cite}
        cortarPalabra={true}
        mostrarIcono={false}
        textVariant={textVariant}
        fontSize={fontSize}
        fontWeight={fontWeight}
      />

      {citePadre && (
        <TooltipCustom title={`Copia de: ${citePadre}`}>
          {tipoCopia === 'chip' ? (
            <Chip
              variant="outlined"
              label={<Typography fontSize={'inherit'}>Copia</Typography>}
              color={'primary'}
              sx={{
                color: colorBorder ? colorBorder : {},
                borderColor: colorBorder ? colorBorder : {},
              }}
              size={'small'}
            />
          ) : (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Icono
                sx={{
                  cursor: 'pointer',
                }}
                fontSize={'small'}
              >
                copyright
              </Icono>
            </Box>
          )}
        </TooltipCustom>
      )}
      {!esNuevo && (
        <Box
          className="icono-copiar"
          sx={{
            position: 'absolute',
            zIndex: 1,
            right: '-25px',
          }}
        >
          <CopiarIconoPortapapel
            texto={cite}
            background={bgColorIconoCopiar}
            title={'Copiar CITE'}
            fijarTema={theme.palette.mode === 'light' ? 'light' : undefined}
          />
        </Box>
      )}
    </Box>
  )
}
