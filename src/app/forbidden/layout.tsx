import { ReactNode } from 'react'
import { Constantes } from '@/config/Constantes'
import ThemeRegistry from '@/themes/ThemeRegistry'
import { AuthProvider } from '@/context/AuthProvider'
import Box from '@mui/material/Box'
import 'material-icons/iconfont/outlined.css'
import { FullScreenLoadingProvider } from '@/context/FullScreenLoadingProvider'
import DebugBanner from '@/components/utils/DebugBanner'
import AlertProvider from '@/context/AlertProvider'
import '../global.css'

export const metadata = {
  title: Constantes.siteName,
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeRegistry>
      <FullScreenLoadingProvider>
        <AlertProvider>
          <DebugBanner />
          <AuthProvider>
            <Box sx={{ display: 'flex' }}>{children}</Box>
          </AuthProvider>
        </AlertProvider>
      </FullScreenLoadingProvider>
    </ThemeRegistry>
  )
}
