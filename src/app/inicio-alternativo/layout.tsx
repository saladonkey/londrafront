'use client'
import React, { ReactNode, Suspense } from 'react'
import Box from '@mui/material/Box'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'
import { ALTO_PIE_PAGINA, Footer } from '@/components/landing/Footer'
import ScrollToTop from '@/components/landing/ScrollTop'
import { useMediaQuery, useTheme } from '@mui/material'
import HideNavBarLoginAlternativo from '@/components/navbars/HideNavBarLoginAlternativo'

const ALTO_APPBAR_DESKTOP = '64px'
const ALTO_APPBAR_MOBILE = '56px'

export default function InicioLayout({ children }: { children: ReactNode }) {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const ALTO_APPBAR = xs ? ALTO_APPBAR_MOBILE : ALTO_APPBAR_DESKTOP
  return (
    <>
      <HideNavBarLoginAlternativo />
      <Box minHeight={`calc(100vh - ${ALTO_PIE_PAGINA} - ${ALTO_APPBAR})`}>
        <Suspense fallback={<FullScreenLoading mensaje={'Cargando...'} />}>
          {children}
        </Suspense>
        <ScrollToTop />
      </Box>
      <Footer />
    </>
  )
}
