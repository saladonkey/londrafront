'use client'
import {
  AppBar,
  Box,
  Button,
  DialogContent,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'

import React, { useState } from 'react'
import { CustomDialog } from '../modales/CustomDialog'

import { armarNombreCompleto, delay, obtenerRutaPrincipal } from '@/utils'

import { IconoTooltip } from '../botones/IconoTooltip'
import { AlertDialog } from '../modales/AlertDialog'
import { useSession } from '@/hooks'
import { alpha } from '@mui/material/styles'
import {
  MenuRolItem,
  MenuTitulos,
  ParamTipoParticipanteHR,
  RoleType,
  UsuarioType,
} from '@/app/inicio/types/loginTypes'
import { useAuth } from '@/context/AuthProvider'
import { useFullScreenLoading } from '@/context/FullScreenLoadingProvider'
import { Icono } from '@/components/Icono'
import { useSidebar } from '@/context/SideBarProvider'
import { IdRolEnum } from '@/config/Constantes'
import { TutorialAdministradorInicio } from '@/app/admin/ui/tutorialAdministrador'
import Image from 'next/image'
import { TooltipOverflow } from '../tooltip/TooltipOverflow'
import { Dot } from '../dot/Dot'
import { FotoPerfil } from '../foto-perfil/FotoPerfil'
import { SelectorCargos } from './ui/SelectorCargos'
import { useProgresoLinealPagina } from '../nProgressBar/ProgresoLinealPagina'
import { usePathname, useRouter } from 'next/navigation'
import {
  EstadoUsuarioCargoEnum,
  TipoAsignacionCargo,
} from '@/app/admin/(administracion)/usuarios/types/cargoType'
import { TutorialRolFuncionario } from '@/app/admin/ui/tutorialFuncionario'
import IconoRolSvg from '../icons/IconoRolSvg'

export const NavbarUser = () => {
  const [modalAyuda, setModalAyuda] = useState(false)

  const router = useRouter()

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const { cerrarSesion } = useSession()
  const {
    usuario,
    setRolUsuario,
    rolUsuario,
    participanteSeleccionado,
    regionalSeleccionada,
    entidad,
    seleccionarCargoTitular,
    seleccionarCargoInterino,
  } = useAuth()

  const { sideMenuOpen, closeSideMenu, openSideMenu } = useSidebar()
  const { sideMenuOpenTema, closeSideMenuTema, openSideMenuTema } = useSidebar()

  const [abrirTour, setAbrirTour] = useState<boolean>(false)

  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()

  const [mostrarAlertaCerrarSesion, setMostrarAlertaCerrarSesion] =
    useState(false)

  const { cambiarDeRuta, setLoadingPagina } = useProgresoLinealPagina()
  const pathname = usePathname()

  const cambiarRol = async (idRol: string) => {
    cerrarMenu()
    setLoadingPagina(true, 'Cambiando de rol...')
    await setRolUsuario({ idRol: `${idRol}` })
  }

  const abrirModalAyuda = async () => {
    cerrarMenu()
    setAbrirTour(true)
    await delay(500)
    setAbrirTour(false)
  }
  const cerrarModalAyuda = () => {
    setModalAyuda(false)
  }

  const desplegarMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const desplegarConfiguracion = () => {
    cerrarMenu()
    if (sideMenuOpenTema) {
      closeSideMenuTema()
    } else {
      openSideMenuTema()
    }
  }

  const cerrarMenu = () => {
    setAnchorEl(null)
  }

  const cerrarMenuSesion = async () => {
    cerrarMenu()
    await cerrarSesion()
  }

  const abrirPerfil = () => {
    cerrarMenu()
    cambiarDeRuta('/admin/perfil')
  }

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const accionMostrarAlertaCerrarSesion = () => {
    cerrarMenu()
    setMostrarAlertaCerrarSesion(true)
  }

  const armarTitulos = (
    rol: RoleType,
    paraBarraTitulos = false
  ): MenuTitulos => {
    const esFuncionario = rol.idRol === IdRolEnum.FUNCIONARIO
    const esAdminEntidad = rol.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD
    const esAdminContactos = rol.idRol === IdRolEnum.ADMINISTRADOR_CONTACTOS

    const idCargoTitular = usuario?.cargos?.titular
    const idCargoInterino = usuario?.cargos?.interino
    const estadoAsignacionTitular = usuario?.cargos?.estadoAsignacionTitular
    const estadoAsignacionInterino = usuario?.cargos?.estadoAsignacionInterino

    const tituloPrincipal = paraBarraTitulos
      ? usuario?.persona
        ? `${armarNombreCompleto(usuario.persona)}`
        : ''
      : rol.nombre

    const datosParticipante =
      rol.datosAcceso.participante?.datosParticipante || []
    if (esFuncionario) {
      const datosCargoTitular = datosParticipante?.find(
        (part) => part.idTipo === idCargoTitular
      )
      const datosCargoInterino = datosParticipante?.find(
        (part) => part.idTipo === idCargoInterino
      )
      const nombreCargoInterino = datosCargoInterino
        ? datosCargoInterino.nombreTipo + ' (AI)'
        : ''

      const titularSeleccionado =
        datosParticipante?.length >= 1
          ? idCargoTitular === participanteSeleccionado?.id
          : false

      const interinoSeleccionado =
        datosParticipante?.length >= 1
          ? idCargoInterino === participanteSeleccionado?.id
          : false

      return {
        tituloPrincipal,
        tituloSecundario: paraBarraTitulos ? rol.nombre : '',
        tituloTercero: paraBarraTitulos
          ? titularSeleccionado && datosCargoTitular?.nombreTipo
            ? {
                label: `${datosCargoTitular.nombreTipo}${estadoAsignacionTitular !== EstadoUsuarioCargoEnum.ACTIVO ? ` - ${estadoAsignacionTitular}` : ''}`,
                dot: null,
              }
            : interinoSeleccionado && nombreCargoInterino
              ? {
                  label: `${nombreCargoInterino}${estadoAsignacionInterino !== EstadoUsuarioCargoEnum.ACTIVO ? ` - ${estadoAsignacionInterino}` : ''}`,
                  dot: null,
                }
              : null
          : null,
      }
    } else if (esAdminContactos) {
      const tituloPrincipal = paraBarraTitulos
        ? usuario?.persona
          ? `${armarNombreCompleto(usuario.persona)}`
          : ''
        : rol.nombre
      return {
        tituloPrincipal,
        tituloSecundario: paraBarraTitulos ? rol.nombre : '',
        tituloTercero: paraBarraTitulos
          ? regionalSeleccionada
            ? {
                label: regionalSeleccionada.label,
                dot: { color: regionalSeleccionada.metadata.color },
              }
            : {
                label: entidad.sigla,
                dot: null,
              }
          : null,
      }
    } else {
      return {
        tituloPrincipal,
        tituloSecundario: paraBarraTitulos ? rol.nombre : '',
        tituloTercero: paraBarraTitulos
          ? esAdminEntidad
            ? regionalSeleccionada
              ? {
                  label: regionalSeleccionada.label,
                  dot: { color: regionalSeleccionada.metadata.color },
                }
              : {
                  label: entidad.sigla,
                  dot: null,
                }
            : datosParticipante?.length > 0
              ? {
                  label: datosParticipante[0].nombreTipo,
                  dot: null,
                }
              : null
          : null,
      }
    }
  }

  const titulosRolActual = rolUsuario ? armarTitulos(rolUsuario, true) : null

  const armarMenuRoles = (usuario: UsuarioType | null): MenuRolItem[] => {
    const acciones: MenuRolItem[] = []

    if (!usuario) return []

    acciones.push({
      id: 'label-roles',
      name: 'label-roles',
      tipo: 'LABEL',
      titulos: {
        tituloPrincipal: usuario.roles.length > 1 ? 'Roles' : 'Rol',
      },
    })

    usuario.roles.forEach((rol) => {
      const menuTitulos = armarTitulos(rol)

      acciones.push({
        id: `menu-rol-item-${rol.idRol}`,
        name: `menu-rol-item-${rol.idRol}`,
        tipo: 'MENU',
        iconoSvg: rol.rol,
        titulos: menuTitulos,
        seleccionado: rolUsuario?.idRol === rol.idRol,
        onClick: () => cambiarRol(rol.idRol),
      })
    })

    acciones.push({
      tipo: 'SEPARADOR',
      id: 'separador',
      name: 'separador',
      titulos: {},
    })

    if (!xs) {
      acciones.push({
        id: 'menu-perfil',
        name: 'menu-perfil',
        icono: 'account_circle',
        tipo: 'MENU',
        fontWeight: pathname === '/admin/perfil',
        titulos: {
          tituloPrincipal: 'Ver perfil',
        },
        onClick: abrirPerfil,
      })
    }

    acciones.push({
      id: 'menu-preferencias',
      name: 'menu-preferencias',
      icono: 'settings_night_sight',
      tipo: 'MENU',
      titulos: {
        tituloPrincipal: 'Preferencias',
      },
      onClick: desplegarConfiguracion,
    })

    if (
      rolUsuario?.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD ||
      rolUsuario?.idRol === IdRolEnum.ADMINISTRADOR_CONTACTOS ||
      rolUsuario?.idRol === IdRolEnum.FUNCIONARIO
    ) {
      acciones.push({
        id: 'menu-ayuda',
        name: 'menu-ayuda',
        icono: 'help_outline',
        tipo: 'MENU',
        titulos: {
          tituloPrincipal: 'Ayuda',
        },
        onClick: abrirModalAyuda,
      })
    }

    acciones.push({
      id: 'menu-logout',
      name: 'menu-logout',
      icono: 'logout',
      tipo: 'MENU',
      titulos: {
        tituloPrincipal: 'Cerrar sesión',
      },
      onClick: accionMostrarAlertaCerrarSesion,
    })

    return acciones
  }

  const menuItemUserInfo = () => {
    if (!(xs && titulosRolActual)) return <Box />

    return (
      <Box>
        <Box
          onClick={abrirPerfil}
          display={'flex'}
          sx={{
            cursor: 'pointer',
            p: 1,
            pl: 2,
            pr: 2,
            minWidth: '200px',
          }}
        >
          <Box pr={1}>
            <FotoPerfil imagenSrc={usuario?.urlFotoPerfil} />
          </Box>
          <Box display={'flex'} flexDirection={'column'} alignItems={'start'}>
            <Typography
              variant={'body1'}
              color={'inherit'}
              noWrap
              sx={{ maxWidth: xs || sm ? '300px' : undefined }}
            >
              {titulosRolActual.tituloPrincipal}
            </Typography>
            <Typography
              variant={'body1'}
              color={'inherit'}
              noWrap
              sx={{ maxWidth: xs || sm ? '320px' : undefined }}
            >
              {titulosRolActual.tituloSecundario}
            </Typography>
            {titulosRolActual?.tituloTercero &&
              !titulosRolActual.tituloTercero.dot && (
                <Typography
                  variant={'body1'}
                  color="text.secondary"
                  noWrap
                  sx={{ maxWidth: xs || sm ? '220px' : undefined }}
                >
                  {titulosRolActual?.tituloTercero.label}
                </Typography>
              )}
            {titulosRolActual.tituloTercero &&
              titulosRolActual.tituloTercero.dot && (
                <Dot
                  variant="regional"
                  color={titulosRolActual.tituloTercero.dot.color}
                  label={titulosRolActual.tituloTercero.label}
                  typographyProps={{
                    variant: 'body1',
                    color: 'inherit',
                  }}
                />
              )}
          </Box>
        </Box>
        <Divider sx={{ mb: 1 }} />
      </Box>
    )
  }

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaCerrarSesion}
        titulo={<TooltipOverflow textVariant="h6" text={'Alerta'} />}
        texto={`¿Está seguro de cerrar sesión?`}
      >
        <Button
          onClick={() => {
            setMostrarAlertaCerrarSesion(false)
          }}
        >
          Cancelar
        </Button>
        <Button
          sx={{ fontWeight: 'medium' }}
          onClick={async () => {
            setMostrarAlertaCerrarSesion(false)
            await cerrarMenuSesion()
          }}
        >
          Aceptar
        </Button>
      </AlertDialog>
      <CustomDialog
        isOpen={modalAyuda}
        handleClose={cerrarModalAyuda}
        title={'Información'}
      >
        <DialogContent>
          <Typography variant={'body2'} sx={{ pt: 2, pb: 2 }}>
            Plataforma de Correspondencia
          </Typography>
        </DialogContent>
      </CustomDialog>
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(12px)',
          borderBottom: `solid ${theme.palette.divider} 1px`,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Toolbar sx={{}}>
          <IconButton
            id={'menu-sidebar'}
            size="large"
            aria-label="Menu lateral"
            name={sideMenuOpen ? 'Cerrar menú lateral' : 'Abrir menú lateral'}
            edge="start"
            color={'primary'}
            onClick={() => {
              if (sideMenuOpen) {
                closeSideMenu()
              } else {
                openSideMenu()
              }
            }}
            sx={{ mr: 1 }}
          >
            {sideMenuOpen ? (
              <Icono color={'primary'}>menu_open</Icono>
            ) : (
              <Icono color={'primary'}>menu</Icono>
            )}
          </IconButton>
          <Box
            pr={1}
            display={'flex'}
            flexGrow={1}
            alignItems={'center'}
            gap={1}
          >
            <Box
              sx={{
                aspectRatio: '1/1',
                background:
                  theme.palette.mode === 'dark'
                    ? theme.palette.primary.dark
                    : theme.palette.primary.main,
                width: '38px',
                borderRadius: '10px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Image
                src={'/img/logo-londra.svg'}
                alt="Logo de Londra"
                width={29}
                height={29}
                style={{
                  maxWidth: '80%',
                  height: 'auto',
                  objectFit: 'contain',
                }}
              />
            </Box>
            <Box
              display={'flex'}
              flexDirection={'column'}
              justifyContent={'center'}
            >
              <Typography
                color={'primary'}
                variant={'subtitle2'}
                fontWeight={600}
              >
                LONDRA
              </Typography>

              <Typography
                variant="caption"
                fontWeight={500}
                sx={{ color: theme.palette.grey['700'] }}
              >
                {usuario?.entidad?.sigla}
              </Typography>
            </Box>
          </Box>
          {/*
          <Box
            sx={{ flexGrow: 1 }}
            overflow={'hidden'}
            maxHeight={theme.mixins.toolbar.minHeight}
          >
            <Image
              src={`${Constantes.sitePath}/logos/${themeMode === 'light' ? 'londra_light.png' : 'londra_dark.png'}`}
              alt={'Londra'}
              width="155"
              height="56"
              style={{ maxWidth: '100%', height: 'auto', objectFit: 'contain' }}
              priority
            />
          </Box>
           */}
          {xs && (
            <IconoTooltip
              id={'menu-sidebar-2'}
              name={'person'}
              titulo="Usuario"
              accion={desplegarMenu}
              icono={'person'}
            />
          )}
          {!xs && rolUsuario && (
            <MenuItem
              sx={{ py: 0, px: 0, pr: 0, m: 0 }}
              onClick={desplegarMenu}
            >
              <Box display={'flex'} alignItems={'center'}>
                <Box
                  sx={{ pl: 1, height: '64px' }}
                  display={'flex'}
                  flexDirection={'column'}
                  alignItems={'end'}
                  justifyContent={'center'}
                >
                  <Typography
                    variant={'body2'}
                    color="text.primary"
                    fontWeight={600}
                    noWrap
                    sx={{ maxWidth: xs || sm ? '320px' : undefined }}
                  >
                    {titulosRolActual?.tituloPrincipal}
                  </Typography>
                  <Typography
                    variant={'body1'}
                    color="text.secondary"
                    noWrap
                    sx={{ maxWidth: xs || sm ? '320px' : undefined }}
                  >
                    {titulosRolActual?.tituloSecundario}
                  </Typography>
                  {titulosRolActual?.tituloTercero &&
                    !titulosRolActual.tituloTercero.dot && (
                      <Typography
                        variant={'body1'}
                        color="text.secondary"
                        noWrap
                        sx={{ maxWidth: xs || sm ? '320px' : undefined }}
                      >
                        {titulosRolActual?.tituloTercero.label}
                      </Typography>
                    )}
                  {titulosRolActual?.tituloTercero &&
                    titulosRolActual.tituloTercero.dot && (
                      <Dot
                        variant="regional"
                        color={titulosRolActual.tituloTercero.dot.color}
                        label={titulosRolActual?.tituloTercero.label}
                        typographyProps={{
                          variant: 'body1',
                          color: 'text.secondary',
                        }}
                      />
                    )}
                </Box>
                <Box mx={2}>
                  <FotoPerfil imagenSrc={usuario?.urlFotoPerfil} />
                </Box>
              </Box>
            </MenuItem>
          )}
          <Menu
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={cerrarMenu}
            autoFocus={false}
          >
            {Boolean(
              rolUsuario?.idRol === IdRolEnum.FUNCIONARIO &&
                usuario?.cargos?.totalInterinos &&
                usuario.cargos.totalInterinos > 0
            ) && (
              <Box>
                <SelectorCargos
                  accionTipoCargoSeleccionado={async (mode) => {
                    const isSelected =
                      (mode === TipoAsignacionCargo.TITULAR &&
                        participanteSeleccionado?.tipo ===
                          ParamTipoParticipanteHR.CARGO &&
                        !participanteSeleccionado.interino) ||
                      (mode === TipoAsignacionCargo.INTERINO &&
                        participanteSeleccionado?.tipo ===
                          ParamTipoParticipanteHR.CARGO &&
                        participanteSeleccionado.interino)
                    if (isSelected) return

                    cerrarMenu()
                    mostrarFullScreen(`Activando el cargo ${mode}...`)
                    await delay(1000)
                    const bandeja = usuario?.roles.find(
                      (rol) => rol.idRol === IdRolEnum.FUNCIONARIO
                    )?.bandejaPrincipal
                    router.replace(bandeja ? bandeja : obtenerRutaPrincipal())
                    ocultarFullScreen()

                    if (mode === TipoAsignacionCargo.TITULAR) {
                      seleccionarCargoTitular()
                    } else {
                      seleccionarCargoInterino()
                    }
                  }}
                />
                <Divider sx={{ mb: 1 }} />
              </Box>
            )}

            {menuItemUserInfo()}

            {armarMenuRoles(usuario).map((menuItem, menuItemIndex) => {
              if (menuItem.tipo === 'SEPARADOR') {
                return <Divider key={menuItemIndex} />
              }

              if (menuItem.tipo === 'LABEL') {
                return (
                  <Box key={menuItemIndex} pl={2}>
                    <Typography color={'text.secondary'}>
                      {menuItem.titulos.tituloPrincipal}
                    </Typography>
                  </Box>
                )
              }

              return (
                <MenuItem
                  key={menuItemIndex}
                  onClick={menuItem.seleccionado ? undefined : menuItem.onClick}
                  sx={{
                    p: 1,
                    pl: menuItem.tipo === 'ROL' ? 0 : 2,
                    pr: 2,
                    minWidth: '200px',
                    gap: 2,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {menuItem.icono ? (
                      <Icono
                        color={menuItem.seleccionado ? 'primary' : 'inherit'}
                      >
                        {menuItem.icono}
                      </Icono>
                    ) : (
                      menuItem.iconoSvg && (
                        <IconoRolSvg
                          size={'25px'}
                          rol={menuItem.iconoSvg}
                          color={
                            menuItem.seleccionado
                              ? theme.palette.primary.main
                              : theme.palette.text.primary
                          }
                          bgColor={theme.palette.background.paper}
                        />
                      )
                    )}
                  </Box>
                  <Box
                    display={'flex'}
                    flexDirection={'column'}
                    alignItems={'start'}
                  >
                    <Typography
                      variant={'body1'}
                      color={menuItem.seleccionado ? 'primary' : 'inherit'}
                      fontWeight={
                        menuItem.seleccionado || menuItem.fontWeight
                          ? 'medium'
                          : 'inherit'
                      }
                    >
                      {menuItem.titulos.tituloPrincipal}
                    </Typography>
                    <Typography
                      variant={'body1'}
                      color={menuItem.seleccionado ? 'primary' : 'inherit'}
                    >
                      {menuItem.titulos.tituloSecundario}
                    </Typography>
                    {menuItem.titulos?.tituloTercero &&
                      !menuItem.titulos.tituloTercero.dot && (
                        <Typography variant={'body1'} color="text.secondary">
                          {menuItem.titulos?.tituloTercero.label}
                        </Typography>
                      )}
                    {menuItem.titulos.tituloTercero &&
                      menuItem.titulos.tituloTercero.dot && (
                        <Dot
                          variant="regional"
                          color={menuItem.titulos.tituloTercero.dot.color}
                          label={menuItem.titulos.tituloTercero.label}
                          typographyProps={{
                            variant: 'body1',
                            color: menuItem.seleccionado
                              ? 'primary'
                              : 'inherit',
                          }}
                        />
                      )}
                  </Box>
                </MenuItem>
              )
            })}
          </Menu>
        </Toolbar>
      </AppBar>
      {(rolUsuario?.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD ||
        rolUsuario?.idRol === IdRolEnum.ADMINISTRADOR_CONTACTOS) && (
        <TutorialAdministradorInicio abrirTour={abrirTour} />
      )}
      {rolUsuario?.idRol === IdRolEnum.FUNCIONARIO && (
        <TutorialRolFuncionario abrirTour={abrirTour} />
      )}
    </>
  )
}
