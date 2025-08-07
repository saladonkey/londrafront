'use client'
import {
  Typography,
  Grid,
  Link,
  useTheme,
  useMediaQuery,
  Box,
  AppBar,
  Toolbar,
} from '@mui/material'
import React from 'react'
import Image from 'next/image'
import { Constantes } from '@/config/Constantes'
import { backgroundBlur } from '@/utils/backgroundBlur'
import ThemeSwitcherButton from '@/components/botones/ThemeSwitcherButton'
import { Icono } from '@/components/Icono'
import { obtenerRutaPrincipal } from '@/utils'

export default function NotFound() {
  const regresar = () => {
    window.location.href = obtenerRutaPrincipal()
  }

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  return (
    <Box
      sx={{
        flexGrow: 1,
        p: 2,
        backgroundImage: `url(${theme.palette.mode === 'light' ? '/img/fondo-espiral.png' : '/img/fondo-espiral-dark.png'})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        height: '90vh',
        mt: 6,
      }}
    >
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
            <Link
              onClick={regresar}
              component="button"
              underline="none"
              sx={{
                color: theme.palette.primary.contrastText,
                cursor: 'pointer',
              }}
            >
              <Image
                src={`${Constantes.sitePath}/logos/${theme.palette.mode === 'light' ? 'londra_light.png' : 'londra_dark.png'}`}
                alt={'Londra'}
                width="175"
                height="65"
                priority
                style={{
                  maxWidth: '100%',
                  height: 'auto',
                  objectFit: 'contain',
                }}
              />
            </Link>
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          <ThemeSwitcherButton />
        </Toolbar>
      </AppBar>
      <Box
        height={'100%'}
        display={'flex'}
        flexDirection={'column'}
        justifyContent={'center'}
        alignContent={'center'}
      >
        <Grid
          container
          direction={'column'}
          justifyContent="space-evenly"
          alignItems={'center'}
          px={xs ? 2 : 4}
        >
          <Typography
            variant={xs ? 'h6' : 'h4'}
            color={theme.palette.text.secondary}
            fontWeight={500}
            textAlign={'center'}
          >
            Lo sentimos, no pudimos encontrar la página que solicitaste.
          </Typography>

          <Grid item>
            <Image
              src={`${Constantes.sitePath}/img/londra-404.png`}
              alt="imagen banner"
              width={xs ? 200 : 300}
              height={xs ? 206 : 306}
              loading="lazy"
              style={{
                objectFit: 'cover',
                filter: 'drop-shadow(15px 14px 4px rgba(0, 0, 0, 0.25))',
              }}
            />
          </Grid>

          <Link
            onClick={regresar}
            component="button"
            underline="none"
            color={theme.palette.text.secondary}
            sx={{
              '&:hover': {
                textDecoration: 'underline',
                fontWeight: 600,
                color: theme.palette.primary.main,
              },
            }}
          >
            <Box display={'flex'} flexDirection={'row'} gap={1}>
              <Icono fontSize={'small'}>home</Icono>
              <Typography
                textAlign={'center'}
                variant={xs ? 'body2' : 'body1'}
                fontWeight={500}
                align="center"
              >
                Regresar a la página de inicio
              </Typography>
            </Box>
          </Link>
        </Grid>
      </Box>
    </Box>
  )
}
