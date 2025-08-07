'use client'
import React, { useEffect, useState } from 'react'
import {
  Box,
  Button,
  Collapse,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Theme,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { usePathname } from 'next/navigation'

import Toolbar from '@mui/material/Toolbar'

import { imprimir } from '@/utils/imprimir'

import { versionNumber, delay } from '@/utils'
import { ModuloType } from '@/app/inicio/types/loginTypes'
import { useSidebar } from '@/context/SideBarProvider'
import { useAuth } from '@/context/AuthProvider'
import { Icono } from '@/components/Icono'
import { useFullScreenLoading } from '@/context/FullScreenLoadingProvider'
import { useProgresoLinealPagina } from '../nProgressBar/ProgresoLinealPagina'
import { ListadoEtiquetas } from '../etiquetas/ListadoEtiquetas'
import { IconoSvg } from '../icons/IconoSvg'
import { TutorialRolFuncionario } from '@/app/admin/ui/tutorialFuncionario'
import { TutorialAdministradorInicio } from '@/app/admin/ui/tutorialAdministrador'
import { IdRolEnum } from '@/config/Constantes'

export const drawerWidth = '205px'

const RenderIconoSidebar = ({
  icono,
  activo,
  theme,
}: {
  icono?: string
  activo?: boolean
  theme: Theme
}) => {
  return (
    <>
      {icono === 'share' ? (
        <IconoSvg
          color={activo ? theme.palette.primary.main : theme.palette.grey[700]}
          tipo={'usuarioCompartir'}
          size="20px"
          p={0}
        />
      ) : (
        <Icono color="inherit">{icono}</Icono>
      )}
    </>
  )
}

type SidebarModuloType = ModuloType & { showed?: boolean; open?: boolean }

export const Sidebar = () => {
  const { sideMenuOpen, closeSideMenu, openSideMenu } = useSidebar()

  const { usuario, rolUsuario, estaAutenticado, progresoLogin } = useAuth()

  const [modulos, setModulos] = useState<SidebarModuloType[]>([])

  const theme = useTheme()
  const { cambiarDeRuta } = useProgresoLinealPagina()

  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const md = useMediaQuery(theme.breakpoints.only('md'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { estadoFullScreen } = useFullScreenLoading()

  const pathname = usePathname()

  const [abrirTour, setAbrirTour] = useState<boolean>(false)

  const abrirModalAyuda = async () => {
    setModulos((prevModulos) =>
      prevModulos.map((modulo) => ({ ...modulo, open: true }))
    )
    setAbrirTour(true)
    await delay(100)
    setAbrirTour(false)
  }

  const interpretarModulos = () => {
    imprimir(`Cambio en módulos`)

    const rolSeleccionado = usuario?.roles.find(
      (itemRol) => itemRol.idRol == rolUsuario?.idRol
    )

    imprimir(`rolSeleccionado`, rolSeleccionado)

    setModulos(
      rolSeleccionado?.modulos.map((modulo) => ({ ...modulo, open: true })) ??
        []
    )
  }

  const rutaActiva = (routeName: string, currentRoute: string) =>
    currentRoute.includes(routeName, 0)

  const navigateTo = (url: string) => {
    if (sm || xs || md) {
      closeSideMenu()
    }
    cambiarDeRuta(url)
  }
  useEffect(() => {
    if (sm || xs || md) {
      closeSideMenu()
    } else {
      openSideMenu()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sm, xs, md])

  useEffect(() => {
    interpretarModulos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(usuario)])

  return (
    <Drawer
      variant={sm || xs || md ? 'temporary' : 'persistent'}
      open={
        sideMenuOpen &&
        estaAutenticado &&
        modulos.length > 0 &&
        !progresoLogin &&
        !estadoFullScreen
      }
      PaperProps={{
        sx: {
          '&::before': {
            content: "''",
            position: 'absolute',
            zIndex: -10,
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            opacity: 0.3,
            backgroundSize: 'cover',
            backgroundPosition: 'center center',
          },
        },
      }}
      onClose={closeSideMenu}
      ModalProps={{
        keepMounted: true, // Better open performance on mobile.
      }}
      sx={{
        width: sideMenuOpen ? drawerWidth : `0`,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: drawerWidth,
          borderRight: `solid ${theme.palette.divider} 1px`,
          boxSizing: 'border-box',
        },
        transition: 'all 0.2s ease-out',
      }}
    >
      <Toolbar />
      <Box overflow={'auto'} height={'calc(100vh - 65px)'}>
        {modulos
          .filter((modulo) => !modulo.propiedades.invisible)
          .map((modulo, index) => (
            <div key={`div-${index}`}>
              <Box
                sx={{
                  display: 'flex',
                  m: 0,
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
                onClick={() => {
                  const tempModulos = structuredClone(modulos)
                  tempModulos[index].open = !tempModulos[index].open
                  setModulos(tempModulos)
                }}
                onMouseOver={() => {
                  const tempModulos = structuredClone(modulos)
                  tempModulos[index].showed = true
                  setModulos(tempModulos)
                }}
                onMouseLeave={() => {
                  const tempModulos = structuredClone(modulos)
                  tempModulos[index].showed = false
                  setModulos(tempModulos)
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
                    {`${modulo.label}`}
                  </Typography>
                  <Box sx={{ flexGrow: 1 }} />
                  {(modulo.showed || !modulo.open) && (
                    <Icono
                      fontSize={'small'}
                      sx={{ p: 0, m: 0, mx: 1.5 }}
                      color={'primary'}
                    >
                      {modulo.open ? 'expand_more' : 'navigate_next'}
                    </Icono>
                  )}
                </Box>
              </Box>

              <Collapse in={modulo.open}>
                <List
                  key={`submodulos-${index}`}
                  component="ul"
                  style={{ cursor: 'pointer' }}
                  sx={{ pt: 0, pb: 0 }}
                >
                  {modulo.subModulo
                    .filter(
                      (subModuloItem) => !subModuloItem.propiedades.invisible
                    )
                    .map((subModuloItem, indexSubModulo) => (
                      <ListItemButton
                        id={`submodulo-${index}-${indexSubModulo}`}
                        key={`submodulo-${index}-${indexSubModulo}`}
                        component="li"
                        selected={rutaActiva(subModuloItem.url, pathname)}
                        onClick={() => navigateTo(subModuloItem.url)}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            m: 0,
                            borderRadius: 1,
                            alignItems: 'center',
                            color: rutaActiva(subModuloItem.url, pathname)
                              ? theme.palette.primary.main
                              : theme.palette.grey[700],
                            // textShadow: `0px 0px 2px ${theme.palette.background.default}`
                          }}
                        >
                          <Box width={'10px'} />

                          <RenderIconoSidebar
                            icono={subModuloItem.propiedades.icono}
                            activo={rutaActiva(subModuloItem.url, pathname)}
                            theme={theme}
                          />

                          <Box width={'16px'} />
                          <Typography
                            variant={'body1'}
                            sx={{
                              fontWeight: rutaActiva(
                                subModuloItem.url,
                                pathname
                              )
                                ? 'medium'
                                : null,
                            }}
                          >{`${subModuloItem.label}`}</Typography>
                        </Box>
                      </ListItemButton>
                    ))}
                </List>
              </Collapse>
              {!modulo.open && <Divider sx={{ mx: 1 }} />}
            </div>
          ))}
        <ListadoEtiquetas />
      </Box>
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        py={0}
        mt="auto"
      >
        <List style={{ margin: 0, padding: 0, width: '100%' }}>
          {!xs &&
            (rolUsuario?.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD ||
              rolUsuario?.idRol === IdRolEnum.ADMINISTRADOR_CONTACTOS ||
              rolUsuario?.idRol === IdRolEnum.FUNCIONARIO) && (
              <ListItemButton
                style={{ display: 'flex', justifyContent: 'center' }}
                dense
              >
                <Button
                  id="btn-help"
                  variant="contained"
                  color="secondary"
                  size="small"
                  startIcon={<Icono color="inherit">help_outlined</Icono>}
                  onClick={abrirModalAyuda}
                  sx={{ width: '100%', fontWeight: 'medium' }}
                >
                  Ayuda
                </Button>
              </ListItemButton>
            )}
          <ListItemButton style={{ margin: 0, padding: 2 }}>
            <ListItemText
              secondary={`v${versionNumber()}`}
              style={{ textAlign: 'center' }}
            />
          </ListItemButton>
        </List>
      </Box>
      {!xs &&
        (rolUsuario?.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD ||
          rolUsuario?.idRol === IdRolEnum.ADMINISTRADOR_CONTACTOS) && (
          <TutorialAdministradorInicio abrirTour={abrirTour} />
        )}
      {!xs && rolUsuario?.idRol === IdRolEnum.FUNCIONARIO && (
        <TutorialRolFuncionario abrirTour={abrirTour} />
      )}
    </Drawer>
  )
}
