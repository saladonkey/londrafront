import {
  Badge,
  BadgeProps,
  Box,
  IconButton,
  IconButtonProps,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import React, { ReactNode, useState } from 'react'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { ToggleOrden } from '@/utils/orden'
import { TooltipCustom } from '../tooltip/TooltipCustom'

interface BotonOrdenarParams {
  desactivado?: boolean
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
  cambioCriterios: (nuevosCriterios: Array<CriterioOrdenType>) => void
  criterios: Array<CriterioOrdenType>
  icono?: ReactNode
  label: string
  id: string
  iconButtonProps?: IconButtonProps
  badgeProps?: BadgeProps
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

export const BotonOrdenar = ({
  desactivado = false,
  color = 'primary',
  criterios = [],
  icono = 'swap_vert',
  cambioCriterios,
  label,
  id,
  iconButtonProps,
  badgeProps,
  placement = 'top',
}: BotonOrdenarParams) => {
  const [botonOrdenarAnchorEl, setBotonOrdenarAnchorEl] =
    useState<null | HTMLElement>(null)

  const desplegarMenu = (event: React.MouseEvent<HTMLElement>) => {
    setBotonOrdenarAnchorEl(event.currentTarget)
  }

  const cerrarMenu = () => {
    setBotonOrdenarAnchorEl(null)
  }

  return (
    <TooltipCustom title={label} placement={placement}>
      <span>
        <IconButton
          id={id}
          aria-label={label}
          size="small"
          onClick={(event) => {
            desplegarMenu(event)
          }}
          color="primary"
          {...(iconButtonProps || {})}
        >
          <Badge
            color="secondary"
            variant="dot"
            badgeContent={
              criterios.filter((value) => value.ordenar && value.orden).length
            }
            {...(badgeProps || {})}
          >
            <Icono color={desactivado ? 'disabled' : color}>{icono}</Icono>
          </Badge>
        </IconButton>
        <Menu
          id="menu-acciones"
          anchorEl={botonOrdenarAnchorEl}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          open={Boolean(botonOrdenarAnchorEl)}
          onClose={cerrarMenu}
          autoFocus={false}
        >
          {criterios.map((accion, index) => {
            return accion.ordenar ? (
              <MenuItem
                sx={{ p: 2 }}
                id={`${index}-id-orden`}
                key={`${index}-id-orden`}
                onClick={() => {
                  cerrarMenu()
                  const nuevosCriterios = [...criterios] // crea una copia del array original

                  cambioCriterios(
                    nuevosCriterios.map((value, indice) => ({
                      ...value,
                      ...{
                        orden:
                          index == indice
                            ? ToggleOrden(value.orden)
                            : undefined,
                      },
                    }))
                  )
                }}
              >
                {accion.orden && (
                  <Icono color={'primary'} fontSize={'small'}>
                    {accion.orden == 'asc' ? 'north' : 'south'}
                  </Icono>
                )}
                {!accion.orden && <Box width={'20px'} />}
                <Box width={'15px'} />
                <Typography variant={'body2'}>{accion.nombre}</Typography>
              </MenuItem>
            ) : undefined
          })}
        </Menu>
      </span>
    </TooltipCustom>
  )
}
