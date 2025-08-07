'use client'
import React, { useEffect, useState } from 'react'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos.css'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos-componentes.css'
import { SeguimientoDocumento } from './SeguimientoDocumento'
import { ItemSeguimientoType } from './CardSeguimientoDocumento'
import { useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import {
  Box,
  Skeleton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import { EstadoDocumento } from '@/app/admin/(configuracion)/tipos-documento/constants'
import { useAuth } from '@/context/AuthProvider'
import { ItemDatosSeguimientoDocExternoType } from '@/types/seguimientoDocumentoTypes'

type SeguimientoDocumentoResponse = {
  documento: SeguimientoDocumentoType
  participantes: SeguimientoParticipanteType[]
  seguimiento: ItemSeguimientoType[]
  tieneSeguimientoExterno: boolean
  datosSeguimientoExterno?: ItemDatosSeguimientoDocExternoType[]
}

export type SeguimientoParticipanteType = {
  id: string
  nombre: string
  titulo?: string
  genero?: string
  srcFoto?: string
  estado: string
  fechaFirmaAprobacion: string | undefined
}

export type SeguimientoDocumentoType = {
  id: string
  asunto: string
  cite: string
  validezLegal: 'CIUDADANIA_DIGITAL' | 'FIRMA_DIGITAL'
  estado: EstadoDocumento
}

type ModalFlujoDocumentoProps = {
  idDocumento: string
  bgColorFondo?: string
  bgColorCard?: string
  cerrarSlideFlujoDocumento?: () => void
  tieneBotonVolver?: boolean
}

export const ModalFlujoDocumento = ({
  idDocumento,
  bgColorFondo,
  bgColorCard,
  cerrarSlideFlujoDocumento,
  tieneBotonVolver = false,
}: ModalFlujoDocumentoProps) => {
  // refactor pendiente
  const theme = useTheme()
  const { cargoSeleccionado } = useAuth()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const { sesionPeticionDatos } = useSession()
  const [loading, setLoading] = useState<boolean>(true)
  const [datosSeguimiento, setDatosSeguimiento] = useState<
    ItemSeguimientoType[]
  >([])

  const [participantesDocumento, setParticipantesDocumento] = useState<
    SeguimientoParticipanteType[]
  >([])

  const [datosDocumento, setDatosDocumento] =
    useState<SeguimientoDocumentoType>()

  const [datosSeguimientoExterno, setDatosSeguimientoExterno] = useState<
    ItemDatosSeguimientoDocExternoType[]
  >([])

  const consultaCargarSeguimiento = async (idDocumento: string) => {
    setLoading(true)
    const { esCorrecto, datos } =
      await sesionPeticionDatos<SeguimientoDocumentoResponse>({
        url: `${Constantes.baseUrl}/seguimiento/documentos/${idDocumento}`,
        params: {
          realizarAccionComo: cargoSeleccionado,
        },
      })
    if (!esCorrecto || !datos) {
      return
    }
    setLoading(false)
    setDatosSeguimiento([...datos.seguimiento.reverse()])
    setParticipantesDocumento([...datos.participantes])
    setDatosDocumento({ ...datos.documento })
    setDatosSeguimientoExterno(datos.datosSeguimientoExterno || [])
  }

  useEffect(() => {
    const init = () => {
      consultaCargarSeguimiento(idDocumento)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idDocumento])
  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        overflow: 'auto',
      }}
    >
      {cerrarSlideFlujoDocumento && (
        <Box
          sx={{
            position: 'absolute',
            background: theme.palette.background.paper,
            boxShadow: '0px 2px 7px rgba(0, 0, 0, 0.3)',
            borderRadius: '0px 7px 7px 0px',
            display: 'flex',
            cursor: 'pointer',
            zIndex: '1',
            alignItems: 'center',
            mt: 1,
            p: 0,
            color: 'inherit',
            transition: 'all 0.3s',
            '&:hover': {
              transform: 'scale(1.1)',
              background: theme.palette.primary.main,
              color: 'white',
            },
          }}
          onClick={cerrarSlideFlujoDocumento}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              pr: 1,
              pt: 0.2,
              mb: 0.2,
            }}
          >
            <Icono
              color="inherit"
              fontSize={xs || sm ? 'large' : 'medium'}
              sx={{ fontSize: '17px' }}
            >
              arrow_back_ios
            </Icono>{' '}
            {!(xs || sm) && <Typography color="inherit">Volver</Typography>}
          </Box>
        </Box>
      )}

      {loading && (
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
          {Array.from({ length: 5 }, (_, index) => (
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
      )}
      {!loading && datosDocumento && (
        <SeguimientoDocumento
          tieneBotonVolver={tieneBotonVolver}
          bgColorFondo={bgColorFondo || theme.palette.background.default}
          bgColorCard={bgColorCard || theme.palette.background.paper}
          seguimientoDocExterno={datosSeguimientoExterno}
          seguimientoData={datosSeguimiento}
          documento={datosDocumento}
          participantesDocumento={participantesDocumento}
        />
      )}
    </Box>
  )
}
