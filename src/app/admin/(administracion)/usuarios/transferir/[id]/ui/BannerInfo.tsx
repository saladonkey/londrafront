import { Box, Grid, Icon, Typography, useTheme } from '@mui/material'
import React, { ReactNode } from 'react'

type Props = {
  contenido: string | ReactNode
  tipo: 'warning' | 'info' | 'success' | 'error'
}
const BannerInfo = ({ contenido, tipo }: Props) => {
  const theme = useTheme()
  return (
    <Grid
      container
      sx={{
        backgroundColor:
          tipo === 'info'
            ? '#00b8d914'
            : tipo === 'error'
              ? '#ff563014'
              : tipo === 'warning'
                ? '#ffab0014'
                : '#22c55e14',
      }}
      p={2}
      mb={2}
      borderRadius={2}
      border={1}
      borderColor={
        tipo === 'info'
          ? '#00b8d929'
          : tipo === 'error'
            ? '#ff563029'
            : tipo === 'warning'
              ? '#ffab0029'
              : '#22c55e29'
      }
    >
      <Box display={'flex'}>
        <Grid item display={'flex'} alignItems={'center'} pr={2}>
          <Icon
            baseClassName="material-icons-outlined"
            sx={{
              color:
                tipo === 'info'
                  ? '#00b8d9'
                  : tipo === 'error'
                    ? '#ff5630'
                    : tipo === 'warning'
                      ? '#ffab00'
                      : '#22c55e',
            }}
          >
            {tipo === 'success' ? 'check_circle' : tipo}
          </Icon>
        </Grid>
        <Grid item display={'flex'} alignItems={'center'}>
          <Typography
            variant="body1"
            sx={{
              color:
                tipo === 'info'
                  ? theme.palette.mode === 'dark'
                    ? '#61f3f3'
                    : '#006c9c'
                  : tipo === 'error'
                    ? theme.palette.mode === 'dark'
                      ? '#ffac82'
                      : '#b71d18'
                    : tipo === 'warning'
                      ? theme.palette.mode === 'dark'
                        ? '#ffd666'
                        : '#b76e00'
                      : theme.palette.mode === 'dark'
                        ? '#77ed8b'
                        : '#118d57',
            }}
          >
            {contenido}
          </Typography>
        </Grid>
      </Box>
    </Grid>
  )
}

export default BannerInfo
