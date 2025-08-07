import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import { Constantes } from '@/config/Constantes'
import { Box, Skeleton } from '@mui/material'
import Image from 'next/image'
type Props = {
  error?: string
  loading: boolean
}
export const SkeletonDetalleCompartir = ({ error, loading }: Props) => {
  if (error) {
    return (
      <Box
        sx={{
          display: 'flex',
          p: 2,
          gap: 2,
          flexDirection: 'column',
          overflow: 'hidden',
          height: { xs: '100%', sm: '500px' },
          alignContent: 'center',
          alignItems: 'center',
        }}
      >
        <Box sx={{ flexGrow: 0, pt: 2 }}>
          <AlertCustomV2 mensaje={error} variant={'error'} />
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexGrow: 1,
            width: '100%',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              flexShrink: 0,
              width: '100%',
              maxWidth: '100%',
              position: 'relative',
              borderRadius: '10%',
              filter: 'grayscale(100%);',
              maxHeight: '280px',
              height: '100%',
              margin: 'auto',
            }}
          >
            <Image
              src={`${Constantes.sitePath}/img/londra-error.png`}
              alt={'archivo no encontrado'}
              priority={true}
              layout="fill"
              objectFit="contain"
            />
          </Box>
        </Box>
      </Box>
    )
  }

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          p: 2,
          gap: 2,
          flexDirection: 'column',
          overflow: 'auto',
        }}
      >
        <Skeleton
          variant="rectangular"
          sx={{
            borderRadius: 1,
            display: 'flex',
            width: '100%',
            height: '50px',
          }}
        />

        <Skeleton
          variant="rectangular"
          sx={{
            borderRadius: 1,
            display: 'flex',
            width: '100%',
            height: '300px',
          }}
        />
        <Skeleton
          variant="rectangular"
          sx={{
            borderRadius: 1,
            display: 'flex',
            width: '100%',
            height: '50px',
          }}
        />
      </Box>
    )
  }
}
