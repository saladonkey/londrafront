import { Ref, forwardRef, useImperativeHandle, useState } from 'react'
import { Box, Button, Typography, useTheme } from '@mui/material'
import { AlertDialog } from '@/components/modales/AlertDialog'
import { Icono } from '@/components/Icono'
import { CiteCustom } from '@/components/cite/CiteCustom'

export type ConfirmOptions = {
  onAccept?: () => Promise<any>
  cite: string
}

export type ConfirmRef = {
  open: (options: ConfirmOptions) => void
}

type ConfirmProps = {}

const ConfirmDialogComponent = (props: ConfirmProps, ref: Ref<ConfirmRef>) => {
  const [loading, setLoading] = useState<boolean>(false)
  const [open, setOpen] = useState<boolean>(false)
  const theme = useTheme()
  const [confirmOptions, setConfirmOptions] = useState<ConfirmOptions>({
    cite: '',
  })

  const handleAceptar = () => {
    if (loading) return
    if (confirmOptions.onAccept) {
      setLoading(true)
      confirmOptions.onAccept().finally(() => {
        setLoading(false)
        setOpen(false)
      })
      return
    }
    setOpen(false)
  }

  const refHandler: () => ConfirmRef = () => ({
    open: (options = { cite: '' }) => {
      setConfirmOptions(options)
      setOpen(true)
    },
  })
  useImperativeHandle(ref, refHandler, [])

  return (
    <>
      <AlertDialog isOpen={open} titulo={''} texto={''}>
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              p: 1.5,
              overflow: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Box />
            <Box
              sx={{
                width: '70px',
                height: '70px',
                display: 'flex',
                backgroundColor: theme.palette.success.main,
                alignItems: 'center',
                justifyContent: 'center',
                p: 1,
                borderRadius: '50%',
                color: theme.palette.getContrastText(
                  theme.palette.success.main
                ),
              }}
            >
              <Icono style={{ fontSize: '3rem', color: 'inherit' }}>
                check
              </Icono>
            </Box>
            <Typography variant={'h4'} align="center">
              Solicitud registrada
            </Typography>

            <Typography variant={'body1'}>Hoja de ruta:</Typography>

            <CiteCustom
              maxWidth={'90%'}
              tipo={'hojaRuta'}
              cite={confirmOptions.cite}
              tieneBorde={true}
              tipoCopia={'chip'}
              textVariant={'h5'}
            />

            <Typography variant={'body1'}>
              El número de hoja de ruta fue enviado a su correo electrónico.
            </Typography>

            <Box />
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexShrink: 0,
              borderTop: `1px solid ${theme.palette.divider}`,
              flexWrap: 'wrap',
              justifyContent: 'flex-end',
              pt: 1,
            }}
          >
            <Button
              disabled={loading}
              variant="contained"
              onClick={handleAceptar}
              startIcon={<Icono color="inherit">check</Icono>}
            >
              Aceptar
            </Button>
          </Box>
        </Box>
      </AlertDialog>
    </>
  )
}

export const RecepcionadoConfirmDialog = forwardRef(ConfirmDialogComponent)
