import {
  Box,
  Card,
  Collapse,
  Grid,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { boxShadowCustom } from '@/components/botones/BotonCardConEstilo'
import { CloseOutlined, ForwardToInbox } from '@mui/icons-material'
import { Icono } from '@/components/Icono'
import { obtenerFecha } from '@/utils/fechas'
import { ItemDatosSeguimientoDocExternoType } from '@/types/seguimientoDocumentoTypes'

interface CardDetallaDocumentoExternoProps {
  mostrar: boolean
  cerrarDetalle: () => void
  datosDocumentoExterno: ItemDatosSeguimientoDocExternoType[]
}

function formatearAccion(texto: string, toUpperCase: boolean) {
  if (!texto) return ''
  if (toUpperCase) {
    return (
      texto.replace(/_/g, ' ').charAt(0).toUpperCase() +
      texto.slice(1).toLowerCase()
    )
  }
  return texto.replace(/_/g, ' ').toLowerCase()
}

const getIconoAccion = (accion: string) => {
  switch (accion) {
    case 'ENVÍO':
      return 'forward_to_inbox'
    case 'REENVÍO':
      return 'forward_to_inbox'
    case 'RECHAZO':
      return 'cancel_schedule_send'
    case 'RECEPCION':
      return 'markunread_mailbox'
  }
}

const CardDetalleDocumentoExterno = (
  props: CardDetallaDocumentoExternoProps
) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))

  const EventosEnvioDocumentos = ({
    eventos,
  }: {
    eventos: ItemDatosSeguimientoDocExternoType[]
  }) => {
    return (
      <Box
        sx={{
          position: 'relative',
          alignItems: 'center',
          alignContent: 'center',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='${encodeURIComponent(
              theme.palette.divider
            )}'><path d='M5 8.59 6.41 10 11 5.41V20h2V5.41L17.59 10 19 8.59 12 1.59 5 8.59z'/></svg>")`,
            backgroundRepeat: 'repeat',
            backgroundSize: '200px 200px', // más espacio visual entre íconos
            opacity: 0.2,
            zIndex: 0,
            pointerEvents: 'none',
          },
        }}
      >
        <Grid
          container
          sx={{
            maxWidth: '100%',
            maxHeight: 'calc(55vh - 60px)',
            width: {
              xs: '100%',
              sm: '450px',
              lg: '500px',
              xl: '550px',
            },
            overflow: 'scroll',
          }}
        >
          <Grid item sx={{ zIndex: 1 }}>
            {eventos.map(
              (evento: ItemDatosSeguimientoDocExternoType, index: number) => {
                const estadoEnvio = evento.iconoAccion as
                  | 'ENVÍO'
                  | 'REENVÍO'
                  | 'RECHAZO'
                  | 'RECEPCION'

                const colorEvento =
                  estadoEnvio === 'ENVÍO' || estadoEnvio === 'REENVÍO'
                    ? 'info'
                    : estadoEnvio === 'RECHAZO'
                      ? 'error'
                      : estadoEnvio === 'RECEPCION'
                        ? 'success'
                        : null

                return (
                  <Grid
                    key={index}
                    container
                    p={'0px'}
                    sx={{ flexWrap: 'nowrap' }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        position: 'relative',
                        alignContent: 'center',
                      }}
                      width={'40px'}
                      maxWidth={'40px'}
                    >
                      <Box
                        sx={{
                          background: colorEvento
                            ? theme.palette[colorEvento].main
                            : undefined,
                          color: colorEvento
                            ? theme.palette.getContrastText(
                                theme.palette[colorEvento].main
                              )
                            : undefined,
                          borderRadius: '50%',
                          mr: '5px',
                          ml: '5px',
                          zIndex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          alignContent: 'center',
                        }}
                      >
                        <Icono
                          sx={{
                            color: 'inherit',
                            m: '3px',
                          }}
                        >
                          {getIconoAccion(evento?.iconoAccion)}
                        </Icono>
                      </Box>
                      {/* Línea vertical */}
                      <div
                        style={{
                          position: 'absolute',
                          left: '50%',
                          top: '50%',
                          transform: 'translate(-50%, -50%)',
                          height: '100%',
                          borderLeft: `2px solid ${theme.palette.divider}`,
                          zIndex: 0,
                        }}
                      ></div>
                    </Box>
                    <Box
                      minWidth={'40px'}
                      width={`calc(100% - 40px)`}
                      maxWidth={`calc(100% - 40px)`}
                      minHeight={'25px'}
                      sx={{
                        alignItems: 'center',
                        flexDirection: 'row',
                        pt: '5px',
                        pb: '5px',
                      }}
                    >
                      <Typography
                        sx={{
                          fontWeight: 700,
                          color: colorEvento
                            ? theme.palette[colorEvento].main
                            : undefined,
                        }}
                      >
                        {formatearAccion(evento.accion, true)}:
                      </Typography>

                      {evento.nombrePersona.length > 0 && (
                        <Typography sx={{ lineHeight: '1.2' }}>
                          {evento.nombrePersona}
                        </Typography>
                      )}

                      <Box>
                        {(evento.mensaje || evento.mensaje.length > 0) && (
                          <Typography
                            sx={{
                              color:
                                evento.iconoAccion === 'RECHAZO'
                                  ? `${theme.palette.error.main}`
                                  : theme.palette.text.primary,
                            }}
                          >
                            {evento.mensaje}
                          </Typography>
                        )}
                        <Typography sx={{ fontWeight: 220 }}>
                          {evento.fecha &&
                            obtenerFecha(
                              evento.fecha,
                              'D [de] MMMM [de] YYYY [a las] HH:mm'
                            )}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )
              }
            )}
          </Grid>
        </Grid>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        position: 'absolute',
        pr: { xs: 0, sm: 2 },
        bottom: 0,
        right: 0,
        width: xs || sm ? '100%' : 'auto',
      }}
    >
      <Collapse in={props.mostrar} timeout={300}>
        <Box sx={{ position: 'relative' }}>
          {/* #region acciones detalle seguimiento */}
          <Box
            sx={{
              borderRadius: '20px 20px 0px 0px',
              bgcolor: theme.palette.background.paper,
              borderTop: `1px solid  ${theme.palette.divider}`,
              borderRight: `1px solid  ${theme.palette.divider}`,
              borderLeft: `1px solid  ${theme.palette.divider}`,
              boxShadow: boxShadowCustom(theme),
              width: 'fit-content',
              ml: 'auto',
              p: '5px',
            }}
            onClick={props.cerrarDetalle}
          >
            <IconButton
              sx={{
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.getContrastText(
                  theme.palette.primary.main
                ),
                '&:hover': {
                  backgroundColor: theme.palette.text.secondary,
                },
              }}
            >
              <CloseOutlined color="inherit" />
            </IconButton>
          </Box>

          <Card
            sx={{
              borderRadius: '20px 0px 0px 0px',
              bgcolor: theme.palette.background.paper,
              border: `1px solid  ${theme.palette.divider}`,
              boxShadow: boxShadowCustom(theme),
              p: 1,
            }}
          >
            <Box
              sx={{
                maxHeight: '55vh',
                overflowY: 'auto',
                bgcolor: theme.palette.background.paper,
                minWidth: '100px',
                maxWidth: {
                  xs: '100%',
                  sm: '450px',
                  lg: '500px',
                  xl: '550px',
                },
              }}
            >
              {props.datosDocumentoExterno.length > 0 && (
                <Box
                  sx={{
                    overflow: 'auto',
                    borderRadius: '10px 10px 0px 0px',
                    backgroundColor: theme.palette.primary.main,
                    color: theme.palette.getContrastText(
                      theme.palette.primary.main
                    ),
                    alignItems: 'center',
                    display: 'flex',
                    p: '5px',
                    gap: 1,
                    flexWrap: 'nowrap',
                  }}
                >
                  <ForwardToInbox color="inherit" />
                  <Typography
                    sx={{
                      alignItems: 'center',
                      flexDirection: 'row',
                    }}
                    color={theme.palette.getContrastText(
                      theme.palette.primary.main
                    )}
                    noWrap
                  >
                    {`Envió a: ${props.datosDocumentoExterno[0].nombreEntidad}`}
                  </Typography>
                </Box>
              )}
              <Grid
                container
                justifyContent={'center'}
                sx={{
                  border: `1px solid  ${theme.palette.primary.main}`,
                  alignItems: 'center',
                  overflow: 'hidden',
                }}
              >
                <Grid container justifyContent={'center'}>
                  {/* #region Eventos */}
                  <Grid item xs={11}>
                    <EventosEnvioDocumentos
                      eventos={props.datosDocumentoExterno || []}
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Box>
          </Card>
        </Box>
      </Collapse>
    </Box>
  )
}

export default CardDetalleDocumentoExterno
