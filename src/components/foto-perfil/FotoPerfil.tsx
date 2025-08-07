import { Box, useTheme } from '@mui/material'
import Image from 'next/image'
import PersonIcon from '@mui/icons-material/Person'

type FotoPerfilProps = {
  size?: string
  imagenSrc?: string
}

export const FotoPerfil = ({ size = '48px', imagenSrc }: FotoPerfilProps) => {
  const theme = useTheme()

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        position={'relative'}
        borderRadius={'50%'}
        border={`solid ${theme.palette.divider} 1px`}
        width={size}
        height={size}
        sx={{
          backgroundColor:
            theme.palette.mode === 'dark'
              ? theme.palette.grey[800]
              : theme.palette.grey[200],
        }}
        overflow={'hidden'}
      >
        {!imagenSrc && (
          <Box
            width={'100%'}
            height={'100%'}
            display={'flex'}
            alignItems={'center'}
            justifyContent={'center'}
          >
            <PersonIcon color="primary" fontSize="large" />
          </Box>
        )}
        {imagenSrc && (
          <Image
            src={imagenSrc}
            alt="Profile"
            fill
            priority
            sizes="(max-width: 512px) 10vw, 10vw"
            style={{ objectFit: 'contain' }}
          />
        )}
      </Box>
    </Box>
  )
}
