import { Box, Chip, Grid, Typography, useTheme } from '@mui/material'
import { Icono } from '@/components/Icono'
import React from 'react'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import dayjs from 'dayjs'
import { IconoTooltip } from '@/components/botones/IconoTooltip'

export type CardEnvioExternoProps = {
  titulo: string
  estado: {
    label: string
    icono: string
    color?: 'info' | 'success' | 'error'
  }
  fecha?: string // Formato ISO: '2023-10-01T00:00:00.000Z'
  labelEntidad: string
  entidad: { sigla?: string; nombre: string }
  observacion?: {
    mensaje: string
    color: 'info' | 'success' | 'error'
  }
  acciones?: Array<{
    name: string
    label: string
    icon: string
    onClick?: () => void
  }>
}

export const CardEnvioExterno = (datos: CardEnvioExternoProps) => {
  const theme = useTheme()
  const { acciones } = datos

  const colorEstado = datos.estado.color

  return (
    <Box sx={{ border: `1px ${theme.palette.divider} solid` }} height={'100%'}>
      <Box
        p={1}
        sx={{ bgcolor: theme.palette.background.paper }}
        height={'100%'}
      >
        <Grid container width={'100%'} height={'100%'} spacing={1}>
          <Grid
            item
            sx={{
              pr: 2,
            }}
          >
            <Chip
              label={`${datos.estado.label}`}
              size="small"
              icon={
                <Icono color="inherit" fontSize="small">
                  {datos.estado.icono}
                </Icono>
              }
              sx={{ px: 2 }}
              color={colorEstado || 'default'}
            />
          </Grid>
          {datos.fecha && (
            <Grid item xs={6}>
              <Typography>
                {dayjs(datos.fecha).format('DD [de] MMMM [de] YYYY HH:mm:ss')}
              </Typography>
            </Grid>
          )}
          <Grid item xs={12}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                alignContent: 'center',
                maxWidth: '100%',
                gap: 1,
              }}
            >
              <Typography color={'GrayText'} variant="body2">
                {datos.labelEntidad}:
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  maxWidth: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {datos.entidad.sigla
                  ? `${datos.entidad.sigla} - ${datos.entidad.nombre}`
                  : datos.entidad.nombre}
              </Typography>
            </Box>
          </Grid>
          {datos.observacion && (
            <Grid item xs={12}>
              <Box m={1}>
                <AlertCustomV2
                  mensaje={datos.observacion.mensaje}
                  variant={datos.observacion.color}
                />
              </Box>
            </Grid>
          )}
          {acciones && acciones.length > 0 && (
            <Box width={'100%'} display={'flex'} justifyContent={'right'}>
              {acciones?.map((accion) => {
                return (
                  <IconoTooltip
                    sx={{ mt: '0px', mb: '0px' }}
                    key={accion.name}
                    titulo={accion.label}
                    icono={accion.icon}
                    color="inherit"
                    accion={accion.onClick}
                    name={accion.name}
                    id={accion.name}
                  />
                )
              })}
            </Box>
          )}
        </Grid>
      </Box>
    </Box>
  )
}
