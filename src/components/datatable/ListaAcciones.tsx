import { AccionItem } from '@/types/hojaRutaTypes'
import {
  useTheme,
  alpha,
  Typography,
  Chip,
  ButtonOwnProps,
  Icon,
  Divider,
  CircularProgress,
} from '@mui/material'
import { Box } from '@mui/system'
import { IconoTooltip } from '../botones/IconoTooltip'
import { IconoBoton } from '../botones/IconoBoton'
import { BotonOrdenar } from '../botones/BotonOrdenar'
import { BotonAcciones } from '../botones/BotonAcciones'
import { BotonAccionesSeleccionable } from '../botones/BotonAccionesSeleccionable'
import { TooltipCustom } from '../tooltip/TooltipCustom'
import { darken } from '@mui/material/styles'
import { LoadingButton } from '@mui/lab'
import { Icono } from '../Icono'

type ListaAccionesProps = {
  name: string
  label?: string
  loading?: boolean
  acciones: AccionItem[]
  cantidadAccionesVisible?: number
  fontSize?: 'small' | 'medium' | 'large'
  variant?: 'text' | 'standard'
  flexDirectionColumn?: boolean
}

export const ListaAcciones = ({
  name,
  label = 'Más acciones',
  acciones,
  loading,
  variant = 'standard',
  fontSize,
  cantidadAccionesVisible = 2,
  flexDirectionColumn,
}: ListaAccionesProps) => {
  const theme = useTheme()

  const variantTransparente = variant && variant === 'text'

  const accionesPrincipales =
    acciones && acciones.length > cantidadAccionesVisible
      ? [...acciones].slice(0, cantidadAccionesVisible)
      : acciones
        ? [...acciones]
        : []
  const accionesSecundarias =
    acciones && acciones.length > cantidadAccionesVisible
      ? [...acciones].slice(cantidadAccionesVisible)
      : []

  const buttonProps = (accion: AccionItem): ButtonOwnProps => {
    const variantOutlined = accion.variant && accion.variant === 'outlined'

    const opcionSeleccionada =
      accion.tipoAccion === 'boton_seleccionable'
        ? accion.botonSeleccionableItems?.find((accion) => accion.seleccionado)
        : accion

    let textColor =
      theme.palette.mode === 'dark'
        ? variantOutlined
          ? theme.palette.text.primary
          : theme.palette.getContrastText(theme.palette.primary.main)
        : variantTransparente
          ? variantOutlined
            ? theme.palette.text.primary
            : undefined
          : variantOutlined
            ? theme.palette.getContrastText(theme.palette.primary.main)
            : theme.palette.text.primary

    let bgColor =
      theme.palette.mode === 'dark'
        ? variantOutlined
          ? undefined
          : theme.palette.primary.main
        : variantTransparente
          ? variantOutlined
            ? undefined
            : theme.palette.primary.main
          : variantOutlined
            ? undefined
            : theme.palette.grey[100]

    let borderColorHover =
      theme.palette.mode === 'dark'
        ? variantOutlined
          ? alpha(theme.palette.text.primary, 0.5)
          : undefined
        : variantOutlined
          ? variantTransparente
            ? theme.palette.text.primary
            : alpha(
                theme.palette.getContrastText(theme.palette.primary.main),
                0.8
              )
          : theme.palette.grey[500]

    let bgColorHover =
      theme.palette.mode === 'dark'
        ? variantOutlined
          ? theme.palette.action.hover
          : undefined
        : variantTransparente
          ? variantOutlined
            ? theme.palette.action.hover
            : undefined
          : variantOutlined
            ? theme.palette.action.hover
            : theme.palette.grey[300]

    if (accion.color === 'error') {
      bgColor = loading ? theme.palette.divider : theme.palette.error.main
      bgColorHover = alpha(theme.palette.error.main, 0.6)
      textColor = theme.palette.getContrastText(theme.palette.error.main)
      borderColorHover = theme.palette.error.main
    } else if (accion.color === 'success') {
      bgColor = loading ? theme.palette.divider : theme.palette.success.main
      bgColorHover = alpha(theme.palette.success.main, 0.6)
      textColor = theme.palette.getContrastText(theme.palette.success.main)
      borderColorHover = theme.palette.success.main
    } else if (accion.color === 'primary') {
      bgColor = loading ? theme.palette.divider : theme.palette.primary.main
      bgColorHover = alpha(theme.palette.primary.main, 0.6)
      textColor = '#fff'
      borderColorHover = theme.palette.primary.main
    } else if (accion.color === 'secondary') {
      bgColor = loading ? theme.palette.divider : theme.palette.grey['700']
      bgColorHover = darken(theme.palette.grey['700'], 0.2)
      textColor = theme.palette.grey['900']
      borderColorHover = theme.palette.grey['700']
    }

    const boxShadowHover = theme.palette.mode === 'dark' ? undefined : 'none'

    return {
      startIcon: opcionSeleccionada?.icono ? (
        <Icon
          color="inherit"
          fontSize="medium"
          className={'material-icons-outlined'}
        >
          {opcionSeleccionada.icono}
        </Icon>
      ) : undefined,
      sx: {
        height: '32px',
        ml: 1,
        backgroundColor: bgColor,
        color: textColor,
        borderColor: textColor ? alpha(textColor, 0.3) : undefined,
        '&:hover': {
          backgroundColor: bgColorHover,
          borderColor: borderColorHover,
          boxShadow: boxShadowHover,
        },
        borderRadius: '4px',
      },
    }
  }

  return (
    <>
      {acciones && acciones.length > 0 && (
        <Box>
          <Box
            display={'flex'}
            alignItems={'center'}
            flexDirection={flexDirectionColumn ? 'column' : 'row'}
            gap={flexDirectionColumn ? 1 : 0}
          >
            {accionesPrincipales.map((accion, accionIndex) => {
              const tipoAccion = accion.tipoAccion || 'tooltip'
              if (tipoAccion === 'tooltip') {
                return (
                  <Box key={accionIndex}>
                    <IconoTooltip
                      id={`accion-tooltip-id-${accionIndex}`}
                      name={`accion-tooltip-name-${accionIndex}`}
                      icono={accion.icono}
                      iconoSvg={accion.iconoSvg}
                      fontSize={fontSize}
                      color="inherit"
                      placement="top"
                      desactivado={accion.disabled || loading}
                      titulo={accion.label}
                      accion={accion.onClick}
                      colorIconoSvg={
                        accion.disabled || loading
                          ? theme.palette.text.disabled
                          : variantTransparente
                            ? theme.palette.text.primary
                            : theme.palette.grey[200]
                      }
                      fontSizeIconoSvg="18.56px"
                      sx={{
                        color:
                          accion.disabled || loading
                            ? theme.palette.text.disabled
                            : variantTransparente
                              ? theme.palette.text.primary
                              : theme.palette.grey[200],
                      }}
                    />
                  </Box>
                )
              }
              if (tipoAccion === 'boton') {
                return (
                  <Box key={accionIndex}>
                    <IconoBoton
                      id={`accion-boton-id-${accion.name}`}
                      key={`accion-boton-key-${accion.name}`}
                      texto={accion.label}
                      variante={tipoAccion}
                      icono={accion.icono || ''}
                      descripcion={accion.label}
                      disabled={accion.disabled || loading}
                      accion={() => {
                        if (accion.onClick) {
                          accion.onClick()
                        }
                      }}
                      iconoTooltipProps={{
                        sx: { color: theme.palette.grey[200] },
                      }}
                      variant={accion.variant || 'contained'}
                      buttonProps={buttonProps(accion)}
                    />
                  </Box>
                )
              }
              if (tipoAccion === 'boton_loading') {
                return (
                  <Box key={accionIndex}>
                    <LoadingButton
                      startIcon={
                        accion.loading ? (
                          <CircularProgress
                            size={16}
                            sx={{ color: 'inherit' }}
                          />
                        ) : accion.icono ? (
                          <Icono color="inherit" fontSize="medium">
                            {accion.icono}
                          </Icono>
                        ) : undefined
                      }
                      id={`accion-boton-id-${accion.name}`}
                      key={`accion-boton-key-${accion.name}`}
                      disabled={accion.disabled || loading}
                      onClick={() => {
                        if (accion.onClick) {
                          accion.onClick()
                        }
                      }}
                      variant={accion.variant || 'contained'}
                      sx={{
                        color: (theme) =>
                          theme.palette.mode == 'light'
                            ? theme.palette.grey[200]
                            : undefined,
                        borderColor: (theme) =>
                          theme.palette.mode == 'light'
                            ? theme.palette.grey[200]
                            : undefined,
                        '&:hover': {
                          color: (theme) =>
                            theme.palette.mode == 'light'
                              ? theme.palette.grey[100]
                              : undefined,
                          backgroundColor: (theme) =>
                            theme.palette.mode == 'light'
                              ? alpha(theme.palette.grey[200], 0.15)
                              : undefined,
                          borderColor: (theme) =>
                            theme.palette.mode == 'light'
                              ? theme.palette.grey[100]
                              : undefined,
                        },
                      }}
                    >
                      {accion.label}
                    </LoadingButton>
                  </Box>
                )
              }
              if (tipoAccion === 'boton_seleccionable') {
                return (
                  <Box key={accionIndex}>
                    <BotonAccionesSeleccionable
                      variante={'boton'}
                      id="modo"
                      variant={accion.variant}
                      desactivado={accion.disabled}
                      acciones={(accion.botonSeleccionableItems || []).map(
                        (accionItem) => {
                          return {
                            id: accionItem.name,
                            accion: accionItem.onClick,
                            icono: accionItem.icono,
                            color: accionItem.seleccionado
                              ? 'primary'
                              : 'secondary',
                            name: accionItem.name,
                            titulo: accionItem.label,
                            desactivado: loading || accionItem.disabled,
                            seleccionado: accionItem.seleccionado,
                            mostrar: true,
                          }
                        }
                      )}
                      label="Acciones"
                      buttonProps={buttonProps(accion)}
                    />
                  </Box>
                )
              }
              if (
                tipoAccion === 'ordenacion' &&
                accion.itemsOrdenacion &&
                accion.onSelectItemOrdenacion
              ) {
                return (
                  <Box key={accionIndex}>
                    <BotonOrdenar
                      id={`accion-ordenacion-id-${accionIndex}`}
                      key={`accion-ordenacion-key-${accionIndex}`}
                      label={accion.label}
                      criterios={accion.itemsOrdenacion}
                      cambioCriterios={accion.onSelectItemOrdenacion}
                      color="inherit"
                      icono={accion.icono}
                      desactivado={accion.disabled || loading}
                      iconButtonProps={{
                        sx: { color: 'white' },
                      }}
                      badgeProps={{
                        sx: {
                          '& .MuiBadge-badge': {
                            backgroundColor:
                              theme.palette.mode === 'dark'
                                ? theme.palette.primary.main
                                : theme.palette.getContrastText(
                                    theme.palette.primary.main
                                  ),
                          },
                        },
                      }}
                    />
                  </Box>
                )
              }
              if (tipoAccion === 'texto') {
                return (
                  <Box
                    key={accionIndex}
                    sx={{ color: theme.palette.grey[200] }}
                    pl={1}
                  >
                    <Typography color={'inherit'} noWrap>
                      {accion.label}
                    </Typography>
                  </Box>
                )
              }
              if (tipoAccion === 'divider_vertical') {
                return (
                  <Box
                    key={accionIndex}
                    pl={1}
                    display="flex"
                    alignItems="center"
                    height={'35px'}
                  >
                    <Divider
                      sx={{ borderRightWidth: 2 }}
                      orientation="vertical"
                      flexItem
                    />
                  </Box>
                )
              }

              if (tipoAccion === 'chip') {
                return (
                  <Box
                    key={accionIndex}
                    sx={{ color: theme.palette.grey[200] }}
                    pl={1}
                  >
                    <Chip
                      variant="filled"
                      size="small"
                      color={accion.chipColor}
                      label={accion.label}
                    />
                  </Box>
                )
              }
              if (tipoAccion === 'boton_con_tooltip') {
                return (
                  <Box key={accionIndex}>
                    <TooltipCustom title={accion.title_tooltip}>
                      <Box>
                        <IconoBoton
                          id={`accion-boton-id-${accion.name}`}
                          key={`accion-boton-key-${accion.name}`}
                          texto={accion.label}
                          variante={'boton'}
                          icono={accion.icono || ''}
                          descripcion={accion.label}
                          disabled={accion.disabled || loading}
                          accion={() => {
                            if (accion.onClick) {
                              accion.onClick()
                            }
                          }}
                          iconoTooltipProps={{
                            sx: { color: theme.palette.grey[200] },
                          }}
                          variant={accion.variant || 'contained'}
                          buttonProps={buttonProps(accion)}
                        />
                      </Box>
                    </TooltipCustom>
                  </Box>
                )
              }
            })}

            {accionesSecundarias.length > 0 && (
              <BotonAcciones
                id={`btn-mas-acciones-${name}`}
                key={`btn-mas-acciones-${name}`}
                icono={'more_vert'}
                texto={''}
                variante={'icono'}
                label={label}
                color={
                  theme.palette.mode === 'dark'
                    ? theme.palette.text.primary
                    : variantTransparente
                      ? theme.palette.text.primary
                      : theme.palette.getContrastText(
                          theme.palette.primary.main
                        )
                }
                desactivado={
                  loading ||
                  accionesSecundarias.every((accion) => accion.disabled)
                }
                fontSize={fontSize}
                acciones={accionesSecundarias
                  .filter((accion) => accion.tipoAccion !== 'divider')
                  .map((accion) => {
                    return {
                      id: accion.name,
                      accion: accion.onClick,
                      iconoSvg: accion.iconoSvg,
                      icono: accion.icono,
                      color:
                        accion.color === 'error'
                          ? 'error'
                          : accion.color === 'success'
                            ? 'success'
                            : accion.seleccionado
                              ? 'primary'
                              : 'secondary',
                      name: accion.name,
                      titulo: accion.label,
                      desactivado: loading || accion.disabled,
                      mostrar: true,
                    }
                  })}
              />
            )}
          </Box>
        </Box>
      )}
    </>
  )
}
