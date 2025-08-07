import { Card, Grid, Typography, useTheme } from '@mui/material'

export type ItemDocumentoSeguimiento = {
  accion: string
  nombres: string
  cargo: string
  fechaAccion: string
  tipoParticipacion: string
  observaciones?: string
  props?: {
    position: 'left' | 'right'
  }
}
interface ItemSeguimientoDocumentoProps {
  documentoSeguimiento: ItemDocumentoSeguimiento
}

export const ItemSeguimientoDocumento = ({
  documentoSeguimiento,
}: ItemSeguimientoDocumentoProps) => {
  const theme = useTheme()

  const convertirAccion = (accion: string) => {
    let accionsProps = {
      nombre: '',
      color: '',
    }
    switch (accion) {
      case 'CREO':
        accionsProps = {
          nombre: 'Creó',
          color: 'primary',
        }
        break
      case 'ENVIO':
        accionsProps = {
          nombre: 'Envió',
          color: 'primary',
        }
        break
      case 'REVISO':
        accionsProps = {
          nombre: 'Aprobó',
          color: 'success',
        }
        break
      case 'RECIBIO':
        accionsProps = {
          nombre: 'Recibió',
          color: 'secondary',
        }
        break
      case 'OBSERVO':
        accionsProps = {
          nombre: 'Observó',
          color: 'error',
        }
        break
      case 'APROBO':
        accionsProps = {
          nombre: 'Aprobó con Ciudadanía Digital',
          color: '#123456',
        }
        break
      case 'DIO VISTO BUENO':
        accionsProps = {
          nombre: 'Dió el visto bueno',
          color: '#123456',
        }
        break
      default:
        break
    }
    return (
      <Typography
        color={accionsProps.color}
        component={'span'}
        variant={'subtitle2'}
      >
        {accionsProps.nombre} - documento
      </Typography>
    )
  }

  return (
    <>
      <Card
        variant="elevation"
        elevation={4}
        sx={{ padding: '1rem', margin: '0rem', maxWidth: '344px' }}
      >
        <Grid container>
          {/* De y Nombre */}

          <Grid item xs={12}>
            <Grid container sx={{ marginTop: 0.5 }} alignItems={'baseline'}>
              <Grid item xs={12} sm={11} lg={10}>
                <Typography
                  variant={'subtitle1'}
                  textAlign={'left'}
                  sx={{ fontWeight: 'bold', mt: 0, ml: 1 }}
                >
                  {documentoSeguimiento.nombres}
                </Typography>
                <Typography
                  variant={'subtitle2'}
                  textAlign={'left'}
                  textTransform={'uppercase'}
                  color={'grey'}
                  sx={{ ml: 1 }}
                >
                  {documentoSeguimiento.cargo || 'sin cargo'}
                </Typography>
              </Grid>
            </Grid>
          </Grid>
          {/* Nombre accion */}
          <Grid item xs={12} sx={{ mt: 1 }}>
            <Typography textAlign={'left'} variant={'subtitle2'}>
              <span
                style={{
                  color: `${theme.palette.success.main}`,
                }}
              >
                {convertirAccion(documentoSeguimiento.accion)}
              </span>
              <br />
              {documentoSeguimiento.fechaAccion || 'sin fecha accion'}
            </Typography>
          </Grid>

          {/* Observaciones */}

          {documentoSeguimiento?.observaciones && (
            <Grid item xs={12} sx={{ mt: 1 }}>
              <Typography variant="subtitle2" textAlign={'left'}>
                <span
                  style={{
                    color: `${theme.palette.error.main}`,
                  }}
                >
                  Observaciones:
                </span>{' '}
              </Typography>
              <Typography sx={{ wordWrap: 'break-word' }} component={'p'}>
                {documentoSeguimiento.observaciones || 'Sin observación'}
              </Typography>
            </Grid>
          )}
        </Grid>
      </Card>
    </>
  )
}
