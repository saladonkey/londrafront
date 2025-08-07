import {
  alpha,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Theme,
  Typography,
} from '@mui/material'
import { AccionesEtiquetaType } from '@/types/etiquetasType'
import { Icono } from '@/components/Icono'
import { useState } from 'react'

type Props = {
  id: string
  cantidad?: number
  idPadre?: string | null
  acciones?: AccionesEtiquetaType[]
  theme: Theme
  accionAbrirModal: (value: string) => void
}

export const AccionEditarEtiqueta = ({
  id,
  cantidad,
  idPadre,
  acciones,
  theme,
  accionAbrirModal,
}: Props) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  return (
    <>
      {cantidad !== undefined && cantidad > 0 && (
        <Typography
          className="cantidad"
          variant={'caption'}
          sx={{
            background: alpha(theme.palette.divider, 0.07),
            ml: 'auto',
            px: 0.5,
            borderRadius: 5,
            display: 'block',
          }}
        >
          {cantidad}
        </Typography>
      )}

      {acciones && acciones.length > 0 && (
        <Box className="editar" sx={{ ml: 'auto', display: 'none' }}>
          <IconButton
            sx={{ ml: 'auto' }}
            key={`key-editar-${id}`}
            id={`id-editar-${id}`}
            onClick={handleClick}
            size="small"
          >
            <Icono color="inherit">more_vert</Icono>
          </IconButton>
        </Box>
      )}

      <Menu
        id={`id-menu-${idPadre},${id}`}
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
      >
        {acciones &&
          acciones?.map((item, index) => (
            <MenuItem
              id={`id-menu-${item}-${id}`}
              key={`id-menu-${item}-${id}`}
              onClick={() => {
                handleClose()
                accionAbrirModal(item)
              }}
              sx={{
                minWidth: '150px',
                px: 0.5,
                display: 'flex',
                alignItems: 'center',
                borderBottom:
                  index < (acciones?.length ?? 0) - 1
                    ? `1px solid ${theme.palette.divider}`
                    : {},
              }}
            >
              <Icono fontSize={'small'} sx={{ color: 'inherit', mr: 0.5 }}>
                {item === 'ADICIONAR'
                  ? 'add'
                  : item === 'ELIMINAR'
                    ? 'delete'
                    : 'drive_file_rename_outline'}
              </Icono>
              <Typography mr={0.5}>
                {item === 'ADICIONAR'
                  ? 'Agregar subetiqueta'
                  : item === 'ELIMINAR'
                    ? 'Eliminar'
                    : item === 'MODIFICAR'
                      ? 'Modificar'
                      : ''}
              </Typography>
            </MenuItem>
          ))}
      </Menu>
    </>
  )
}
