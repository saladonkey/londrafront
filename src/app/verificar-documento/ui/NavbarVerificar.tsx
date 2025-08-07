'use client'
import { AppBar, Toolbar, useMediaQuery, useTheme } from '@mui/material'
import Box from '@mui/material/Box'
import React from 'react'
import ThemeSwitcherButton from '@/components/botones/ThemeSwitcherButton'
import { backgroundBlur } from '@/utils/backgroundBlur'
import Link from 'next/link'
import { IconoSvg } from '@/components/icons/IconoSvg'
import Image from 'next/image'
import { usePerfilEntidad } from '@/context/PerfilEntidadContext'

export const NavbarVerificar = () => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const entidad = usePerfilEntidad()

  const isDark = theme.palette.mode === 'dark'
  const altoNavBar = xs ? 50 : 70

  return (
    <>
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
            <Link href={'/'}>
              {entidad && entidad.urlLogo ? (
                <Box
                  sx={{
                    m: '2px',
                    position: 'relative',
                    width: `${altoNavBar * 2}px`,
                    height: `${altoNavBar - 10}px`,
                    overflow: 'hidden',
                  }}
                >
                  <Image
                    src={entidad?.urlLogo}
                    alt={`${entidad?.sigla} logo`}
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
            </Link>
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          <ThemeSwitcherButton />
        </Toolbar>
      </AppBar>
    </>
  )
}
