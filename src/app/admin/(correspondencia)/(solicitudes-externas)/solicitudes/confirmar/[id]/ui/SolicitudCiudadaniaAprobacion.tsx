'use client'

import {
  alpha,
  Box,
  CardContent,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Theme,
  Typography,
  useTheme,
} from '@mui/material'
import React, { useEffect, useState } from 'react'
import { Icono } from '@/components/Icono'
import { Constantes } from '@/config/Constantes'
import Image from 'next/legacy/image'
import { useAlerts, useSession } from '@/hooks'
import { InterpreteMensajes } from '@/utils'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { CiteCustom } from '@/components/cite/CiteCustom'
type itemProps = {
  theme: Theme
  cambiarDeRuta: (value: string) => void
}

const ItemSolicitud = ({ theme, cambiarDeRuta }: itemProps) => {
  const items: Array<{
    titulo: string
    icono: string
    descripcion: string
    url: string
    accion: string
  }> = [
    {
      titulo: 'Valida documentos emitidos por la entidad',
      icono: 'plantillas.png',
      descripcion:
        'Podrás verificar los documentos digitales emitidos por la Entidad',
      url: '/verificar-documento',
      accion: 'Validar',
    },
    {
      titulo: 'Haz seguimiento a tu hoja de ruta',
      icono: 'documentos.png',
      descripcion:
        'Podrás dar seguimiento al estado de la correspondencia que ingresaste a la entidad',
      url: '/admin/solicitudes',
      accion: 'Hacer seguimiento',
    },
  ]

  return (
    <Grid item xs={12}>
      <Grid container justifyContent="center" spacing={3}>
        {items.map((item, itemIndex) => (
          <Grid key={itemIndex} item xs={12} md={6}>
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 1 },
                m: { xs: 2 },
                minHeight: 350,
                maxWidth: 400,
                cursor: 'pointer',
                '&:hover': {
                  cursor: 'pointer',
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                },
              }}
              onClick={() => {
                cambiarDeRuta(item.url)
              }}
            >
              <CardContent>
                <Stack direction={'column'} alignItems={'center'}>
                  <Box sx={{ p: 0 }}>
                    <Image
                      style={{
                        alignContent: 'center',
                        objectFit: 'contain',
                      }}
                      src={`${Constantes.sitePath}/img/ventanilla-digital/${item.icono}`}
                      width={160}
                      height={150}
                      alt="Validar documentos LONDRA"
                    ></Image>
                  </Box>
                  <Typography
                    fontSize={'large'}
                    sx={{
                      fontWeight: 'medium',
                      textTransform: 'none',
                    }}
                  >
                    {item.titulo}
                  </Typography>
                  <Box height={'15px'} />
                  <Typography
                    color="text.secondary"
                    sx={{
                      fontWeight: 'light',
                      textTransform: 'none',
                    }}
                  >
                    {item.descripcion}
                  </Typography>
                </Stack>
              </CardContent>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Grid>
  )
}

export type DatosSolicitudType = {
  hojaRuta: string
}

interface Props {
  idSolicitud: string
  mostrarItems?: boolean
  mostrarBorde?: boolean
  mensajeAdvertencia?: string | null
}

const SolicitudCiudadaniaAprobacion = ({
  idSolicitud,
  mostrarItems = false,
  mostrarBorde = true,
  mensajeAdvertencia,
}: Props) => {
  const theme = useTheme()
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()

  const [citeSolicitud, setCiteSolicitud] = useState<string | null>()

  const obtenerDetalleSolicitudPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/solicitudes-ciudadano/${idSolicitud}/resultado`,
        tipo: 'GET',
      })
      if (respuesta?.datos?.citeDocumento || respuesta?.datos?.citeHojaRuta) {
        setCiteSolicitud(respuesta?.datos?.citeHojaRuta)
      }
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      cambiarDeRuta('/admin/solicitudes')
    }
  }

  useEffect(() => {
    if (idSolicitud && !mensajeAdvertencia) {
      obtenerDetalleSolicitudPeticion()
    }
    // eslint-disable-next-line
  }, [idSolicitud])

  if (mensajeAdvertencia) {
    return (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          p: 2,
        }}
      >
        <Icono sx={{ color: theme.palette.warning.main, fontSize: '5rem' }}>
          error
        </Icono>
        <Typography textAlign={'center'} variant={'h6'} pt={2}>
          {mensajeAdvertencia}.
        </Typography>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        p: 1,
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        border: mostrarBorde ? '1px solid' : {},
        flexDirection: 'column',
        background: theme.palette.background.paper,
        gap: 2,
      }}
    >
      <Box />
      <Box
        sx={{
          width: '70px',
          height: '70px',
          display: 'flex',
          backgroundColor: theme.palette.success.main,
          alignItems: 'center',
          justifyContent: 'center',
          p: 1,
          borderRadius: '50%',
          color: theme.palette.getContrastText(theme.palette.success.main),
        }}
      >
        <Icono style={{ fontSize: '3rem', color: 'inherit' }}>check</Icono>
      </Box>

      <Typography variant={'h5'}>Solicitud procesada exitosamente.</Typography>

      <Typography variant={'body1'}>Hoja de ruta:</Typography>

      {citeSolicitud ? (
        <CiteCustom
          maxWidth={'90%'}
          tipo={'hojaRuta'}
          cite={citeSolicitud}
          tieneBorde={true}
          tipoCopia={'chip'}
          textVariant={'h5'}
        />
      ) : (
        <Skeleton key={`skeleton-derivacion`} height={80} width={180} />
      )}

      {mostrarItems && (
        <ItemSolicitud theme={theme} cambiarDeRuta={cambiarDeRuta} />
      )}
      <Box />
    </Box>
  )
}
export default SolicitudCiudadaniaAprobacion
