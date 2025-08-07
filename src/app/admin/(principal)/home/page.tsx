'use client'
import Typography from '@mui/material/Typography'
import { armarNombreCompleto, delay, siteName, titleCase } from '@/utils'
import {
  Grid,
  useTheme,
  Box,
  Skeleton,
  Stack,
  useMediaQuery,
  Alert,
} from '@mui/material'
import { useAuth } from '@/context/AuthProvider'
import { MainContainer } from '@/components/containers'
import HomeCard, { HomeCardProps } from './ui/HomeCard'
import GraficoChart, { PropsGraficoCharts } from './ui/GraficoChart'
import { HoraUltimoInicioSesion } from './ui/HoraUltimoInicioSesion'
import { useEffect, useState } from 'react'
import { Constantes, IdRolEnum } from '@/config/Constantes'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { useSession } from '@/hooks'

export default function HomePage() {
  const { usuario, rolUsuario } = useAuth()
  const { sesionPeticionDatos } = useSession()
  const theme = useTheme()
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.down('sm'))
  const md = useMediaQuery(theme.breakpoints.down('md'))
  const lg = useMediaQuery(theme.breakpoints.down('lg'))
  const xl = useMediaQuery(theme.breakpoints.down('xl'))

  const nombreCompleto = titleCase(armarNombreCompleto(usuario?.persona || {}))
  const genero = usuario?.persona.genero || ''
  const mensajeBienvenida =
    genero === 'F' ? `Bienvenida` : genero === 'M' ? `Bienvenido` : `Bienvenid@`

  const { cargoSeleccionado } = useAuth()

  const [loadingCards, setLoadingCards] = useState<boolean>(false)
  const [datosCards, setDatosCards] = useState<HomeCardProps[]>([])

  const [loadingCharts, setLoadingCharts] = useState<boolean>(false)
  const [datosChards, setDatosCharts] = useState<PropsGraficoCharts[]>([])

  const [nombreCargoInterno, setNombreCargoInterno] = useState<string | null>(
    null
  )

  const obtenerDatosCards = async () => {
    setLoadingCards(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<HomeCardProps[]>({
      url: `${Constantes.baseUrl}/dashboard/cards`,
      params: {
        realizarAccionComo: cargoSeleccionado,
      },
    })
    await delay(500)
    setLoadingCards(false)

    if (esCorrecto && datos && datos?.length > 0) {
      setDatosCards(datos)
    }
  }

  const obtenerDatosCharts = async () => {
    setLoadingCharts(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<
      PropsGraficoCharts[]
    >({
      url: `${Constantes.baseUrl}/dashboard/charts`,
      params: {
        realizarAccionComo: cargoSeleccionado,
      },
    })
    await delay(500)
    setLoadingCharts(false)

    if (esCorrecto && datos && datos?.length > 0) {
      setDatosCharts(datos)
    }
  }

  const obtenerNombreCargoInterino = () => {
    const idCargoInterino = usuario?.cargos?.interino

    if (idCargoInterino) {
      const datosAsignacionCargoInterino =
        rolUsuario?.datosAcceso.participante?.datosParticipante.find(
          (part) => part.idTipo === idCargoInterino
        )

      if (!datosAsignacionCargoInterino) return

      const nombreCargoInterino = datosAsignacionCargoInterino?.nombreTipo
      if (nombreCargoInterino) setNombreCargoInterno(nombreCargoInterino)
    }
  }

  useEffect(() => {
    if (!rolUsuario) return
    if (
      rolUsuario.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD ||
      rolUsuario.idRol === IdRolEnum.FUNCIONARIO ||
      rolUsuario.idRol === IdRolEnum.GESTOR_CORRESPONDENCIA ||
      rolUsuario.idRol === IdRolEnum.GESTOR_SALIDA ||
      rolUsuario.idRol === IdRolEnum.VENTANILLA
    ) {
      obtenerDatosCards().finally()
      obtenerDatosCharts().finally()
      obtenerNombreCargoInterino()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolUsuario])

  return (
    <MainContainer>
      <title>{`Inicio - ${siteName()}`}</title>
      <Grid
        container
        spacing={{ xs: 2, md: 3 }}
        columns={{ xs: 4, sm: 8, md: 12 }}
      >
        <Grid item xs={12} sm={4} md={6}>
          <Typography variant={'h5'} fontWeight={'medium'}>
            Hola,{' '}
            <span
              style={{ color: theme.palette.primary.main, cursor: 'pointer' }}
              onClick={() => {
                cambiarDeRuta('/admin/perfil')
              }}
            >
              {nombreCompleto}
            </span>
          </Typography>
          <Typography variant={'body1'}>
            {mensajeBienvenida} a la Plataforma de Correspondencia Londra
          </Typography>
        </Grid>

        <Grid item xs={12} sm={4} md={6}>
          <HoraUltimoInicioSesion />
        </Grid>

        <Grid item xs={12} sm={12} md={12}>
          {usuario?.cargos?.interino &&
            usuario.idRol === IdRolEnum.FUNCIONARIO &&
            nombreCargoInterno &&
            (!xs || !sm) && (
              <Alert
                variant="outlined"
                color={'primary' as any}
                sx={{ border: 'unset' }}
              >
                <Box display={'flex'} alignItems={'center'}>
                  <Box ml={1}>
                    <Typography>{`El cargo interino ${nombreCargoInterno} ${usuario.cargos.fechaFinalizacionInterino ? `es valido hasta el ${usuario.cargos.fechaFinalizacionInterino}` : 'tiene un plazo indefinido.'} `}</Typography>
                  </Box>
                </Box>
              </Alert>
            )}
        </Grid>

        {loadingCards ? (
          <Grid item xs={12}>
            <Stack
              direction="row"
              spacing={1}
              sx={{
                m: 2,
                flexWrap: 'noWrap',
                '& > *': {
                  flexGrow: 1,
                  flexBasis: 'calc(33.33% - 8px)',
                  maxWidth: 'calc(33.33% - 8px)',
                  margin: '4px',
                },
              }}
            >
              <Skeleton variant="rounded" height={100} />
              <Skeleton variant="rounded" height={100} />
              <Skeleton variant="rounded" height={100} />
            </Stack>
          </Grid>
        ) : (
          <>
            {datosCards.map((card, index) => (
              <Grid
                item
                xs={4}
                sm={4}
                md={
                  !(xs || sm || md || lg || xl)
                    ? 12 / datosCards.length < 2
                      ? 2
                      : 12 / datosCards.length
                    : 4
                }
                key={index}
                onClick={
                  usuario?.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD
                    ? () => {
                        cambiarDeRuta(card?.ruta ?? '')
                      }
                    : undefined
                }
                sx={{
                  cursor:
                    usuario?.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD
                      ? 'pointer'
                      : 'default',
                }}
              >
                <HomeCard {...card} />
              </Grid>
            ))}
          </>
        )}

        <Grid item xs={12}>
          <Box sx={{ flexDirection: 'row', width: '100%' }}>
            <Grid container direction={'row'} spacing={1}>
              <Grid item xs={12} sm={12} md={12}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  {loadingCharts ? (
                    <Skeleton variant="rectangular" height={335} />
                  ) : (
                    <Grid container spacing={2}>
                      {datosChards.map((chart, index) => (
                        <Grid
                          key={index}
                          item
                          xs={12}
                          sm={chart.type === 'radialBar' ? 6 : 12}
                          md={chart.type === 'radialBar' ? 6 : 12}
                          lg={chart.type === 'radialBar' ? 4 : 12}
                        >
                          <GraficoChart {...chart} />
                        </Grid>
                      ))}
                    </Grid>
                  )}
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Grid>
      </Grid>
    </MainContainer>
  )
}
