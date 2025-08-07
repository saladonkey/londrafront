'use client'

import { Box, Grid, useMediaQuery, useTheme } from '@mui/material'
import Lottie, { LottieRefCurrentProps } from 'lottie-react'
import lottieCelebrate from '../../../../../../../../public/lotties/lottie-celebrate.json'
import React, { useRef } from 'react'
import { useParams } from 'next/navigation'
import SolicitudCiudadaniaAprobacion from './ui/SolicitudCiudadaniaAprobacion'

export type DatosSolicitudType = {
  hojaRuta: string
}

export default function Page() {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const params = useParams()
  const idSolicitud = String(params.id)
  const lottieCelebrateRef = useRef<LottieRefCurrentProps>(null)
  const lottieCelebrateRef2 = useRef<LottieRefCurrentProps>(null)

  return (
    <>
      <Box height={xs || sm ? '3rem' : '5rem'} />
      <Box
        sx={{
          justifyContent: 'center',
          alignItems: 'center',
          display: 'flex',
        }}
      >
        <Lottie
          animationData={lottieCelebrate}
          loop={true}
          autoPlay={true}
          style={{
            height: 300,
            position: xs || sm ? 'absolute' : 'relative',
            zIndex: 1000,
          }}
          key={'Lottie1'}
          lottieRef={lottieCelebrateRef}
        ></Lottie>
        <Grid
          container
          justifyContent="center"
          alignItems="center"
          sx={{
            maxWidth: '1000px',
            margin: '0 15px 0 15px',
          }}
        >
          <SolicitudCiudadaniaAprobacion
            idSolicitud={idSolicitud}
            mostrarItems={true}
          />
        </Grid>
        {!xs && !sm && (
          <Lottie
            animationData={lottieCelebrate}
            loop={true}
            autoPlay={true}
            style={{ height: 300 }}
            key={'Lottie'}
            lottieRef={lottieCelebrateRef2}
          ></Lottie>
        )}
      </Box>
      <Box height={'50px'} />
    </>
  )
}
