import { useSnackbar, VariantType } from 'notistack'
import { Box, IconButton, useMediaQuery, useTheme } from '@mui/material'
import { Icono } from '@/components/Icono'

export interface AlertType {
  mensaje: string
  variant?: VariantType
  duracion?: number
}

export const useAlerts = () => {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar()
  const theme = useTheme()
  const lg = useMediaQuery(theme.breakpoints.only('lg'))
  const xl = useMediaQuery(theme.breakpoints.only('xl'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const Alerta = ({ mensaje, variant = 'info' }: AlertType) => {
    enqueueSnackbar(mensaje, {
      variant,
      anchorOrigin: {
        vertical: 'top',
        horizontal: 'right',
      },
      action: (key) => (
        <Box
          sx={{
            position: 'absolute',
            right: '8px',
            top: '8px',
          }}
        >
          <IconButton
            color="inherit"
            onClick={() => {
              closeSnackbar(key)
            }}
          >
            <Icono color={'inherit'}>close</Icono>
          </IconButton>
        </Box>
      ),
      style: {
        maxWidth: '600px',
        paddingRight: '50px',
      },
    })
  }

  const AlertaCopiaTexto = ({ mensaje, duracion = 3000 }: AlertType) => {
    enqueueSnackbar(mensaje, {
      autoHideDuration: duracion,
      anchorOrigin: {
        vertical: 'top',
        horizontal: 'center',
      },
      action: (key) => (
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            height: '100%',
          }}
        >
          <IconButton
            color="inherit"
            onClick={() => {
              closeSnackbar(key)
            }}
          >
            <Icono color={'inherit'}>content_copy</Icono>
          </IconButton>
        </Box>
      ),
      style: {
        minWidth: '180px',
        width: '190px',
        borderRadius: '10px',
        background: theme.palette.background.default,
        color: theme.palette.text.primary,
        position: 'absolute',
        top: '20px',
        paddingRight: '50px',
        marginLeft: lg || xl ? '150px' : xs ? '0px' : '10px',
      },
    })
  }

  return { Alerta, AlertaCopiaTexto }
}
