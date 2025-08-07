import {
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  useTheme,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import React, { MouseEventHandler, ReactNode, useState } from 'react'
import { TooltipCustom } from '../tooltip/TooltipCustom'
import { IconoSvg, TipoIconoSvgType } from '../icons/IconoSvg'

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
  iconoSvg?: TipoIconoSvgType
  accion: MouseEventHandler<any> | undefined
  desactivado?: boolean
  mostrar?: boolean
  name: string
  id: string
}

interface BotonAccionesParams {
  desactivado?: boolean
  color?: string
  variante?: 'icono' | 'boton'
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
}

export const BotonAcciones = ({
  desactivado = false,
  color = 'primary',
  acciones = [],
  icono = 'more_horiz',
  variante = 'icono',
  texto = 'acciones',
  label,
  fontSize = 'medium',
  id,
  placement = 'top',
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

  return (
    <TooltipCustom title={label} placement={placement}>
      <span>
        {variante == 'boton' && (
          <Button
            id={id}
            aria-label={label}
            variant={'contained'}
            sx={{ ml: 1, mr: 1 }}
            size={fontSize}
            onClick={(event) => {
              desplegarMenu(event)
            }}
            color="primary"
          >
            {texto}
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
                {accion.icono ? (
                  <Icono color={accion.color} fontSize={fontSize}>
                    {accion.icono}
                  </Icono>
                ) : (
                  accion.iconoSvg && (
                    <IconoSvg
                      p={0}
                      tipo={accion.iconoSvg}
                      color={accion.color || 'inherit'}
                      size="20px"
                    />
                  )
                )}

                <Box width={'11px'} />
                <Typography variant={'body2'}> {accion.titulo}</Typography>
              </MenuItem>
            ))}
        </Menu>
      </span>
    </TooltipCustom>
  )
}
