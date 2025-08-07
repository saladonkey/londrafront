import {
  Grid,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import React from 'react'

interface ItemListaParams {
  onClick: () => void
  titulo: string
  icono: string
  descripcion?: string
  disabled?: boolean
}

export const ItemLista = ({
  onClick,
  titulo,
  icono,
  disabled,
}: ItemListaParams) => {
  const theme = useTheme()

  return (
    <ListItem disablePadding>
      <ListItemButton
        sx={{
          mb: 2,
          borderRadius: 1,
          color: 'primary.main',
          backgroundColor: theme.palette.background.paper,
        }}
        onClick={onClick}
        disabled={disabled}
      >
        <ListItemIcon
          sx={{
            minWidth: '42px',
            borderRadius: 2,
            color: theme.palette.grey[700],
          }}
        >
          <Icono
            sx={{ fontSize: '40px' }}
            color={disabled ? 'disabled' : 'inherit'}
          >
            {icono}
          </Icono>
        </ListItemIcon>
        <ListItemText
          sx={{
            ml: 1,
          }}
        >
          <Grid container direction={'column'}>
            <Typography
              color={'text.primary'}
              sx={{ fontSize: 16, fontWeight: 'medium' }}
            >
              {titulo}
            </Typography>
          </Grid>
        </ListItemText>
      </ListItemButton>
    </ListItem>
  )
}
