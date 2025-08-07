import React, { ReactElement, useEffect, useRef, useState } from 'react'
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material'
import { Icono } from '../Icono'
import { TooltipCustom } from '../tooltip/TooltipCustom'
import { InfoOutlined } from '@mui/icons-material'

type Props = {
  //contenedor
  maxWidth?: string
  minWidth?: string
  margin?: string
  flexDirectionColum?: boolean
  //label
  label?: string
  variantLabel?:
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
  colorLabel?: string
  iconoLabel?: string
  //contenido
  contenido: string
  variantContenido?:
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
  colorContenido?: string
  iconoContenido?: string
  contenidoLineas?: number
}

export const EtiquetaCustom = ({
  //contenedor
  maxWidth = '100%',
  minWidth = '100px',
  margin = '2px 0px 0px 0px',
  flexDirectionColum,
  //label
  label,
  variantLabel = 'body1',
  colorLabel = 'primary',
  iconoLabel,
  //contenido
  contenido,
  variantContenido = 'body1',
  colorContenido = 'text.primary',
  iconoContenido,
  contenidoLineas = 4,
}: Props): ReactElement => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [esOverflow, setEsOverflow] = useState<boolean>(false)
  const textRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const checkOverflow = () => {
      const element = textRef.current
      if (element) {
        setEsOverflow(element.scrollHeight > element.clientHeight)
      }
    }
    checkOverflow()
    window.addEventListener('resize', checkOverflow)
    return () => window.removeEventListener('resize', checkOverflow)
  }, [contenido])

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        maxWidth: maxWidth,
        minWidth: minWidth,
        margin: margin,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          maxWidth: maxWidth,
          minWidth: minWidth,
          flexDirection: flexDirectionColum ? 'column' : xs ? 'column' : 'row',
        }}
      >
        {label && (
          <Box
            display={'flex'}
            alignItems={
              iconoLabel ? (flexDirectionColum ? 'center' : 'start') : {}
            }
          >
            {iconoLabel && <Icono fontSize={'inherit'}>{iconoLabel}</Icono>}
            <Typography
              variant={variantLabel}
              color={colorLabel}
              pr={1}
              display={'flex'}
              alignItems={
                iconoLabel ? (flexDirectionColum ? 'center' : 'start') : {}
              }
              noWrap
            >
              {label}
              {xs ? '' : flexDirectionColum ? '' : ':'}
            </Typography>
          </Box>
        )}

        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'row',
            width: 'fit-content',
            maxWidth: '100%',
            minWidth: '30px',
            alignItems: iconoContenido
              ? flexDirectionColum
                ? 'center'
                : 'start'
              : {},
            p: 0,
            m: 0,
          }}
        >
          {iconoContenido && (
            <Icono fontSize={'small'} sx={{ mr: 1 }} color="inherit">
              {iconoContenido}
            </Icono>
          )}
          <Typography
            variant={variantContenido}
            color={colorContenido}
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
            {contenido.split('\n').map((line, lineIndex) => (
              <React.Fragment key={lineIndex}>
                {line}
                <br />
              </React.Fragment>
            ))}
          </Typography>
        </Box>
      </Box>
      {esOverflow && (
        <Box sx={{ ml: 'auto' }}>
          <TooltipCustom
            title={contenido}
            closeDelayDispositivoTactil={3000}
            closeDelay={200}
          >
            <InfoOutlined fontSize={'small'} />
          </TooltipCustom>
        </Box>
      )}
    </Box>
  )
}
