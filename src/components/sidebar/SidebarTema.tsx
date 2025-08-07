'use client'
import React, { useState } from 'react'
import {
  Box,
  Button,
  CardActionArea,
  Divider,
  Drawer,
  Grid,
  IconButton,
  Stack,
  Switch,
  Typography,
  alpha,
  styled,
  useTheme,
} from '@mui/material'

import { useSidebar } from '@/context/SideBarProvider'
import { Icono } from '@/components/Icono'
import { useThemeContext } from '@/themes/ThemeRegistry'
import { customColors } from '@/themes/custom-colors'
import { useAuth } from '@/context/AuthProvider'
import { useRouter } from 'next/navigation'
import { Constantes, IdRolEnum } from '@/config/Constantes'
import { useFullScreenLoading } from '@/context/FullScreenLoadingProvider'
import { delay, InterpreteMensajes, obtenerRutaPrincipal } from '@/utils'
import { FormInputRegional } from '@/components/form/custom/FormInputRegional'
import { Dot } from '../dot/Dot'
import { IconoTooltip } from '../botones/IconoTooltip'
import { TooltipCustom } from '../tooltip/TooltipCustom'
import { useAlerts, useSession } from '@/hooks'
import { imprimir } from '@/utils/imprimir'
import ProgresoLineal from '../progreso/ProgresoLineal'

const drawerWidth = 250

