import { Box, Grid, Typography, useMediaQuery, useTheme } from '@mui/material'
import React from 'react'
import { useFormContext } from 'react-hook-form'
import { Constantes } from '@/config/Constantes'
import { AlertCustom } from '@/components/alerts/AlertCustom'
import ProfileBanner from '@/components/profile-banner/ProfileBanner'
import { ConfigurarEntidadType } from '../page'
import { armarNombreCompleto } from '@/utils'

export function ResumenConfiguracionInicial() {
  const { watch } = useFormContext<ConfigurarEntidadType>()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))

  const nombreEntidadWatch = watch('entidad.idEntidad.metadata.nombre')
  const siglaEntidadWatch = watch('entidad.idEntidad.metadata.sigla')
  const tipoInstanciaWatch = watch('entidad.tipo')
  const logoWatch = watch('entidad.logo')
  const personaWatch = watch('administrador.persona')

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
      }}
    >
      <Box height={'20px'} />
      <AlertCustom
        mensaje={
          <Typography>
            Por favor verifique que los datos sean correctos y presione el botón{' '}
            <strong>Guardar</strong> para finalizar el proceso.
          </Typography>
        }
      />

      <Box my={4}>
        <ProfileBanner
          tituloPrincipal={siglaEntidadWatch || ''}
          tituloSecundario={nombreEntidadWatch || ''}
          icono="apartment"
          imagenSrc={logoWatch ? JSON.parse(logoWatch)[0].url : undefined}
        />
      </Box>

      <Box>
        <Box>
          <Box justifyContent={'center'} alignItems={'center'}>
            <Box justifyContent={'center'} alignItems={'center'}>
              <Grid container direction={'column'}>
                <Box height={'20px'} />
                <Grid
                  container
                  justifyContent="space-between"
                  direction={'column'}
                >
                  <Typography
                    sx={{ fontWeight: 'medium' }}
                    variant={'subtitle2'}
                    color={'primary'}
                  >
                    Nombre
                  </Typography>
                  <Typography>{`${nombreEntidadWatch}`}</Typography>
                </Grid>
                <Box height={'20px'} />
                <Grid
                  container
                  justifyContent="space-between"
                  direction={'column'}
                >
                  <Typography
                    sx={{ fontWeight: 'medium' }}
                    variant={'subtitle2'}
                    color={'primary'}
                  >
                    Sigla
                  </Typography>
                  <Typography variant={'body1'}>
                    {`${siglaEntidadWatch}`}
                  </Typography>
                </Grid>
                <Box height={'20px'} />
                <Grid
                  container
                  justifyContent="space-between"
                  direction={'column'}
                >
                  <Typography
                    sx={{ fontWeight: 'medium' }}
                    variant={'subtitle2'}
                    color={'primary'}
                  >
                    Tipo de Organización
                  </Typography>
                  <Typography variant={'body1'}>
                    {`${tipoInstanciaWatch}`}
                  </Typography>
                </Grid>

                <Box height={'20px'} />
                <Grid
                  container
                  justifyContent="space-between"
                  direction={'column'}
                >
                  <Typography
                    sx={{ fontWeight: 'medium' }}
                    variant={'subtitle2'}
                    color={'primary'}
                  >
                    Usuario administrador de entidad
                  </Typography>
                  <Typography variant={'body1'}>
                    {personaWatch ? armarNombreCompleto(personaWatch) : ''}
                  </Typography>
                  <Typography variant={'caption'}>
                    {personaWatch ? personaWatch.nroDocumento : ''}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          </Box>
        </Box>
      </Box>

      {!sm && !xs && (
        <Grid
          container
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            marginRight: 'auto',
            marginBottom: '-44px',
          }}
        >
          <div
            style={{
              backgroundImage: `url(${Constantes.sitePath}/img/londra-inicio.png)`,
              backgroundRepeat: 'no-repeat',
              backgroundSize: 'contain',
              height: '244px',
              width: '244px',
              position: 'absolute',
              bottom: 0,
              right: 0,
            }}
          ></div>
        </Grid>
      )}
    </Box>
  )
}
