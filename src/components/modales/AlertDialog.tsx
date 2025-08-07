import {
  AppBar,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  Toolbar,
  Typography,
  useTheme,
} from '@mui/material'
import { FC, PropsWithChildren, ReactElement, ReactNode } from 'react'
import { TransitionZoom } from './Animations'
import { PortalProps } from '@mui/base/Portal'
import { BORDER_RADIUS_TITULO, Constantes } from '@/config/Constantes'
import { Icono } from '../Icono'

interface Props {
  isOpen: boolean
  titulo: string | ReactNode
  subtitulo?: string
  texto?: string | ReactElement
  disablePortal?: PortalProps['disablePortal']
  disableScrollLock?: boolean
  icono?: string
}

export const AlertDialog: FC<PropsWithChildren<Props>> = ({
  isOpen,
  titulo,
  subtitulo,
  texto,
  children,
  disablePortal,
  disableScrollLock,
  icono = 'warning',
}) => {
  const theme = useTheme()
  return (
    <Dialog
      open={isOpen}
      TransitionComponent={TransitionZoom}
      disablePortal={disablePortal}
      disableScrollLock={disableScrollLock}
      PaperProps={{
        style: {
          borderRadius: BORDER_RADIUS_TITULO,
        },
      }}
    >
      {titulo && (
        <AppBar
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
          }}
        >
          <Toolbar>
            <Box display="flex" alignItems="center" width="100%">
              <Icono color={'inherit'}>{icono}</Icono>
              <Box display="flex" flexDirection="column" width="100%">
                <Typography variant="h6" sx={{ ml: 2, mr: 2, flex: 1 }} noWrap>
                  {titulo}
                </Typography>
                {subtitulo && (
                  <Typography variant="body2" sx={{ ml: 2, flex: 1 }} noWrap>
                    {subtitulo}
                  </Typography>
                )}
              </Box>
            </Box>
          </Toolbar>
        </AppBar>
      )}
      {texto && typeof texto === 'string' && (
        <DialogContent>
          <DialogContentText>
            <Typography component={'span'}>{texto}</Typography>
          </DialogContentText>
        </DialogContent>
      )}
      {texto && typeof texto !== 'string' && (
        <DialogContent>{texto}</DialogContent>
      )}
      <DialogActions>{children}</DialogActions>
    </Dialog>
  )
}
