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
  fontWeight?: string
  tooltip?: string
  accionCorrecta?: () => void
}

export const AsuntoCustom = ({
  //contenedor
  maxWidth = '280px',
  minWidth = '50px',
  margin = '10px 0px 0px 0px',
  flexDirectionColum,
  //label
  label = 'Asunto',
  variantLabel = 'body1',
  colorLabel = 'primary',
  iconoLabel,
  //contenido
  contenido,
  variantContenido = 'body1',
  colorContenido = 'text.primary',
  iconoContenido,
  contenidoLineas = 4,
  fontWeight,
  //tooltip
  tooltip,
  accionCorrecta,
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

  const renderContenido = () => (
    <Box
      sx={{
        display: 'flex',
        maxWidth: maxWidth,
        minWidth: minWidth,
        flexDirection: flexDirectionColum ? 'column' : xs ? 'column' : 'row',
      }}
    >
      <Box
        display={'flex'}
        alignItems={iconoLabel ? (flexDirectionColum ? 'center' : 'start') : {}}
      >
        {iconoLabel && <Icono fontSize={'small'}>{iconoLabel}</Icono>}
        <Typography
          variant={variantLabel}
          color={colorLabel}
          pr={1}
          display={'flex'}
          alignItems={
            iconoLabel ? (flexDirectionColum ? 'center' : 'start') : {}
          }
          noWrap
          fontWeight={fontWeight}
        >
          {label}
          {xs ? '' : flexDirectionColum ? '' : ':'}
        </Typography>
      </Box>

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
        {iconoContenido && <Icono fontSize={'small'}>{iconoContenido}</Icono>}
        <Typography
          variant={variantContenido}
          color={colorContenido}
          ref={textRef}
          fontWeight={fontWeight}
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: contenidoLineas,
            WebkitBoxOrient: 'vertical',
            whiteSpace: 'normal',
          }}
        >
          {contenido}
        </Typography>
      </Box>
    </Box>
  )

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
      {tooltip && accionCorrecta ? (
        <TooltipCustom title={tooltip}>
          <Box sx={{ cursor: 'pointer' }} onClick={accionCorrecta}>
            {renderContenido()}
          </Box>
        </TooltipCustom>
      ) : (
        renderContenido()
      )}
      {esOverflow && (
        <Box sx={{ ml: 'auto' }}>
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
                    <Icono color="inherit" fontSize={'small'} sx={{ mr: 0.2 }}>
                      assignment
                    </Icono>
                    <Typography color="inherit" variant={'inherit'}>
                      {label}
                    </Typography>
                  </Box>
                )}

                <Typography variant={'inherit'}>{contenido}</Typography>
              </Box>
            }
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
