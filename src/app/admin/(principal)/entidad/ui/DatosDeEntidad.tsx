import {
  boxShadowCustom,
  boxShadowHoverCustom,
} from '@/components/botones/BotonCardConEstilo'
import { Constantes } from '@/config/Constantes'
import {
  Box,
  Card,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import Image from 'next/image'

type DatosEntidadProps = {
  nombreRegional?: string
  sigla?: string
  tipoInstancia?: string
}

export const DatosDeEntidad = ({
  nombreRegional,
  sigla,
  tipoInstancia,
}: DatosEntidadProps) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  return (
    <Grid container>
      <Grid item xs={12} sm={5}>
        <Card
          sx={{
            p: 2,
            mb: xs ? 1 : 2,
            mr: xs ? 0 : 2,
            border: `1px solid ${theme.palette.divider}`,
            boxShadow: boxShadowCustom(theme),
            '&:hover': {
              boxShadow: boxShadowHoverCustom(theme),
            },
          }}
        >
          <Typography color={'primary'}>Nombre</Typography>
          <Typography fontWeight={400} variant={'body1'}>
            {nombreRegional}
          </Typography>
        </Card>

        <Card
          sx={{
            p: 2,
            mb: xs ? 1 : 2,
            mr: xs ? 0 : 2,
            border: `1px solid ${theme.palette.divider}`,
            boxShadow: boxShadowCustom(theme),
            '&:hover': {
              boxShadow: boxShadowHoverCustom(theme),
            },
          }}
        >
          <Typography color={'primary'}>Sigla</Typography>
          <Typography fontWeight={400} variant={'body1'}>
            {sigla}
          </Typography>
        </Card>
      </Grid>
      <Grid item xs={12} sm={7}>
        <Card
          sx={{
            p: 2,
            border: `1px solid ${theme.palette.divider}`,
            boxShadow: boxShadowCustom(theme),
            '&:hover': {
              boxShadow: boxShadowHoverCustom(theme),
            },
          }}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
            <Typography color={'primary'}>Tipo de Organización</Typography>
            <Typography fontWeight={400} variant={'body1'} ml={'auto'}>
              {tipoInstancia}
            </Typography>
          </Box>
          <Box
            sx={{
              mt: 1,
              borderTop: `1px solid ${theme.palette.divider}`,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              pt: 2,
            }}
          >
            <Image
              src={
                tipoInstancia === 'REGIONAL'
                  ? theme.palette.mode === 'dark'
                    ? `${Constantes.sitePath}/tipo-entidad/bolivia_regional_dark.svg`
                    : `${Constantes.sitePath}/tipo-entidad/bolivia_regional.svg`
                  : theme.palette.mode === 'dark'
                    ? `${Constantes.sitePath}/tipo-entidad/bolivia_nacional_dark.svg`
                    : `${Constantes.sitePath}/tipo-entidad/bolivia_nacional.svg`
              }
              alt="tipoInstancia"
              width={200}
              height={200}
            />
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Typography sx={{ mt: 1 }}>
              {tipoInstancia === 'REGIONAL'
                ? ` La entidad tiene más de una regional en el país y cada
                        regional se organiza de forma independiente.`
                : tipoInstancia === 'NACIONAL'
                  ? ` La entidad no cuenta con regionales y solo 
                          existe una administración en el país. `
                  : ''}
            </Typography>
          </Box>
        </Card>
      </Grid>
    </Grid>
  )
}
