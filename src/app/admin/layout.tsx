'use client'
import Box from '@mui/material/Box'
import Toolbar from '@mui/material/Toolbar'
import { ReactNode, useEffect } from 'react'
import { useAuth } from '@/context/AuthProvider'
import { SideBarProvider, useSidebar } from '@/context/SideBarProvider'
import { useMediaQuery, useTheme } from '@mui/material'
import { NavbarUser } from '@/components/navbars/NavbarUser'
import { Sidebar, drawerWidth } from '@/components/sidebar/Sidebar'
import { imprimir } from '@/utils/imprimir'
import { SidebarTema } from '@/components/sidebar/SidebarTema'
import '../global.css'

const Contenido = ({ children }: { children: ReactNode }) => {
  const { sideMenuOpen } = useSidebar()

  const { inicializarUsuario, estaAutenticado, progresoLogin } = useAuth()

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const md = useMediaQuery(theme.breakpoints.only('md'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const navBarHeight = xs ? '56px' : '65px'

  useEffect(
    () => {
      if (progresoLogin) return

      if (!estaAutenticado)
        inicializarUsuario()
          .then(() => {})
          .catch(imprimir)
          .finally(() => {
            imprimir('Verificación de login finalizada 👨‍💻')
          })
    }, // eslint-disable-next-line react-hooks/exhaustive-deps
    [progresoLogin]
  )

  return (
    <>
      {estaAutenticado && <Sidebar />}
      {<SidebarTema />}
      <Box>
        <Box sx={{ display: 'flex' }}>
          <NavbarUser />
        </Box>
        <Toolbar />
        <Box
          component="main"
          sx={{
            width:
              sm || xs || md
                ? undefined
                : sideMenuOpen
                  ? `calc(100% - ${drawerWidth})`
                  : '100%',
            height: `calc(100vh - ${navBarHeight})`,
            ml:
              sm || xs || md
                ? undefined
                : sideMenuOpen
                  ? `${drawerWidth}`
                  : '0px',
            transition: 'all 0.2s ease-out !important',
          }}
        >
          {estaAutenticado && children}
        </Box>
      </Box>
    </>
  )
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <SideBarProvider>
      <Contenido>{children}</Contenido>
    </SideBarProvider>
  )
}
