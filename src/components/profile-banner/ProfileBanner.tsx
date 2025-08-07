import React, { ReactNode } from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import { Icono } from '@/components/Icono'
import { Constantes } from '@/config/Constantes'
import { FotoPerfil } from '../foto-perfil/FotoPerfil'
import { IconoTooltip } from '../botones/IconoTooltip'

type Props = {
  tituloPrincipal?: string
  tituloSecundario?: string
  imagenSrc?: any
  fondoSrc?: string
  editarImagen?: boolean
  tituloEditar?: string
  icono?: string | ReactNode
  accion?: () => void
}

const ProfileBanner: React.FC<Props> = ({
  tituloPrincipal,
  tituloSecundario,
  imagenSrc,
  icono,
  editarImagen,
  tituloEditar,
  accion,
}) => {
  const theme = useTheme()
  const isDarkMode = theme.palette.mode === 'dark'

  const editarFoto = () => (
    <Box
      sx={{
        position: 'absolute',
        bottom: 0,
        right: 0,
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: '50%',
        bgcolor: theme.palette.secondary.main,
      }}
    >
      <IconoTooltip
        id={'editar-foto'}
        titulo={tituloEditar || 'editar'}
        color={'inherit'}
        icono={'create'}
        sx={{
          color: isDarkMode ? {} : theme.palette.secondary.contrastText,
        }}
        variant={isDarkMode ? 'contained' : undefined}
        name={'editar-foto'}
        accion={() => {
          accion && accion()
        }}
      />
    </Box>
  )

  return (
    <Box position={'relative'} width={'100%'} height={'150px'}>
      <Box
        position={'relative'}
        width={'100%'}
        height={'100%'}
        sx={{
          borderTopRightRadius: '10px',
          borderTopLeftRadius: '10px',
          backgroundColor:
            theme.palette.mode === 'dark'
              ? theme.palette.background.paper
              : theme.palette.primary.main,
          backgroundImage: `url(${Constantes.sitePath}/img/mask-banner-grayscale.png)`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center center',
          backgroundSize: 'cover',
          borderBottom: `solid ${theme.palette.divider} 1px`,
        }}
      >
        <Box
          position={'absolute'}
          bottom={0}
          left={0}
          width={'100%'}
          p={'10px 20px'}
          display={'flex'}
          alignItems={'center'}
        >
          <Box position={'absolute'} mr={'10px'} bottom={'-20px'}>
            {imagenSrc && <FotoPerfil size="110px" imagenSrc={imagenSrc} />}
            {!imagenSrc && icono && (
              <Box
                position={'relative'}
                borderRadius={'50%'}
                minWidth={'100px'}
                minHeight={'100px'}
                display={'flex'}
                flexDirection={'column'}
                alignItems={'center'}
                justifyContent={'center'}
                width={'110px'}
                height={'110px'}
                sx={{
                  backgroundColor:
                    theme.palette.mode === 'dark'
                      ? theme.palette.background.paper
                      : theme.palette.background.default,
                  border: `solid ${theme.palette.divider} 1px`,
                }}
                fontSize={'64px'}
                color={
                  theme.palette.mode === 'dark'
                    ? theme.palette.grey[300]
                    : theme.palette.primary.dark
                }
              >
                {typeof icono === 'string' && (
                  <Icono color="inherit" fontSize="inherit">
                    {icono}
                  </Icono>
                )}
                {typeof icono !== 'string' && icono}
              </Box>
            )}

            {editarImagen && editarFoto()}
          </Box>
          <Box sx={{ overflow: 'hidden', paddingLeft: '120px' }}>
            {tituloPrincipal && (
              <Box
                style={{
                  color:
                    theme.palette.mode === 'dark'
                      ? theme.palette.primary.light
                      : theme.palette.grey[200],
                }}
              >
                <Typography variant="h5">{tituloPrincipal}</Typography>
              </Box>
            )}
            {tituloSecundario && (
              <Box
                style={{
                  color:
                    theme.palette.mode === 'dark'
                      ? theme.palette.grey[300]
                      : theme.palette.grey[200],
                }}
              >
                <Typography variant="body1" noWrap>
                  {tituloSecundario}
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

export default ProfileBanner
