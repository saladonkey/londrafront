import { Box, Grid, Typography, useMediaQuery, useTheme } from '@mui/material'

type Props = {
  p?: number
  label: string
  texto?: string
  dimensionXs?: boolean
  textoSecundario?: string
  mostrar?: boolean | string | null
  capitalize?: boolean
}

export const EtiquetaResponsiveGrid = ({
  p = 1,
  label,
  texto,
  dimensionXs,
  textoSecundario,
  mostrar = false,
  capitalize = false,
}: Props) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs')) || dimensionXs

  return (
    mostrar && (
      <Grid
        item
        p={p}
        xs={12}
        sm={dimensionXs ? 12 : 6}
        md={dimensionXs ? 12 : 4}
        sx={{ display: xs ? 'flex' : {} }}
      >
        <Typography color={'primary'}>{label}</Typography>
        <Box sx={{ ml: xs ? 'auto' : {} }}>
          {texto && (
            <Typography
              sx={{ ml: xs ? 'auto' : {}, textAlign: xs ? 'right' : {} }}
            >
              {texto}
            </Typography>
          )}

          {textoSecundario && (
            <Typography
              sx={{
                ml: xs ? 'auto' : {},
                textAlign: xs ? 'right' : {},
                textTransform: capitalize ? 'capitalize' : '',
              }}
              color={'text.secondary'}
            >
              {textoSecundario}
            </Typography>
          )}
        </Box>
      </Grid>
    )
  )
}
