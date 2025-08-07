'use client'
import { Footer } from '@/components/landing/Footer'
import ScrollToTop from '@/components/landing/ScrollTop'
import { Box } from '@mui/material'
import { ReactNode, Suspense } from 'react'
import { NavbarVerificar } from './ui/NavbarVerificar'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'
import { PerfilEntidadProvider } from '@/context/PerfilEntidadContext'

export default function VerificarLayout({ children }: { children: ReactNode }) {
  return (
    <PerfilEntidadProvider>
      <Box>
        <NavbarVerificar />
        <Box component="main" sx={{ flexGrow: 1, p: 0 }}>
          <Suspense fallback={<FullScreenLoading mensaje={'Cargando...'} />}>
            <div style={{ visibility: 'hidden' }} id="recaptchaElement"></div>
            {children}
          </Suspense>
          <ScrollToTop />
          <Footer />
        </Box>
      </Box>
    </PerfilEntidadProvider>
  )
}
