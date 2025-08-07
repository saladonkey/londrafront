import {
  AppBar,
  Box,
  Breakpoint,
  Dialog,
  IconButton,
  PaperProps,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import React, { BaseSyntheticEvent, FC, PropsWithChildren } from 'react'

import { TransitionSlide, TransitionZoom } from './Animations'
import { PortalProps } from '@mui/base/Portal'
import { Icono } from '@/components/Icono'
import { BORDER_RADIUS_TITULO, Constantes } from '@/config/Constantes'
import { TextoTruncado } from '../etiquetaContenido/TextoTruncado'
import { IconoSvg, TipoIconoSvgType } from '../icons/IconoSvg'

interface Props {
  isOpen: boolean
  handleClose: () => void
  reactSubtitle?: React.ReactNode
  title?: string
  subtitle?: string
  icon?: string
  fullScreen?: boolean
  maxWidth?: Breakpoint | undefined
  paperProps?: Partial<PaperProps>
  altoMaximo?: boolean
  disableBackdropClick?: boolean
  disableEscapeKeyDown?: boolean
  scroll?: 'body' | 'paper'
  noTitle?: boolean
  disablePortal?: PortalProps['disablePortal']
  disableScrollLock?: boolean
  iconoSvg?: TipoIconoSvgType
}

export const CustomDialog: FC<PropsWithChildren<Props>> = ({
  isOpen,
  handleClose,
  icon,
  reactSubtitle,
  title,
  subtitle,
  children,
  fullScreen = false,
  maxWidth,
  paperProps,
  altoMaximo = false,
  disableBackdropClick = false,
  disableEscapeKeyDown = false,
  scroll = 'paper',
  noTitle = false,
  disablePortal,
  disableScrollLock,
  iconoSvg,
}) => {
  const theme = useTheme()
  let dsm = useMediaQuery(theme.breakpoints.down('sm'))

  const cerrarDialog = (event: BaseSyntheticEvent, reason: string) => {
    if (disableBackdropClick && reason === 'backdropClick') {
      return false
    }
    if (disableEscapeKeyDown && reason === 'escapeKeyDown') {
      return false
    }
    handleClose()
  }
  return (
    <Dialog
      PaperProps={{
        ...paperProps,
        ...(!dsm && altoMaximo
          ? {
              style: {
                height: '90vh',
                maxHeight: '1200px',
                display: 'flex',
                alignItems: 'stretch',
                borderRadius: BORDER_RADIUS_TITULO,
              },
            }
          : {
              sx: {
                borderRadius: { xs: 0, sm: 0, md: BORDER_RADIUS_TITULO },
              },
            }),
      }}
      fullScreen={fullScreen || dsm}
      fullWidth={true}
      maxWidth={maxWidth}
      open={isOpen}
      TransitionComponent={dsm ? TransitionSlide : TransitionZoom}
      onClose={cerrarDialog}
      scroll={scroll}
      disablePortal={disablePortal}
      disableScrollLock={disableScrollLock}
    >
      {!noTitle && (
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
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              maxWidth: '100%',
              gap: 1,
              p: 1,
            }}
          >
            {icon ? (
              <Icono fontSize={'medium'} sx={{ m: 0.5 }} color="inherit">
                {icon}
              </Icono>
            ) : (
              iconoSvg && (
                <Box sx={{ ml: 1 }}>
                  <IconoSvg p={0} tipo={iconoSvg} color={'#fff'} size="25px" />
                </Box>
              )
            )}

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                ml: icon ? 0 : 1,
              }}
            >
              {title && (
                <TextoTruncado
                  text={title}
                  variant={'h6'}
                  contenidoLineas={1}
                />
              )}

              {reactSubtitle && <Box sx={{ flex: 1 }}>{reactSubtitle}</Box>}

              {!reactSubtitle && subtitle && (
                <TextoTruncado
                  text={subtitle}
                  variant={'body2'}
                  contenidoLineas={1}
                />
              )}
            </Box>
            <Box ml="auto">
              <IconButton
                edge="start"
                color="inherit"
                onClick={handleClose}
                aria-label="close"
              >
                <Icono color={'inherit'}>close</Icono>
              </IconButton>
            </Box>
          </Box>
        </AppBar>
      )}

      {children}
    </Dialog>
  )
}
