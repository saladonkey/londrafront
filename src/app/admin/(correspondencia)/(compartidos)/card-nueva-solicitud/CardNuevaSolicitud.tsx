import { Icono } from '@/components/Icono'
import {
  Box,
  Card,
  CardActionArea,
  Grid,
  Typography,
  useTheme,
} from '@mui/material'

type Props = {
  onClick?: () => void
}

export const CardNuevaSolicitud = ({ onClick }: Props) => {
  const theme = useTheme()

  return (
    <Grid
      container
      sx={{
        padding: '5px',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '150px',
        minWidth: '200px',
      }}
    >
      <Grid container>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            p: '0px',
            m: '0px',
            minHeight: '25px',
            width: '100%',
          }}
        >
          <Box
            sx={{
              backgroundColor: theme.palette.background.paper,
              color: 'white',
              pt: '10px',
              pb: '10px',
              pl: '10px',
              borderTopLeftRadius: '10px',
              borderTopRightRadius: '20px 5px',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              minWidth: '50%',
            }}
          ></Box>
          <Box
            sx={{
              backgroundColor: theme.palette.background.paper,
              color: 'white',
              maxWidth: '20%',
              minWidth: '30px',
              mt: '3px',
              ml: '-1px',
              pb: '10px',
              mb: '-5px',
              mr: '10px',
              clipPath: 'polygon(0 0, 0 0, 100% 100%, 80% 100%, 0% 100%)',
            }}
          ></Box>
        </Box>
      </Grid>
      <Grid
        container
        sx={{
          borderRadius: '20px',
          flexGrow: 1,
          boxShadow: '5px 5px 5px rgba(0, 0, 0, 0.2)',
          position: 'relative',
        }}
      >
        <Card sx={{ width: '100%', borderRadius: '0px 15px 15px 15px' }}>
          <CardActionArea
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onClick={() => {
              if (onClick) onClick()
            }}
          >
            <Icono fontSize="large">{'add'}</Icono>
            <Typography variant="subtitle1" color={'primary'}>
              Nueva solicitud
            </Typography>
          </CardActionArea>
        </Card>
      </Grid>
    </Grid>
  )
}
