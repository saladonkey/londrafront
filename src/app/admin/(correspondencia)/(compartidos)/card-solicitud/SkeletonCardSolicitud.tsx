import { Box, Grid, Skeleton } from '@mui/material'

type Props = {
  cantidad?: number
  animationWave?: boolean
  cardCiudadado?: boolean
}
export const SkeletonCardSolicitud = ({
  cantidad = 10,
  animationWave = false,
  cardCiudadado = false,
}: Props) => {
  return (
    <Grid
      container
      sx={{ mt: 2 }}
      justifyContent={{
        xs: 'center',
        sm: 'flex-start',
        md: 'flex-start',
        lg: 'flex-start',
        xl: 'flex-start',
      }}
    >
      {Array.from({ length: cantidad }).map((_, index) => (
        <Grid
          key={`skeleton-card-solicitud-${index}`}
          item
          xs={12}
          sm={6}
          md={4}
          lg={3}
          container
          justifyContent={'space-between'}
        >
          <Box
            sx={{
              padding: '5px',
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
            }}
          >
            <Box sx={{ display: 'flex', width: '100%', alignItems: 'end' }}>
              <Skeleton
                variant="rectangular"
                animation={animationWave ? 'wave' : undefined}
                sx={{
                  borderTopRightRadius: '20px 5px',
                  borderTopLeftRadius: '5px',
                  display: 'flex',
                  aspectRatio: '4 / 5',
                  width: '50%',
                  height: cardCiudadado ? '30px' : '35px',
                }}
              />
              <Skeleton
                variant="rectangular"
                animation={animationWave ? 'wave' : undefined}
                sx={{
                  //maxWidth: '20%',
                  bottom: '0',
                  top: 'auto',
                  width: '30px',
                  height: cardCiudadado ? '25px' : '30px',
                  clipPath: 'polygon(0 0, 0 0, 100% 100%, 80% 100%, 0% 100%)',
                }}
              />
            </Box>

            <Skeleton
              variant="rectangular"
              animation={animationWave ? 'wave' : undefined}
              sx={{
                display: 'flex',
                aspectRatio: '4 / 5',
                borderRadius: '0px 10px 10px 10px',

                width: '100%',
                height: cardCiudadado ? '100px' : '140px',
              }}
            />
          </Box>
        </Grid>
      ))}
    </Grid>
  )
}
