import { Box, Grid, Paper } from '@mui/material'
import { ReactElement } from 'react'
import { OrientacionPaginaEnum } from '../../constants'

export type TamanioHoja = {
  ancho: string
  alto: string
  borde: string
}

const HojaTamanioCarta: TamanioHoja = {
  ancho: '8.5in',
  alto: '11in',
  borde: '0.5in',
}

type Props = {
  children: ReactElement
  tamanio?: TamanioHoja
  loading?: boolean
  vistaPDF?: boolean
  orientation?: OrientacionPaginaEnum
}

export const Hoja = ({
  vistaPDF,
  tamanio,
  loading,
  children,
  orientation = OrientacionPaginaEnum.PORTRAIT,
}: Props) => {
  const tamanioHoja = tamanio || HojaTamanioCarta
  const ancho =
    orientation === OrientacionPaginaEnum.PORTRAIT
      ? tamanioHoja.ancho
      : tamanioHoja.alto
  const alto =
    orientation === OrientacionPaginaEnum.PORTRAIT
      ? tamanioHoja.alto
      : tamanioHoja.ancho
  return (
    <Box display={'flex'} justifyContent={'center'}>
      <Box
        sx={{
          width: '100%',
          maxWidth: ancho,
        }}
      >
        <Grid
          container
          sx={{
            maxWidth: vistaPDF ? ancho : 'unset',
            width: vistaPDF ? ancho : 'unset',
          }}
        >
          <Grid item xs={12}>
            <Paper
              elevation={3}
              sx={{
                padding: vistaPDF
                  ? tamanioHoja.borde
                  : { xs: 2, sm: tamanioHoja.borde },
                maxWidth: ancho,
                width: vistaPDF ? ancho : 'unset',
                minHeight: alto,
                overflow: 'hidden',
              }}
            >
              {loading ? <>Cargando...</> : children}
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  )
}
