import { IconoSvg } from '@/components/icons/IconoSvg'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { useCompartir } from '@/context/CompartirProvider'
import { useSidebar } from '@/context/SideBarProvider'
import {
  Box,
  ListItemButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { usePathname } from 'next/navigation'

export const SidebarCompartir = () => {
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const { closeSideMenu } = useSidebar()

  const { tieneCompartidos } = useCompartir()

  const pathname = usePathname()
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const md = useMediaQuery(theme.breakpoints.only('md'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  if (!tieneCompartidos) {
    return <></>
  }
  const urlCompartido = '/admin/compartidos'
  const rutaActiva = pathname.includes(urlCompartido, 0)

  const cambiarDeRutaActual = () => {
    if (sm || xs || md) {
      closeSideMenu()
    }
    cambiarDeRuta(urlCompartido)
  }

  return (
    <Box
      id={`seccion-compartidos`}
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          m: 0,
          borderRadius: 1,
          alignItems: 'center',
          margin: '16px 6px 6px 6px',
          width: '100%',
        }}
      >
        <Box width={'20px'} />
        <Typography
          variant={'body1'}
          sx={{ fontWeight: 'medium' }}
          color={theme.palette.text.secondary}
        >
          Compartidos
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
      </Box>

      <ListItemButton
        id={'compartidos-conmigo'}
        key={'compartidos-conmigo'}
        component="li"
        selected={rutaActiva}
        onClick={cambiarDeRutaActual}
      >
        <Box
          sx={{
            display: 'flex',
            borderRadius: 1,
            flexDirection: 'row',
            alignItems: 'center',
            color: rutaActiva
              ? theme.palette.primary.main
              : theme.palette.grey[700],
          }}
        >
          <Box width={'10px'} />
          <IconoSvg
            color={rutaActiva ? 'primary' : 'secondary'}
            tipo={'usuarioCompartir'}
            size="20px"
            p={0}
          />

          <Box width={'20px'} />
          <Typography
            variant={'body1'}
            sx={{
              fontWeight: rutaActiva ? 'medium' : null,
            }}
          >
            Compartidos conmigo
          </Typography>
        </Box>
      </ListItemButton>
    </Box>
  )
}
