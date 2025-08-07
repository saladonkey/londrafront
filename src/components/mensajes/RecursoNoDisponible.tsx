import { Constantes } from '@/config/Constantes'
import { Box, Typography, useTheme } from '@mui/material'
import Image from 'next/image'
import { ReactNode } from 'react'

type Props = {
  rutaImagen?: string // Ej: /img/no-data.png
  mensaje?: string | ReactNode
  centrar?: boolean
}

export const RecursoNoDisponible = ({
  rutaImagen = '/img/no-data.png',
  mensaje = 'Recurso no disponible',
  centrar,
}: Props) => {
  const theme = useTheme()
  rutaImagen =
    mensaje === 'No tienes permisos para visualizar el documento.'
      ? '/img/permiso-insuficiente.png'
      : rutaImagen
  const renderRecurso = () => (
    <Box
      display={'flex'}
      justifyContent={'center'}
      alignItems={'center'}
      height={'100%'}
      flexDirection={'column'}
      px={4}
      sx={{ color: theme.palette.text.disabled }}
    >
      <Box
        position={'relative'}
        marginBottom={4}
        width={'128px'}
        height={'128px'}
        overflow={'hidden'}
        sx={{
          borderRadius: '10%',
          filter: 'grayscale(100%);',
        }}
      >
        <Image
          src={`${Constantes.sitePath}${rutaImagen}`}
          alt="Profile"
          fill
          sizes="(max-width: 512px) 10vw, 10vw"
        />
      </Box>
      <Box>
        <Typography variant="h5" color={'inherit'} align="center">
          {mensaje}
        </Typography>
      </Box>
    </Box>
  )
  if (centrar) {
    return (
      <Box
        sx={{
          height: '100%',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: theme.palette.divider,
        }}
      >
        {renderRecurso()}
      </Box>
    )
  }
  return renderRecurso()
}
