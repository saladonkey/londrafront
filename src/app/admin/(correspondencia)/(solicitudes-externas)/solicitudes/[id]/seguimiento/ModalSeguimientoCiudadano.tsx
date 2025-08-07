'use client'
import React, { useEffect, useState } from 'react'
import { useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { SeguimientoSolicitud } from './SeguimientoSolicitud'
import { ItemSeguimientoType } from './CardSeguimientoSolicitud'
import { Box, Skeleton, useMediaQuery, useTheme } from '@mui/material'

type SeguimientoSolicitudResponse = {
  hojaRuta: {
    id: string
    cite: string
    asunto: string
    estado: string
  }
  seguimiento: Array<ItemSeguimientoType>
}
type ModalFlujoDocumentoProps = {
  idHojaRuta: string
  bgColorFondo?: string
  bgColorCard?: string
}

export const ModalSeguimientoCiudadano = ({
  idHojaRuta,
  bgColorFondo,
  bgColorCard,
}: ModalFlujoDocumentoProps) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { sesionPeticionDatos } = useSession()
  const [loading, setLoading] = useState<boolean>(true)
  const [datosSeguimiento, setDatosSeguimiento] = useState<
    ItemSeguimientoType[]
  >([])

  const consultaCargarSeguimiento = async (idHojaRuta: string) => {
    setLoading(true)

    const { esCorrecto, datos } =
      await sesionPeticionDatos<SeguimientoSolicitudResponse>({
        url: `${Constantes.baseUrl}/seguimiento/solicitudes/${idHojaRuta}`,
      })
    if (!esCorrecto || !datos) {
      return
    }
    setLoading(false)
    setDatosSeguimiento([...datos.seguimiento])
  }

  useEffect(() => {
    const init = () => {
      consultaCargarSeguimiento(idHojaRuta)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idHojaRuta])
  if (loading) {
    return (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          bgcolor: bgColorFondo
            ? bgColorFondo
            : theme.palette.background.default,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center',
          p: 2,
          overflow: 'auto',
        }}
      >
        {Array.from({ length: 3 }, (_, index) => (
          <Box
            key={`skeleton-${index}`}
            sx={{
              mb: 2,
              display: 'flex',
              justifyContent: 'center',
              width: '100%',
            }}
          >
            <Skeleton
              variant="rectangular"
              key={`skeleton-flujo-${index}`}
              height={'100px'}
              width={'300px'}
              sx={{
                borderRadius: 1.5,
                ml: index % 2 === 0 ? (xs ? '0' : `320px`) : '0',
                mr: index % 2 !== 0 ? (xs ? '0' : `320px`) : '0',
              }}
            />
          </Box>
        ))}
      </Box>
    )
  } else {
    return (
      <SeguimientoSolicitud
        bgColorFondo={bgColorFondo}
        bgColorCard={bgColorCard}
        seguimientoData={datosSeguimiento}
      />
    )
  }
}
