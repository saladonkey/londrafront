import React, { CSSProperties } from 'react'
import IconButton from '@mui/material/IconButton'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import {
  Bookmark,
  LockOutlined,
  North,
  TimelineOutlined,
  Visibility,
} from '@mui/icons-material'

import { Card, Collapse, Link, useTheme } from '@mui/material'
import { Icono } from '@/components/Icono'
import {
  eventoItem,
  itemSeguimientoHojaRuta,
} from '@/types/seguimientoHojaRutaType'
import { obtenerFecha } from '@/utils/fechas'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { boxShadowCustom } from '@/components/botones/BotonCardConEstilo'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'
import dayjs from 'dayjs'

interface CardDetalleHojaRutaProps {
  mostrarDetalle: boolean
  cerrarDetalle: () => void
  itemDetalle: itemSeguimientoHojaRuta | undefined
  colorDetalle: string
  reverse?: boolean
  abrirSlideFlujoDocumento?: (idDocumento: string, cite: string) => void
}

const CardDetalleHojaRuta = ({
  mostrarDetalle,
  cerrarDetalle,
  itemDetalle,
  colorDetalle,
  reverse = true,
  abrirSlideFlujoDocumento,
}: CardDetalleHojaRutaProps) => {
  const theme = useTheme()
  const getIconoAccion = (accion: string) => {
    switch (accion) {
      case 'CREO':
        return 'create_new_folder'
      case 'CERRO':
        return 'lock'
      case 'SE_AGRUPO':
        return 'lock'
      case 'RECEPCIONO':
        return 'move_to_inbox'
      case 'DERIVO':
        return 'redo'
      case 'DERIVO_CON_COPIAS':
        return 'share'
      case 'AGRUPO':
        return 'link'
      default:
        return 'check'
    }
  }
  function formatearAccion(texto: string) {
    if (!texto) return ''
    return (
      texto.replace(/_/g, ' ').charAt(0).toUpperCase() +
      texto.slice(1).toLowerCase()
    )
  }

  const CustomTimeline = ({ eventos }: { eventos: eventoItem[] }) => {
    //ordenamos por la fecha (ascendente y descendente)
    const compararFechas = (eventoA: eventoItem, eventoB: eventoItem) => {
      if (!eventoA.fecha || !eventoB.fecha) return 0
      const fechaA = dayjs(eventoA.fecha)
      const fechaB = dayjs(eventoB.fecha)
      return reverse ? fechaA.diff(fechaB) : fechaB.diff(fechaA)
    }
    eventos.sort(compararFechas)
    return (
      <Grid
        container
        sx={{
          display: 'flex',
          alignItems: 'center',
          alignContent: 'center',
        }}
      >
        <Box sx={{ position: 'absolute', left: 'auto', right: '20px' }}>
          <North
            sx={{
              fontSize: '40px',
              color: colorDetalle,
              transform: reverse ? 'rotate(180deg)' : 'rotate(0deg)',
              filter: 'opacity(0.5)',
            }}
          />
        </Box>

        {eventos.map((evento: eventoItem, index: number) => (
          <Grid key={index} container p={'0px'} sx={{ flexWrap: 'nowrap' }}>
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
                  background: colorDetalle,
                  borderRadius: '50%',
                  mr: '5px',
                  ml: '5px',
                  zIndex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  alignContent: 'center',
                }}
              >
                <Icono sx={{ color: '#fff', m: '3px' }}>
                  {getIconoAccion(evento?.accion)}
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
                  borderLeft: `4px solid ${colorDetalle}`,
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
                pt: '2px',
                pb: '2px',
              }}
            >
              <Typography
                sx={{
                  lineHeight: '1.2',
                  mt: '3px',
                  fontWeight: 550,
                  ml: '5px',
                }}
              >
                {evento.mensaje
                  ? evento.mensaje
                  : formatearAccion(evento?.accion) +
                    (evento?.nombre ? ` a ` : '')}
              </Typography>
              <Box pl="8px">
                <Typography
                  sx={{ lineHeight: '1.2', ml: '5px', fontWeight: 500 }}
                >
                  {evento?.nombre ? `${evento.nombre}` : ''}
                </Typography>
                {evento.titulo && (
                  <Typography sx={{ lineHeight: '1.2', ml: '5px' }}>
                    {evento.titulo}
                  </Typography>
                )}
                <Typography sx={{ lineHeight: '1.2', ml: '5px' }}>
                  {evento.fecha &&
                    obtenerFecha(
                      evento.fecha,
                      'D [de] MMMM [de] YYYY [a las] HH:mm'
                    )}
                </Typography>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>
    )
  }

  const estadoStyles = (): CSSProperties => ({
    background: colorDetalle,
    width: '150px',
    transform: 'rotate(-45deg)',
    textAlign: 'center',
    marginRight: '-40px',
    marginBottom: '15px',
    display: 'flex',
    paddingLeft: '11px',
    flexDirection: 'row',
    fontFamily: 'system-ui, serif',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    letterSpacing: '1px',
    border: '1px solid white',
  })
  return (
    <Box
      sx={{
        position: 'absolute',
        pr: { xs: 0, sm: 2 },
        bottom: 0,
        right: 0,
      }}
    >
      <Collapse in={mostrarDetalle} timeout={300}>
        <Box sx={{ position: 'relative', p: '10px 10px 0px 10px' }}>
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
            onClick={cerrarDetalle}
          >
            <IconButton
              sx={{
                backgroundColor: colorDetalle,
                color: '#ffffff',
                '&:hover': {
                  backgroundColor: theme.palette.text.secondary,
                },
              }}
            >
              <CloseOutlined />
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
            {itemDetalle && colorDetalle ? (
              <Box
                sx={{
                  maxHeight: '500px',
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
                <Box
                  sx={{
                    overflow: 'auto',
                    borderRadius: '10px 10px 0px 0px',
                    backgroundColor: colorDetalle,
                    color: '#ffffff',
                    alignItems: 'center',
                    display: 'flex',
                    p: '5px',
                    flexWrap: 'nowrap',
                  }}
                >
                  <Bookmark />
                  <Typography
                    sx={{
                      alignItems: 'center',
                      flexDirection: 'row',
                      mr: '5px',
                    }}
                    noWrap
                  >
                    {itemDetalle?.hojaRuta?.cite}
                  </Typography>
                  <Typography ml={'auto'} mr={2} noWrap>
                    {itemDetalle?.hojaRuta?.tipo}
                  </Typography>
                </Box>

                <Grid
                  container
                  justifyContent={'center'}
                  sx={{
                    border: `1px solid  ${colorDetalle}`,
                    alignItems: 'center',
                    overflow: 'hidden',
                  }}
                >
                  <Grid
                    container
                    justifyContent={'center'}
                    p={'10px'}
                    sx={{ flexWrap: 'nowrap' }}
                  >
                    <Box>
                      <UsuarioCustomV2
                        tipoIcono={itemDetalle.tipoParticipante}
                        titulo={itemDetalle.nombre}
                        titulo2={itemDetalle.titulo}
                        genero={itemDetalle.genero || undefined}
                        id={itemDetalle.id || 'src-foto'}
                        srcFotoPerfil={itemDetalle.srcFoto}
                      />
                    </Box>
                  </Grid>

                  {itemDetalle.hojaRuta.citeHojaRutaPadre && (
                    <Box>
                      COPIA DE: {itemDetalle.hojaRuta.citeHojaRutaPadre}
                    </Box>
                  )}

                  <Grid container justifyContent={'center'}>
                    {itemDetalle.proveido && itemDetalle.proveido != '-' && (
                      <Grid container>
                        <Grid
                          item
                          xs={4}
                          pl={'5px'}
                          pr={{ xs: '0px', sm: '20px', md: '30px' }}
                          mb={'2px'}
                          textAlign={{ xs: 'left', sm: 'right' }}
                          sx={{ maxWidth: '100%' }}
                        >
                          <Typography fontWeight={'450'} noWrap>
                            Proveído:
                          </Typography>
                        </Grid>
                        <Grid item xs={8} sx={{ width: '100%' }} pr={'5px'}>
                          <Typography sx={{ maxWidth: '100%' }}>
                            {itemDetalle.proveido}
                          </Typography>
                        </Grid>
                      </Grid>
                    )}

                    {/* Eventos */}
                    <Grid
                      item
                      xs={11}
                      sx={{
                        borderTop: `2px solid ${colorDetalle}`,
                        p: '5px',
                      }}
                    >
                      <CustomTimeline eventos={itemDetalle?.eventos || []} />
                    </Grid>

                    {/* Documentos */}
                    {itemDetalle.documentos.length > 0 && (
                      <Grid container p={'0px 10px 10px 10px'}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            width: '100%',
                          }}
                        >
                          <Typography
                            sx={{
                              whiteSpace: 'nowrap',
                              color: colorDetalle,
                            }}
                          >
                            Documentos
                          </Typography>
                          <Box
                            sx={{
                              width: '100%',
                              borderBottom: `2px solid ${colorDetalle}`,
                              ml: '10px',
                            }}
                          />
                        </Box>
                        {itemDetalle?.documentos.map(
                          (doc: any, index: number) => (
                            <Grid
                              container
                              key={`documentoHR-${index}`}
                              alignItems={'center'}
                              p={'3px 0px 3px 0px'}
                            >
                              {doc?.cite && (
                                <Box
                                  //variant={'outlined'}
                                  //size={'small'}
                                  sx={{
                                    p: '3px 3px 3px 3px',
                                    //m: '3px',
                                    width: '100%',
                                    display: 'flex',
                                    border: `1px solid ${colorDetalle}`,
                                    borderRadius: '10px',
                                  }}
                                >
                                  <Typography noWrap> {doc.cite}</Typography>
                                  <Box
                                    sx={{
                                      ml: 'auto',
                                      display: 'flex',
                                      alignItems: 'center',
                                    }}
                                  >
                                    <Link
                                      href={`/admin/documentos/${doc?.id}`}
                                      target={'_blank'}
                                      sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                      }}
                                    >
                                      <TooltipCustom title={'Observar'}>
                                        <Visibility
                                          sx={{ color: colorDetalle }}
                                        />
                                      </TooltipCustom>
                                    </Link>
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        cursor: 'pointer',
                                        ml: '5px',
                                      }}
                                      onClick={() => {
                                        if (
                                          abrirSlideFlujoDocumento &&
                                          doc?.id
                                        ) {
                                          abrirSlideFlujoDocumento(
                                            doc.id,
                                            doc.cite
                                          )
                                        } else {
                                          window.location.href = `/admin/documentos/${doc?.id}/seguimiento`
                                        }
                                      }}
                                    >
                                      <TooltipCustom title={'Seguimiento'}>
                                        <TimelineOutlined
                                          sx={{ color: colorDetalle }}
                                        />
                                      </TooltipCustom>
                                    </Box>
                                  </Box>
                                </Box>
                              )}
                            </Grid>
                          )
                        )}
                      </Grid>
                    )}

                    {itemDetalle?.estado === 'CERRADO' && (
                      <Grid container justifyContent={'end'} sx={{ mt: 2 }}>
                        <LockOutlined
                          sx={{
                            mr: 'auto',
                            ml: '10px',
                            fontSize: '30px',
                            color: colorDetalle,
                          }}
                        />
                        <div style={estadoStyles()}>CERRADO</div>
                      </Grid>
                    )}

                    {itemDetalle?.estado === 'UNIÓ' && (
                      <Grid container justifyContent={'end'} sx={{ mt: 2 }}>
                        <div style={estadoStyles()}>UNIÓ</div>
                      </Grid>
                    )}
                  </Grid>
                </Grid>
              </Box>
            ) : (
              <Typography width={'100%'} textAlign={'center'}>
                Cargando...{' '}
              </Typography>
            )}
          </Card>
        </Box>
      </Collapse>
    </Box>
  )
}

export default CardDetalleHojaRuta
