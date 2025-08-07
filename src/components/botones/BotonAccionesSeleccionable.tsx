import {
  Box,
  Button,
  ButtonOwnProps,
  ButtonPropsVariantOverrides,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  useTheme,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import React, { MouseEventHandler, ReactNode, useState } from 'react'
import { TooltipCustom } from '../tooltip/TooltipCustom'
import { OverridableStringUnion } from '@mui/types'

interface TipoAccion {
  color?:
    | 'inherit'
    | 'action'
    | 'disabled'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning'
  titulo: string
  icono: ReactNode
  accion: MouseEventHandler<any> | undefined
  desactivado?: boolean
  mostrar?: boolean
  name: string
  id: string
  seleccionado?: boolean
}

interface BotonAccionesParams {
  desactivado?: boolean
  color?: string
  variante?: 'icono' | 'boton'
  variant?: OverridableStringUnion<
    'outlined' | 'contained',
    ButtonPropsVariantOverrides
  >
  texto?: string
  fontSize?: 'large' | 'medium' | 'small'
  acciones: Array<TipoAccion>
  icono?: ReactNode
  label: string
  id: string
  placement?:
    | 'top-start'
    | 'top'
    | 'top-end'
    | 'right-start'
    | 'right'
    | 'right-end'
    | 'bottom-start'
    | 'bottom'
    | 'bottom-end'
    | 'left-start'
    | 'left'
    | 'left-end'
  buttonProps?: ButtonOwnProps
}

export const BotonAccionesSeleccionable = ({
  desactivado = false,
  color = 'primary',
  acciones = [],
  icono = 'more_horiz',
  variante = 'icono',
  variant,
  label,
  fontSize = 'medium',
  id,
  placement = 'top',
  buttonProps,
}: BotonAccionesParams) => {
  const theme = useTheme()

  const [botonAccionesAnchorEl, setBotonAccionesAnchorEl] =
    useState<null | HTMLElement>(null)

  const desplegarMenu = (event: React.MouseEvent<HTMLElement>) => {
    setBotonAccionesAnchorEl(event.currentTarget)
  }

  const cerrarMenu = () => {
    setBotonAccionesAnchorEl(null)
  }

  const opcionSeleccionada = acciones.find((accion) => accion.seleccionado)

  return (
    <TooltipCustom title={label} placement={placement}>
      <span>
        {variante == 'boton' && opcionSeleccionada?.titulo && (
          <Button
            id={id}
            aria-label={label}
            variant={variant}
            size={fontSize}
            onClick={(event) => {
              desplegarMenu(event)
            }}
            disabled={desactivado}
            endIcon={<Icono color="inherit">expand_more</Icono>}
            {...(buttonProps || {})}
          >
            <Typography color={'inherit'} noWrap>
              {opcionSeleccionada.titulo}
            </Typography>
          </Button>
        )}
        {variante == 'icono' && (
          <IconButton
            id={id}
            aria-label={label}
            size={fontSize}
            disabled={desactivado}
            onClick={(event) => {
              desplegarMenu(event)
            }}
            color="inherit"
          >
            <Icono
              sx={{ color: desactivado ? theme.palette.text.disabled : color }}
            >
              {icono}
            </Icono>
          </IconButton>
        )}
        <Menu
          id="menu-acciones"
          anchorEl={botonAccionesAnchorEl}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          open={Boolean(botonAccionesAnchorEl)}
          onClose={cerrarMenu}
          autoFocus={false}
        >
          {acciones
            .filter((value) => value.mostrar)
            .map((accion, index) => (
              <MenuItem
                sx={{ px: 2, py: 1.5, m: 0 }}
                id={accion.id}
                key={`${index}-accion`}
                onClick={(event) => {
                  cerrarMenu()
                  if (accion.accion) return accion.accion(event)
                }}
                disabled={accion.desactivado}
              >
                <Icono color={accion.color} fontSize={fontSize}>
                  {accion.icono}
                </Icono>
                <Box width={'11px'} />
                <Typography
                  color={'inherit'}
                  sx={{
                    color: accion.seleccionado
                      ? theme.palette.primary.main
                      : undefined,
                  }}
                >
                  {accion.titulo}
                </Typography>
              </MenuItem>
            ))}
        </Menu>
      </span>
    </TooltipCustom>
  )
}
