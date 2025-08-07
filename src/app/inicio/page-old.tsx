/*
'use client'
import Grid from '@mui/material/Grid'
import { Box, Button, useMediaQuery, useTheme } from '@mui/material'
import Typography from '@mui/material/Typography'
import { delay, InterpreteMensajes } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { Servicios } from '@/services'
import { useFullScreenLoading } from '@/context/FullScreenLoadingProvider'
import { useEffect, useRef } from 'react'
import { useAlerts } from '@/hooks'
import { imprimir } from '@/utils/imprimir'
import Image from 'next/image'
import BloqueContenido from '../../components/landing/BloqueContenido'
import ScrollToElement from '@/components/landing/ScrollToElement'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'

export default function InicioPage() {
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const xsSm = useMediaQuery(theme.breakpoints.down('sm'))
  const firstBlockRef = useRef(null)

  const { Alerta } = useAlerts()
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()

  const obtenerEstado = async () => {
    try {
      mostrarFullScreen()
      await delay(1000)
      const respuesta = await Servicios.get({
        url: `${Constantes.baseUrl}/estado`,
        body: {},
        headers: {
          accept: 'application/json',
        },
      })
      imprimir(`Se obtuvo el estado 🙌`, respuesta)
    } catch (e) {
      imprimir(`Error al obtener estado`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      ocultarFullScreen()
    }
  }

  useEffect(() => {
    obtenerEstado().then(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      {xsSm && <Box my={6} />}
      <Grid container justifyContent="space-evenly" alignItems={'center'}>
        <Grid item xs={12} md={5} xl={6}>
          <Box
            display={'flex'}
            flexDirection={'column'}
            justifyContent={'center'}
            alignItems={xs ? 'center' : 'start'}
            gap={2}
            minHeight={xsSm ? '30vh' : '80vh'}
            color={'primary'}
          >
            <Typography
              variant={'h1'}
              fontSize={xsSm ? '2rem' : '2.8rem'}
              color={'text.background'}
              align={xsSm ? 'center' : 'left'}
              sx={{ fontWeight: 500, mt: { xs: 1, md: 5 } }}
            >
              Plataforma de correspondencia
            </Typography>
            {xs && (
              <Box
                display={'flex'}
                justifyContent={'center'}
                alignItems={'center'}
                color={'primary'}
              >
                <Image
                  src={`${Constantes.sitePath}/img/londra.png`}
                  alt={'Ventanilla'}
                  width="250"
                  height="200"
                  style={{
                    maxWidth: '100%',
                    height: 'auto',
                    width: '100%',
                    objectFit: 'contain',
                  }}
                />
              </Box>
            )}
            <Typography
              align={xsSm ? 'center' : 'left'}
              color={'text.secondary'}
              sx={{
                fontSize: xs ? '1rem' : '1.3rem',
                fontWeight: 400,
              }}
            >
              Envía documentos y hojas de ruta de manera rápida y sencilla
            </Typography>
            <Box
              display={'flex'}
              justifyContent={'center'}
              alignItems={'center'}
              sx={{ py: 3 }}
            >
              <Button
                type="button"
                sx={{ borderRadius: 5, px: 3 }}
                variant="contained"
                color={'secondary'}
                onClick={() => {
                  window.location.href = `${Constantes.baseUrl}/ciudadania-auth`
                }}
              >
                Crear Solicitud
              </Button>
              <Button
                type="button"
                sx={{ borderRadius: 5, ml: 2 }}
                variant="outlined"
                color={'secondary'}
                onClick={() => {
                  cambiarDeRuta('/verificar-documento')
                }}
              >
                Verificar documento
              </Button>
              <Button
                type="button"
                sx={{ borderRadius: 5, ml: 2 }}
                variant="outlined"
                color={'secondary'}
                onClick={() => {
                  cambiarDeRuta('/seguimiento-hoja-ruta')
                }}
              >
                Seguimiento de tramites
              </Button>
            </Box>
          </Box>
        </Grid>
        {!xs && (
          <Grid item xs={12} md={5} xl={4}>
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              position={'absolute'}
              bottom={0}
              right={0}
              sx={{ filter: 'grayscale(0%)' }}
            >
              <Image
                src={`${Constantes.sitePath}/img/londra.png`}
                alt={'LONDRA'}
                width="450"
                height="450"
                style={{
                  maxWidth: '100%',
                  height: 'auto',
                  objectFit: 'contain',
                }}
              />
            </Box>
          </Grid>
        )}
        <Grid item xs={12}>
          <Box
            display={'flex'}
            flexDirection={'column'}
            alignItems={'center'}
            justifyContent={'center'}
            mt={2}
          >
            <ScrollToElement elementRef={firstBlockRef} />
          </Box>
        </Grid>
      </Grid>
      <Box my={10} />
      <Box p={5} ref={firstBlockRef}>
        <BloqueContenido
          id="contenido"
          key={'hojas-ruta'}
          titulo="Envío y recepción de hojas de ruta"
          descripcion="Envia y deriva hojas de ruta con un simple clic"
          urlImagen={`${Constantes.sitePath}/img/ventanilla-digital/hojas-ruta.png`}
          reverse
        />
        <BloqueContenido
          key={'plantillas'}
          titulo="Creación de plantillas y tipos de documentos"
          descripcion="Diseña y arma tus plantillas con diferentes componentes"
          urlImagen={`${Constantes.sitePath}/img/ventanilla-digital/plantillas.png`}
        />
        <BloqueContenido
          key={'third'}
          titulo="Documentos"
          descripcion="Crea documentos de acuerdo a tus necesidades"
          urlImagen={`${Constantes.sitePath}/img/ventanilla-digital/documentos.png`}
          reverse
        />
      </Box>
    </>
  )
}
*/
