import React, { ReactElement } from 'react'
import { DataCardProps } from './Types'
import { Box, Grid, Typography, useTheme } from '@mui/material'

export const DataCard = ({
  updateParams,
  cardComponent,
  loading,
}: DataCardProps): ReactElement => {
  const { rows } = updateParams
  const theme = useTheme()

  const renderEmptyTable = () => {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: theme.spacing(6),
        }}
      >
        <Typography align="center">
          {loading ? 'Cargando...' : 'Sin registros'}
        </Typography>
      </Box>
    )
  }

  return (
    <Grid container padding={2} spacing={1}>
      {rows.map((row, index) => {
        const rowId = `${row.id || index}`
        return (
          <Grid item key={rowId}>
            <Box>{cardComponent(row)}</Box>
          </Grid>
        )
      })}
      {rows.length === 0 && renderEmptyTable()}
    </Grid>
  )
}
