import React from 'react'
import { CopyToClipboard } from 'react-copy-to-clipboard'
import { useAlerts } from '@/hooks'
import { alpha, Box, Typography, useTheme } from '@mui/material'
import { Icono } from '../Icono'
import { TooltipCustom } from '../tooltip/TooltipCustom'

type CopiarIconoPortapapelProps = {
  texto?: React.ReactNode
  title?: string
  habilitar?: boolean
  duracionMensaje?: number
  mensajeAlerta?: boolean
  background?: string
  color?: string
  fijarTema?: 'dark' | 'light'
}

export const CopiarIconoPortapapel: React.FC<CopiarIconoPortapapelProps> = ({
  texto,
  title = 'Copiar texto', //title del tooltip inicial
  habilitar = true, //accion para copiar o no el texto
  duracionMensaje = 1500, //duracion para mostrar el tooltip
  mensajeAlerta = false, //mostrar alerta al copiar el mensaje
  color,
  fijarTema,
}) => {
  //para el copiado de texto
  const { AlertaCopiaTexto } = useAlerts()
  const [copiado, setCopiado] = React.useState(false)
  const accionCopiar = () => {
    setCopiado(true)
    if (mensajeAlerta && !copiado) {
      AlertaCopiaTexto({ mensaje: 'Texto copiado', duracion: duracionMensaje })
    }
  }
  const theme = useTheme()
  //para converitr el texto en string
  const obtenerTextoNodo = (nodo: React.ReactNode): string => {
    if (typeof nodo === 'string') {
      return nodo
    } else if (Array.isArray(nodo)) {
      return nodo.map(obtenerTextoNodo).join('')
    } else if (React.isValidElement(nodo)) {
      return obtenerTextoNodo(nodo.props.children)
    } else {
      return 'No es posible copiar el texto.'
    }
  }

  const handleMouseLeave = () => {
    setTimeout(() => {
      setCopiado(false)
    }, 1500)
  }

  const renderCopyIcon = () => (
    <>
      {copiado ? (
        <Typography
          sx={{
            ml: -3,
            mt: 0,
            bgcolor: theme.palette.background.paper,
            px: 1,
            width: '76px',
            border: `solid ${theme.palette.primary.main} 1px`,
            borderRadius: 1,
            position: 'absolute',
            left: '-30px',
            top: '-12px',
          }}
          fontWeight={500}
          color={theme.palette.primary.main}
        >
          Copiado
        </Typography>
      ) : (
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: color ? color : 'inherit',
            '&:hover': {
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: fijarTema
                ? theme.palette.primary[fijarTema]
                : theme.palette.primary.dark,
            },
            borderRadius: '5px',
            p: '3px',
          }}
        >
          <Icono
            sx={{
              color: 'inherit',
              fontSize: '16px',
            }}
          >
            content_copy
          </Icono>
        </Box>
      )}
    </>
  )

  return (
    <CopyToClipboard
      text={habilitar ? obtenerTextoNodo(texto) : ''}
      onCopy={() => (habilitar ? accionCopiar() : {})}
    >
      <Box sx={{ m: 0, p: 0, width: '20px' }} onMouseLeave={handleMouseLeave}>
        <TooltipCustom
          title={
            mensajeAlerta ? (
              title
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  height: '20px',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {title}
              </Box>
            )
          }
          cerrarOnclick={mensajeAlerta ? true : false}
          closeDelay={100}
        >
          {renderCopyIcon()}
        </TooltipCustom>
      </Box>
    </CopyToClipboard>
  )
}
