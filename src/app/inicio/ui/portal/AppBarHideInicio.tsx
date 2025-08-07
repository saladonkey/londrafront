import React from 'react'
import AppBar from '@mui/material/AppBar'
import CssBaseline from '@mui/material/CssBaseline'
import useScrollTrigger from '@mui/material/useScrollTrigger'
import Slide from '@mui/material/Slide'
import { alpha, Box, Button, useMediaQuery, useTheme } from '@mui/material'
import { cambioEntidad } from '@/app/admin/(principal)/entidad/ui/entidadTypes'
import Image from 'next/image'
import ThemeSwitcherButton from '@/components/botones/ThemeSwitcherButton'
import { Icono } from '@/components/Icono'
import { Constantes } from '@/config/Constantes'
import { boxShadowCustom } from '@/components/botones/BotonCardConEstilo'
import { IconoSvg } from '@/components/icons/IconoSvg'
import TextoResponsive from '@/components/etiquetaContenido/TextoResponsive'

interface Props {
  perfilEntidad?: cambioEntidad
  altoNavBar: number
  strollTop: boolean
}
// TODO: Adicionar primer parametro: perfilEntidad
function HideOnScroll({ altoNavBar, strollTop, perfilEntidad }: Props) {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const trigger = useScrollTrigger({
    target: typeof window !== 'undefined' ? window : undefined,
  })

  return (
    <Slide appear={false} direction="down" in={!trigger}>
      <AppBar
        sx={{
          background: alpha(
            theme.palette.background.paper,
            strollTop ? 0 : 0.5
          ),
          backdropFilter: strollTop ? {} : 'blur(15px)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            borderBottom: strollTop ? {} : `solid ${theme.palette.divider} 1px`,
            boxShadow: strollTop ? {} : boxShadowCustom(theme),
            height: `${altoNavBar}px`,
          }}
        >
          <Box
            display={'flex'}
            sx={{
              ml: xs ? 1 : 2,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {perfilEntidad?.urlLogo && perfilEntidad.logo ? (
              <Box
                sx={{
                  m: '5px',
                  position: 'relative',
                  width: `${altoNavBar * 2}px`,
                  height: `${altoNavBar - 10}px`,
                  overflow: 'hidden',
                }}
              >
                <Image
                  src={perfilEntidad?.urlLogo}
                  alt={`${perfilEntidad?.sigla} logo`}
                  fill
                  style={{
                    objectFit: 'contain',
                    filter: isDark ? 'invert(1)' : 'none',
                  }}
                />
              </Box>
            ) : (
              <IconoSvg
                tipo={'logoLondraAgetic'}
                color={theme.palette.primary.main}
                size={`${altoNavBar - 25}px`}
              />
            )}
          </Box>
          <Box
            display={'flex'}
            sx={{
              alignItems: 'center',
              mr: xs ? 1 : 2,
            }}
          >
            <ThemeSwitcherButton color="secondary" />
            <Button
              variant="contained"
              sx={{
                borderRadius: 2,
                fontWeight: '500',
                color: '#fff',
                ml: 1,
              }}
              onClick={() => {
                window.location.href = `${Constantes.baseUrl}/ciudadania-auth`
              }}
            >
              {xs ? (
                <Icono sx={{ color: 'white' }}>login</Icono>
              ) : (
                <>
                  <IconoSvg
                    tipo={'caraLondra'}
                    color={'#fff'}
                    size={'20px'}
                    p={0}
                  />
                  <TextoResponsive
                    texto={'Iniciar sesión'}
                    tipo="titulo5"
                    sx={{ ml: 1 }}
                  />
                </>
              )}
            </Button>
          </Box>
        </Box>
      </AppBar>
    </Slide>
  )
}

export default function AppBarHideInicio(props: Props) {
  return (
    <>
      <CssBaseline />
      <HideOnScroll {...props} />
    </>
  )
}
