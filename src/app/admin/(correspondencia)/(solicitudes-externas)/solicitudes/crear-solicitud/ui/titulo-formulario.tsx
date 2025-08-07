import { Box, Typography, useTheme } from '@mui/material'
import { Constantes } from '@/config/Constantes'
import { IconoBoton } from '@/components/botones/IconoBoton'
import React from 'react'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'

export default function TituloFormulario({
  tituloPrincipal,
  rutaBtnAtras,
}: {
  tituloPrincipal: string
  rutaBtnAtras: string
}) {
  const theme = useTheme()

  const { cambiarDeRuta } = useProgresoLinealPagina()

  return (
    <Box
      position={'relative'}
      width={'100%'}
      height={'70px'}
      marginBottom={0}
      overflow={'hidden'}
    >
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
          borderBottom: `solid ${
            theme.palette.mode === 'dark'
              ? theme.palette.primary.main
              : 'transparent'
          } 0px`,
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
          justifyContent={'space-between'}
          sx={{
            color:
              theme.palette.mode === 'dark'
                ? theme.palette.primary.main
                : theme.palette.getContrastText(theme.palette.primary.main),
          }}
        >
          <Box overflow={'hidden'}>
            <IconoBoton
              accion={() => cambiarDeRuta(`${rutaBtnAtras}`)}
              descripcion="Volver atrás"
              icono="arrow_back_ios"
              id="boton-volver"
              variante="icono"
              iconoTooltipProps={{
                color: 'inherit',
                fontSize: 'small',
                placement: 'top',
                sx: {
                  color:
                    theme.palette.mode === 'dark'
                      ? theme.palette.primary.main
                      : theme.palette.getContrastText(
                          theme.palette.primary.main
                        ),
                },
              }}
              texto="Volver atrás"
            />
          </Box>

          <Box style={{ textAlign: 'center', flex: 1 }}>
            <Typography variant="h6" style={{ overflowWrap: 'break-word' }}>
              {tituloPrincipal}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
