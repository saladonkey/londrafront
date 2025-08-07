import { Box, Grid, Typography, useMediaQuery, useTheme } from '@mui/material'
import Image from 'next/image'

type BannerProps = {
  id?: string
  titulo: string
  descripcion: string
  urlImagen: string
  reverse?: boolean
}

const BloqueContenido = ({
  titulo,
  descripcion,
  urlImagen,
  id,
  reverse = false,
}: BannerProps) => {
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  return (
    <Grid
      id={id}
      container
      justifyContent="space-evenly"
      alignItems={'center'}
      component={'article'}
      pt={6}
      pb={12}
      spacing={3}
      direction={reverse ? 'row-reverse' : 'row'}
    >
      <Grid item xs={12} md={5} xl={6}>
        <Box
          display={'flex'}
          flexDirection={'column'}
          justifyContent={'flex-start'}
          alignItems={'start'}
          gap={2}
        >
          <Typography
            variant="h2"
            fontWeight={'medium'}
            fontSize={sm || xs ? '1.8rem' : '2.3rem'}
          >
            {titulo}
          </Typography>
          <Typography
            sx={{
              fontWeight: 400,
            }}
            color={'text.secondary'}
            fontSize={sm || xs ? '1rem' : '1.3rem'}
          >
            {descripcion}
          </Typography>
        </Box>
      </Grid>
      <Grid item xs={12} md={5} xl={4}>
        <Image
          src={urlImagen}
          alt={`ilustracion-${titulo}`}
          width="450"
          height="250"
          style={{
            maxWidth: '100%',
            width: '100%',
            height: 'auto',
            objectFit: 'contain',
          }}
        />
      </Grid>
    </Grid>
  )
}

export default BloqueContenido
