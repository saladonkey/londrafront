'use client'
import ThemeRegistry from '@/themes/ThemeRegistry'
import Box from '@mui/material/Box'
import 'material-icons/iconfont/outlined.css'
import { FullScreenLoadingProvider } from '@/context/FullScreenLoadingProvider'
import DebugBanner from '@/components/utils/DebugBanner'
import AlertProvider from '@/context/AlertProvider'
import { siteName } from '@/utils'
import '../global.css'
import React from 'react'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <title>{`${siteName()}`}</title>
      <body>
        <ThemeRegistry>
          <FullScreenLoadingProvider>
            <AlertProvider>
              <DebugBanner />
              <Box sx={{ display: 'flex' }}>{children}</Box>
            </AlertProvider>
          </FullScreenLoadingProvider>
        </ThemeRegistry>
      </body>
    </html>
  )
}
