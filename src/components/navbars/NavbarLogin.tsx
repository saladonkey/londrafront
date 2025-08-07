'use client'
import {
  AppBar,
  Button,
  DialogContent,
  Toolbar,
  Typography,
  useTheme,
} from '@mui/material'
import Box from '@mui/material/Box'
import { CustomDialog } from '../modales/CustomDialog'
import React, { useState } from 'react'
import ThemeSwitcherButton from '../botones/ThemeSwitcherButton'
import { IconoTooltip } from '../botones/IconoTooltip'
import { Constantes } from '@/config/Constantes'
import Image from 'next/image'
import { useThemeContext } from '@/themes/ThemeRegistry'
import { backgroundBlur } from '@/utils/backgroundBlur'

export const NavbarLogin = () => {
  const { themeMode } = useThemeContext()
  const theme = useTheme()
  const [modalAyuda, setModalAyuda] = useState(false)
  const abrirModalAyuda = () => {
    setModalAyuda(true)
  }
  const cerrarModalAyuda = () => {
    setModalAyuda(false)
  }

  return (
    <>
      <CustomDialog
        isOpen={modalAyuda}
        handleClose={cerrarModalAyuda}
        title={'Información'}
      >
        <DialogContent>
          <Typography variant={'body2'}>
            Plataforma de Correspondencia LONDRA
          </Typography>
        </DialogContent>
      </CustomDialog>
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          ...backgroundBlur({
            color: theme.palette.background.default,
          }),
        }}
      >
        <Toolbar>
          <Box overflow={'hidden'}>
            <Image
              src={`${Constantes.sitePath}/logos/${themeMode === 'light' ? 'londra_light.png' : 'londra_dark.png'}`}
              alt={'Londra'}
              width="175"
              height="65"
              priority
              style={{ maxWidth: '100%', height: 'auto', objectFit: 'contain' }}
            />
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          <IconoTooltip
            id={'ayudaLogin'}
            name={'Ayuda'}
            titulo={'Ayuda'}
            accion={() => {
              abrirModalAyuda()
            }}
            icono={'help_outline'}
          />
          <ThemeSwitcherButton />
          <Button
            id="ingresar-button"
            aria-haspopup="true"
            variant="contained"
            color={'secondary'}
            onClick={() => {
              window.location.href = `${Constantes.baseUrl}/ciudadania-auth`
            }}
          >
            Ingresar
          </Button>
        </Toolbar>
      </AppBar>
    </>
  )
}
