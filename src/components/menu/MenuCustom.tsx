import { Menu, MenuItem, Typography, useTheme } from '@mui/material'
import { boxShadowCustom } from '../botones/BotonCardConEstilo'
import { useState } from 'react'
import { Icono } from '../Icono'
import { IconoTooltip } from '../botones/IconoTooltip'

export type optionsMenuType = { tipo: string; nombre: string; icono: string }

type Props = {
  items: optionsMenuType[]
  id: string | number
  loading?: boolean
  accionCorrecta: (tipo: string) => void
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
}
export const MenuCustom = ({
  id,
  loading,
  accionCorrecta,
  items,
  color = 'inherit',
}: Props) => {
  const theme = useTheme()

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  return (
    <>
      <IconoTooltip
        id={`mas-acciones-${id}`}
        name={'mas-acciones'}
        titulo={'Acciones'}
        color={color}
        desactivado={loading}
        fontSize={'small'}
        icono={'more_vert'}
        padingIconButon="3px"
        accion={(e) => {
          handleClick(e)
        }}
      />
      <Menu
        id={`editar-user-${id}`}
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{
          sx: {
            boxShadow: boxShadowCustom(theme),
            border: `1px solid ${theme.palette.divider}`,
            borderColor: theme.palette.divider,
            borderRadius: 1.5,
          },
        }}
      >
        {items.map(({ tipo, nombre, icono }, index) => (
          <MenuItem
            key={`id-menu-${tipo}-${id}-${index}`}
            onClick={() => {
              accionCorrecta(tipo)
              handleClose()
            }}
            sx={{
              p: 1,
              display: 'flex',
              alignItems: 'center',
              borderBottom:
                index !== items.length - 1
                  ? `1px solid ${theme.palette.divider}`
                  : 'none',
            }}
          >
            <Icono fontSize={'small'} sx={{ color: 'inherit', mr: 0.5 }}>
              {icono}
            </Icono>
            <Typography mr={0.5}>{nombre}</Typography>
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
