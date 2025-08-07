import IconoRolSvg from '@/components/icons/IconoRolSvg'
import { Constantes } from '@/config/Constantes'
import { delay } from '@/utils'
import { Box, Collapse, Typography, useTheme } from '@mui/material'
import { ReactNode, useEffect, useState } from 'react'

type PropsConfiguracion = {
  mostrar?: boolean
  children: ReactNode
}

export const ProviderPermisosCompartir = ({
  mostrar,
  children,
}: PropsConfiguracion) => {
  const theme = useTheme()

  const [mostrarConfirmacion, setMostrarConfirmacion] = useState<{
    fondo: boolean
    mensaje: boolean
  }>({ fondo: false, mensaje: false })

  const actualizarMostrar = async (value: boolean) => {
    if (value) {
      setMostrarConfirmacion({ fondo: true, mensaje: false })
      await delay(300)
      setMostrarConfirmacion({ fondo: true, mensaje: true })
    } else {
      setMostrarConfirmacion({ fondo: true, mensaje: false })
      await delay(300)
      setMostrarConfirmacion({ fondo: false, mensaje: false })
    }
  }

  useEffect(() => {
    if (mostrar !== undefined) {
      actualizarMostrar(mostrar)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mostrar])

  return (
    <>
      {mostrarConfirmacion.fondo && (
        <Box
          sx={{
            bottom: 0,
            left: 0,
            right: 0,
            top: 0,
            position: 'absolute',
            gap: 2,
            zIndex: 1,
            width: '100%',
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'end',
          }}
        >
          <Collapse
            in={mostrarConfirmacion.mensaje}
            timeout={370}
            sx={{ width: '100%' }}
          >
            <Box
              sx={{
                position: 'relative',
                width: '100%',
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  backgroundColor:
                    theme.palette.mode === 'dark'
                      ? theme.palette.background.paper
                      : theme.palette.primary.main,
                  backgroundImage: `url(${Constantes.sitePath}/img/mask-banner-grayscale.png)`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'center center',
                  backgroundSize: 'cover',
                  display: 'flex',
                  justifyContent: 'space-between',
                  p: 1,
                  borderRadius: '15px 15px 0px 0px',
                }}
              >
                <Box
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1 }}
                >
                  <IconoRolSvg
                    size={'23px'}
                    rol={'ADMINISTRADOR_ENTIDAD'}
                    color={'#fff'}
                  />

                  <Typography variant={'h6'} color={'#fff'} noWrap>
                    Permisos de Compartir
                  </Typography>
                </Box>
              </Box>

              {children}
            </Box>
          </Collapse>
        </Box>
      )}
    </>
  )
}
