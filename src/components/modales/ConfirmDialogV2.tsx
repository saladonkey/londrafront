import { Constantes } from '@/config/Constantes'
import { Box, Button, Collapse, Typography, useTheme } from '@mui/material'
import { Icono } from '../Icono'
import { delay } from '@/utils'
import React, { forwardRef, Ref, useImperativeHandle, useState } from 'react'
import ProgresoLineal from '../progreso/ProgresoLineal'

export type FormOptions = {
  titulo: string
  mensaje: React.ReactNode
  mostrar?: boolean
  accionCorrecta: () => void
  accionCancelar: () => void
}

export type CompartirRef = { abrir: (opt: FormOptions) => void }

type Props = {
  loading?: boolean
  mostrar?: boolean
}

const ConfirmarDialogo = (
  { loading, mostrar }: Props,
  ref: Ref<CompartirRef>
) => {
  const theme = useTheme()

  const [mostrarConfirmacion, setMostrarConfirmacion] = useState<{
    fondo: boolean
    mensaje: boolean
  }>({ fondo: false, mensaje: false })

  const [opciones, setOpciones] = useState<FormOptions | null>(null)

  const actualizarMostrar = async (value: boolean) => {
    if (value) {
      setMostrarConfirmacion({ fondo: true, mensaje: false })
      await delay(300)
      setMostrarConfirmacion({ fondo: true, mensaje: true })
    } else {
      setMostrarConfirmacion({ fondo: true, mensaje: false })
      await delay(300)
      setMostrarConfirmacion({ fondo: false, mensaje: false })
      setOpciones(null)
    }
  }

  // Función para exponer el método 'abrir'
  useImperativeHandle(ref, () => ({
    abrir: (opt: FormOptions) => {
      setOpciones(opt)
      if (opt.mostrar !== undefined) {
        actualizarMostrar(opt.mostrar)
      }
    },
  }))

  React.useEffect(() => {
    if (mostrar !== undefined) {
      actualizarMostrar(mostrar)
    }
  }, [mostrar])

  return (
    <>
      {mostrarConfirmacion.fondo && opciones && (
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
                  <Icono color={'warning'}>warning</Icono>
                  <Typography variant={'h6'} color={'#fff'}>
                    {opciones.titulo}
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  bgcolor: theme.palette.background.paper,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {typeof opciones.mensaje === 'string' ? (
                    <Typography variant={'body1'} p={2}>
                      {opciones.mensaje}
                    </Typography>
                  ) : (
                    opciones.mensaje
                  )}
                </Box>

                <ProgresoLineal mostrar={loading} />

                <Box sx={{ display: 'flex', ml: 'auto', mt: 1 }}>
                  <Button
                    id={`cancelar`}
                    variant={'outlined'}
                    disabled={loading}
                    sx={{ mr: 1, my: 1 }}
                    size={'small'}
                    onClick={async () => {
                      await actualizarMostrar(false)
                      opciones.accionCancelar()
                    }}
                    startIcon={<Icono color="inherit">close</Icono>}
                  >
                    <Typography noWrap>CANCELAR</Typography>
                  </Button>

                  <Button
                    id={`confirmar`}
                    variant={'contained'}
                    disabled={loading}
                    sx={{ mr: 1, my: 1 }}
                    size={'small'}
                    onClick={() => {
                      opciones.accionCorrecta()
                    }}
                    startIcon={<Icono color="inherit">check</Icono>}
                  >
                    <Typography noWrap>SI, CONTINUAR</Typography>
                  </Button>
                </Box>
              </Box>
            </Box>
          </Collapse>
        </Box>
      )}
    </>
  )
}

export const ConfirmDialogV2 = forwardRef(ConfirmarDialogo)
