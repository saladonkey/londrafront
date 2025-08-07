import { Icono } from '@/components/Icono'
import {
  Box,
  Card,
  Grid,
  Link,
  List,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Fragment } from 'react'
import { Constantes } from '@/config/Constantes'
import { ArchivoInfo } from '@/types/hojaRutaTypes'
import { IconoTooltip } from '@/components/botones/IconoTooltip'

export type DatosResumenHojaRuta = {
  adjuntos: ArchivoInfo[]
}

type Props = {
  datos: DatosResumenHojaRuta
  mobile?: boolean
}

export const CardAdjuntosDocumento = ({ datos, mobile }: Props) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  if (datos.adjuntos.length === 0) {
    return <></>
  }

  return (
    <Card
      sx={{
        borderRadius: !mobile ? 0 : 2,
        border: `solid ${theme.palette.divider} ${xs || mobile ? '0px' : '1px'}`,
        width: '100%',
      }}
    >
      <Box p={2} width={'100%'}>
        <Grid container columnSpacing={4}>
          {datos.adjuntos && datos.adjuntos.length > 0 && (
            <Grid
              item
              xs={12}
              sm={mobile ? 12 : 6}
              md={mobile ? 12 : 4}
              lg={mobile ? 12 : 4}
              mb={2}
            >
              <Typography color={'primary'}>Archivos adjuntos</Typography>
              <List>
                {datos.adjuntos.map((adj, adjIndex) => {
                  if (!adj.descargado) {
                    return (
                      <Fragment key={adjIndex}>
                        <Box display={'flex'}>
                          <Typography color={'inherit'} noWrap sx={{ mr: 1 }}>
                            <IconoTooltip
                              id={`error-${adjIndex}`}
                              name={`error-${adjIndex}`}
                              titulo="Archivo no disponible"
                              icono="error"
                              color="error"
                              fontSize="small"
                            />
                            {adj.nombre} - {adj.nombre}
                          </Typography>
                        </Box>
                      </Fragment>
                    )
                  }

                  return (
                    <Fragment key={adjIndex}>
                      <Link
                        color={'inherit'}
                        href={`${Constantes.frontendUrl}admin/adjuntos/${adj.nombreUUID}`}
                        target="_blank"
                        underline="hover"
                      >
                        <Box display={'flex'}>
                          <Typography color={'inherit'} noWrap sx={{ mr: 1 }}>
                            {adj.nombre}
                          </Typography>
                          <Icono fontSize="small">open_in_new</Icono>
                        </Box>
                      </Link>
                    </Fragment>
                  )
                })}
              </List>
            </Grid>
          )}
        </Grid>
      </Box>
    </Card>
  )
}
