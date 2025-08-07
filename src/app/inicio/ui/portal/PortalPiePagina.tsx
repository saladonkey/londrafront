import { Box, Theme } from '@mui/material'
import { PortalPiePaginaType } from '../../utils/DatosPaginaInicio'
import Image from 'next/image'

type Props = {
  data: PortalPiePaginaType[]
  theme: Theme
}

export const PortalPiePagina = ({ data, theme }: Props) => {
  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        bgcolor: '#fff',
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Box
        sx={{
          py: 1,
          maxWidth: '2000px',
          flexWrap: 'wrap',
          display: 'flex',
          width: '100%',
          justifyContent: 'space-evenly',
          px: { xs: 1, sm: 4, md: 7 },
          gap: { xs: 1, sm: 2 },
        }}
      >
        {data.map((dato, index) => (
          <Box
            key={`logo-pie-pagina-${index}`}
            sx={{
              minWidth: { xs: '150px', md: '200px' },
              minHeight: { xs: '50px', md: '70px' },
              position: 'relative',
              display: 'flex',
              flex: 1,
            }}
          >
            <Image
              src={dato.imagenSrc}
              alt={dato.titulo}
              fill
              priority
              quality={100}
              style={{ objectFit: 'contain' }}
            />
          </Box>
        ))}
      </Box>
    </Box>
  )
}
