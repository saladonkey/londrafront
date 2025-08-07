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
  Button,
} from '@mui/material'
import React from 'react'
import Image from 'next/image'
import { Constantes } from '@/config/Constantes'
import ThemeSwitcherButton from '@/components/botones/ThemeSwitcherButton'
import { Icono } from '@/components/Icono'
import { obtenerRutaPrincipal } from '@/utils'

export default function Forbidden() {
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
        height: '100vh',
      }}
    >
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: 'transparent',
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
          <Grid item>
            <Typography
              variant={xs ? 'h2' : 'h1'}
              color={theme.palette.text.secondary}
              textAlign={'center'}
            >
              403
            </Typography>
          </Grid>

          <Grid item>
            <Typography
              variant={xs ? 'h6' : 'h4'}
              color={theme.palette.text.secondary}
              textAlign={'center'}
            >
              Acceso denegado
            </Typography>
          </Grid>

          <Grid item>
            <Image
              src={`${Constantes.sitePath}/img/ventanilla-digital/hojas-ruta.png`}
              alt="imagen banner"
              width={xs ? 200 : 500}
              height={xs ? 206 : 306}
              priority
              style={{
                width: 'auto',
                objectFit: 'cover',
              }}
            />
          </Grid>

          <Grid item>
            <Box mt={4}>
              <Button
                variant="outlined"
                onClick={regresar}
                color="secondary"
                startIcon={<Icono color="inherit">home</Icono>}
              >
                Ir a la página de inicio
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Box>
  )
}