export const SidebarTema = () => {
  const { sideMenuOpenTema, closeSideMenuTema } = useSidebar()
  const { customColor, themeMode, toggleTheme, themeColor } = useThemeContext()
  const [isFullScreen, setIsFullScreen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const theme = useTheme()
  const isDarkMode = theme.palette.mode === 'dark'
  const paperColor = theme.palette.background.paper
  const defaultColor = theme.palette.background.default

  const router = useRouter()
  const {
    usuario,
    rolUsuario,
    rotarDocAutomatico,
    rotarDocAutomaticoSeleccionado,
    regionalSeleccionada,
    seleccionarRegional,
    regionalOptionList,
    controlEspacioTrabajo,
    esEntidadTipoRegional,
  } = useAuth()
  const [mostrarSelectorRegional, setMostrarSelectorRegional] =
    useState(!!regionalSeleccionada)
  const [editarRegional, setEditarRegional] = useState(false)

  const toggleFullScreen = () => {
    const element = document.documentElement
    if (!isFullScreen) {
      // Entrar en el modo de pantalla completa
      if (element.requestFullscreen) {
        element.requestFullscreen()
      } else if (element.requestFullscreen) {
        element.requestFullscreen()
      }
    } else {
      // Salir del modo de pantalla completa
      if (document.exitFullscreen) {
        document.exitFullscreen()
      } else if (document.exitFullscreen) {
        document.exitFullscreen()
      }
    }
    setIsFullScreen(!isFullScreen)
  }

  const BoxStyle = styled(CardActionArea)(({ theme }) => ({
    height: 48,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: theme.palette.text.disabled,
    border: isDarkMode
      ? `solid 1px ${paperColor}`
      : `solid 1px ${defaultColor}`,
    borderRadius: Number(theme.shape.borderRadius) * 1.25,
  }))

  const BoxStyleMode = styled(CardActionArea)(({ theme }) => ({
    height: 72,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: theme.palette.text.disabled,
    border: isDarkMode
      ? `solid 1px ${paperColor}`
      : `solid 1px ${defaultColor}`,
    borderRadius: Number(theme.shape.borderRadius) * 1.25,
  }))

  const handleCloseDrawer = () => {
    closeSideMenuTema()
  }

  const peticionActualizarPreferencias = async (
    tipo: 'aspecto' | 'contraste' | 'vistaBandeja' | 'rotacion',
    valor: string | boolean
  ) => {
    setLoading(true)
    try {
      const { mensaje } = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/cuenta/actualizar-preferencias`,
        tipo: 'patch',
        body: {
          tipo: tipo,
          valor: valor,
        },
      })
      imprimir('🌎​', mensaje)
    } catch (e) {
      Alerta({
        mensaje: InterpreteMensajes(e),
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Drawer
      anchor="right"
      variant={'temporary'}
      open={sideMenuOpenTema}
      onClose={handleCloseDrawer}
      ModalProps={{
        keepMounted: true, // Better open performance on mobile.
      }}
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        width: sideMenuOpenTema ? drawerWidth : `0`,
        border: 'none',
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: drawerWidth,
          borderWidth: 0.0,
          boxSizing: 'border-box',
        },
        transition: 'all 0.2s ease-out',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ py: 1, pr: 1 }}
        pl={{ xs: 1, sm: 2 }}
      >
        <Typography sx={{ fontWeight: 'medium' }}>Preferencias</Typography>
        <IconButton onClick={handleCloseDrawer} color={'primary'}>
          <Icono color={'primary'}>close</Icono>
        </IconButton>
      </Stack>
      <Divider sx={{ borderStyle: 'dashed' }} />
      <ProgresoLineal mostrar={loading} />

      {rolUsuario?.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD &&
        esEntidadTipoRegional && (
          <Stack spacing={3} sx={{ p: 2 }}>
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Administrar</Typography>
              <Grid container>
                <Grid
                  item
                  xs={6}
                  p={'5px'}
                  onClick={async () => {
                    if (!regionalSeleccionada) return

                    setMostrarSelectorRegional(false)
                    seleccionarRegional(null)
                    handleCloseDrawer()
                    mostrarFullScreen(`Administrando todas las regionales...`)
                    await delay(1000)
                    const bandeja = usuario?.roles.find(
                      (rol) => rol.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD
                    )?.bandejaPrincipal
                    router.replace(bandeja ? bandeja : obtenerRutaPrincipal())
                    ocultarFullScreen()
                  }}
                >
                  <BoxStyleMode
                    sx={{
                      ...(!mostrarSelectorRegional
                        ? {
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            color: 'primary.main',
                            borderColor: alpha(theme.palette.primary.main, 0.2),
                          }
                        : {}),
                      display: 'flex',
                      justifyContent: 'center',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <Icono
                      color={!mostrarSelectorRegional ? 'primary' : 'inherit'}
                      fontSize="medium"
                    >
                      business
                    </Icono>
                    <Typography align="center">Todas las regionales</Typography>
                  </BoxStyleMode>
                </Grid>
                <Grid
                  item
                  xs={6}
                  p={'5px'}
                  onClick={() => {
                    setMostrarSelectorRegional(true)
                    setEditarRegional(true)
                  }}
                >
                  <BoxStyleMode
                    sx={{
                      ...(mostrarSelectorRegional && regionalSeleccionada
                        ? {
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            color: 'primary.main',
                            borderColor: alpha(theme.palette.primary.main, 0.2),
                          }
                        : {}),
                      display: 'flex',
                      justifyContent: 'center',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <Icono
                      color={
                        mostrarSelectorRegional && regionalSeleccionada
                          ? 'primary'
                          : 'inherit'
                      }
                      fontSize="medium"
                    >
                      home
                    </Icono>
                    <Typography align="center">Una regional</Typography>
                  </BoxStyleMode>
                </Grid>
              </Grid>
              {mostrarSelectorRegional && editarRegional && (
                <Grid container p={'5px'}>
                  <FormInputRegional
                    id="regionalSeleccionada"
                    name="regionalSeleccionada"
                    options={regionalOptionList}
                    variant="outlined"
                    label="Seleccione una regional"
                    placeholder="Buscar..."
                    control={controlEspacioTrabajo}
                    rules={{ required: 'Este campo es requerido' }}
                    disableClearable
                    onChange={async (opt) => {
                      if (opt) {
                        seleccionarRegional(opt)
                        handleCloseDrawer()
                        mostrarFullScreen(
                          `Administrando la regional ${opt.label}...`
                        )
                        await delay(1000)
                        const bandeja = usuario?.roles.find(
                          (rol) => rol.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD
                        )?.bandejaPrincipal
                        router.replace(
                          bandeja ? bandeja : obtenerRutaPrincipal()
                        )
                        ocultarFullScreen()
                        setEditarRegional(false)
                      }
                    }}
                  />
                </Grid>
              )}
              {mostrarSelectorRegional &&
                !editarRegional &&
                regionalSeleccionada && (
                  <Typography align="center">
                    <Dot
                      color={regionalSeleccionada.metadata.color}
                      variant="regional"
                      label={regionalSeleccionada.label}
                    />
                    {regionalSeleccionada.label}
                    <IconoTooltip
                      id="editar-regional"
                      accion={() => setEditarRegional(true)}
                      icono="edit"
                      name="editar-regional"
                      titulo="Cambiar"
                    />
                  </Typography>
                )}
            </Stack>
          </Stack>
        )}
      {/* TODO: Analizar el uso necesario de esta seccion */}
      {/* {(rolUsuario?.idRol === IdRolEnum.FUNCIONARIO ||
        rolUsuario?.idRol === IdRolEnum.CIUDADANO ||
        rolUsuario?.idRol === IdRolEnum.VENTANILLA) && (
        <Stack
          spacing={3}
          sx={{
            p: 2,
            pointerEvents: loading ? 'none' : 'auto',
            opacity: loading ? 0.5 : 1,
          }}
        >
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Vista de bandejas</Typography>
            <Grid container>
              {['LISTA', 'CARD'].map((mode) => {
                const isSelected =
                  (mode === 'CARD' &&
                    modoVistaTablaSeleccionado ===
                      ParamModoVistaPresentacion.CARD) ||
                  (mode === 'LISTA' &&
                    modoVistaTablaSeleccionado ===
                      ParamModoVistaPresentacion.LIST)
                return (
                  <Grid
                    key={mode}
                    item
                    xs={6}
                    p={'5px'}
                    onClick={() => {
                      if (isSelected) return
                      mode === 'CARD'
                        ? seleccionarModoCard()
                        : seleccionarModoLista()
                      peticionActualizarPreferencias('vistaBandeja', mode)
                    }}
                  >
                    <Box
                      sx={{
                        background: isDarkMode ? defaultColor : paperColor,
                        borderRadius: '10px',
                      }}
                    >
                      <BoxStyleMode
                        sx={{
                          ...(isSelected && {
                            bgcolor: alpha(theme.palette.primary.main, 0.2),
                            color: 'primary.main',
                            borderColor: alpha(theme.palette.primary.main, 0.2),
                          }),
                          display: 'flex',
                          justifyContent: 'center',
                          flexDirection: 'column',
                          alignItems: 'center',
                        }}
                      >
                        <Icono
                          color={isSelected ? 'primary' : 'inherit'}
                          fontSize="medium"
                        >
                          {mode === 'CARD' ? 'view_module' : 'view_list'}
                        </Icono>
                        <Typography>
                          {mode === 'LISTA'
                            ? 'Lista'
                            : mode === 'CARD'
                              ? 'Card'
                              : ''}
                        </Typography>
                      </BoxStyleMode>
                    </Box>
                  </Grid>
                )
              })}
            </Grid>
          </Stack>
        </Stack>
      )} */}
      {rolUsuario?.idRol === IdRolEnum.FUNCIONARIO && (
        <Box
          p={'0px 15px 10px 15px'}
          sx={{
            pointerEvents: loading ? 'none' : 'auto',
            opacity: loading ? 0.5 : 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              p: 1,
              alignItems: 'center',
            }}
            onClick={() => {
              rotarDocAutomatico()
              peticionActualizarPreferencias(
                'rotacion',
                !rotarDocAutomaticoSeleccionado
              )
            }}
          >
            <TooltipCustom
              title={rotarDocAutomaticoSeleccionado ? 'Desactivar' : 'Activar'}
            >
              <Box>
                <Switch
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: 'primary',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: theme.palette.primary.main,
                    },
                    '& .MuiSwitch-switchBase:not(.Mui-checked)': {
                      color: isDarkMode ? {} : '  #c2c2c2  ',
                    },
                    '& .MuiSwitch-track': {
                      backgroundColor: '  #c2c2c2  ',
                    },
                  }}
                  checked={rotarDocAutomaticoSeleccionado}
                />
              </Box>
            </TooltipCustom>

            <Typography variant="subtitle2">
              Rotación automática card documentos
            </Typography>
          </Box>
        </Box>
      )}

      <Stack
        spacing={3}
        sx={{
          p: 2,
          pointerEvents: loading ? 'none' : 'auto',
          opacity: loading ? 0.5 : 1,
        }}
      >
        <Stack spacing={1.5}>
          <Typography variant="subtitle2">Aspecto</Typography>
          <Grid container>
            {['light', 'dark'].map((mode, index) => {
              const isSelected = themeMode === mode
              return (
                <Grid
                  key={mode}
                  item
                  xs={6}
                  p={'5px'}
                  onClick={() => {
                    if (mode !== themeMode) {
                      toggleTheme()
                      peticionActualizarPreferencias('aspecto', mode)
                    }
                  }}
                >
                  <BoxStyleMode
                    sx={{
                      ...(isSelected && {
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: 'primary.main',
                        borderColor: alpha(theme.palette.primary.main, 0.2),
                      }),
                    }}
                  >
                    <Icono
                      color={mode !== themeMode ? 'action' : 'primary'}
                      fontSize="medium"
                    >
                      {index === 0 ? 'light_mode' : 'dark_mode'}
                    </Icono>
                  </BoxStyleMode>
                </Grid>
              )
            })}
          </Grid>
        </Stack>

        <Stack spacing={1.5}>
          <Typography variant="subtitle2">Color de contraste</Typography>
          <Grid container>
            {customColors.map((color: any) => {
              const colorValue = themeMode === 'dark' ? color.dark : color.light
              const isSelected = themeColor === color.name
              return (
                <Grid key={colorValue} item xs={4} p={'2px'}>
                  <BoxStyle
                    sx={{
                      ...(isSelected && {
                        bgcolor: alpha(colorValue, 0.1),
                        borderColor: alpha(colorValue, 0.2),
                      }),
                    }}
                    onClick={() => {
                      customColor(color.name)
                      peticionActualizarPreferencias('contraste', color.name)
                    }}
                  >
                    <Box
                      sx={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        bgcolor: colorValue,
                        transition: (theme) =>
                          theme.transitions.create('all', {
                            easing: theme.transitions.easing.easeInOut,
                            duration: theme.transitions.duration.shorter,
                          }),
                        ...(isSelected && { transform: 'none' }),
                      }}
                    />
                  </BoxStyle>
                </Grid>
              )
            })}
          </Grid>
        </Stack>

        <Button
          fullWidth
          size="large"
          variant="outlined"
          color={'primary'}
          startIcon={
            <Icono> {isFullScreen ? 'fullscreen_exit' : 'fullscreen'} </Icono>
          }
          onClick={toggleFullScreen}
          sx={{
            fontSize: 14,
            ...(isFullScreen && {
              bgcolor: (theme) =>
                alpha(
                  theme.palette.primary.main,
                  theme.palette.action.selectedOpacity
                ),
            }),
          }}
        >
          {isFullScreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
        </Button>
      </Stack>
    </Drawer>
  )
}
