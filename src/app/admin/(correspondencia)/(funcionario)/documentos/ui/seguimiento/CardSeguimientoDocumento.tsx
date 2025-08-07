import { Box, Card, Grid, Typography } from '@mui/material'
import 'dayjs/locale/es'
import { FotoPerfilConPeticion } from '@/components/foto-perfil/FotoPerfilConPeticion'
import { obtenerFecha } from '@/utils/fechas'

export type ItemSeguimientoType = {
  accion: string
  icono: string
  color: string
  fechaAccion: string
  nombres: string
  genero: string
  cargo?: string
  tipoParticipacion: string
  props: {
    position: string
  }
  visible: true
  observaciones?: string
  estado: 'PENDIENTE' | 'RECHAZADO' | 'APROBADO'
  urlFotoPerfil?: string
}

type Props = {
  item: ItemSeguimientoType
  esUltimo: boolean
  bgColorCard?: string
}

export const CardSeguimientoDocumento = ({ item, bgColorCard }: Props) => {
  const renderUser = () => {
    return (
      <Box padding={1} minWidth={'320px'}>
        <Box
          display={'flex'}
          alignItems={'center'}
          width={'100%'}
          justifyContent={'left'}
        >
          <Box mr={2}>
            <FotoPerfilConPeticion
              id={item.nombres.toUpperCase()}
              imagenUrl={item.urlFotoPerfil}
              genero={item?.genero}
            />
          </Box>
          <Box
            display={'flex'}
            flexDirection={'column'}
            alignItems={'start'}
            justifyContent={'center'}
          >
            <Typography variant={'body2'}>{item.tipoParticipacion}:</Typography>
            <Typography variant={'body2'} color="primary" fontWeight={600}>
              {item.nombres.toUpperCase()}
            </Typography>
            {item.cargo && (
              <Typography variant={'body2'} color="text.secondary">
                {item.cargo}
              </Typography>
            )}
          </Box>
        </Box>

        <Box
          display={'flex'}
          flexDirection={'column'}
          alignItems={'end'}
          justifyContent={'center'}
        >
          <Typography
            variant={'body1'}
            fontWeight={500}
            color={'inherit'}
            sx={{ color: item.color }}
          >
            {item.accion}
          </Typography>
          <Typography variant={'body2'} color="text.secondary" align="right">
            {obtenerFecha(
              item.fechaAccion,
              'D [de] MMMM [de] YYYY [a las] HH:mm'
            )}
          </Typography>
          {item.observaciones && (
            <Box pt={2} display={'flex'} flexDirection={'column'}>
              <Typography variant={'body2'} fontWeight={500} align="right">
                Observaciones:
              </Typography>
              <Typography variant={'body2'} color={'primary'} align="right">
                {item.observaciones}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    )
  }

  return (
    <>
      <Card
        variant="elevation"
        elevation={2}
        sx={{
          maxWidth: '320px',
          borderRadius: 2,
          background: bgColorCard ? bgColorCard : {},
        }}
      >
        <Grid container>
          <Grid item xs={12}>
            {renderUser()}
          </Grid>
        </Grid>
      </Card>
    </>
  )
}
