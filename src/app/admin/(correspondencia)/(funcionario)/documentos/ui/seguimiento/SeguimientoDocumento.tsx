import Timeline from '@mui/lab/Timeline'
import TimelineConnector from '@mui/lab/TimelineConnector'
import TimelineContent from '@mui/lab/TimelineContent'
import TimelineDot from '@mui/lab/TimelineDot'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import {
  Box,
  Card,
  Collapse,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  CardSeguimientoDocumento,
  ItemSeguimientoType,
} from './CardSeguimientoDocumento'
import { Icono } from '@/components/Icono'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { useState } from 'react'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import 'dayjs/locale/es'
import { EstadoDocumento } from '@/app/admin/(configuracion)/tipos-documento/constants'
import { obtenerFecha } from '@/utils/fechas'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'
import Image from 'next/image'
import { Constantes } from '@/config/Constantes'
import CardDetalleDocumentoExterno from './SeguimientoDocumentoExterno'
import {
  ItemDatosSeguimientoDocExternoType,
  SeguimientoDocumentoType,
  SeguimientoParticipanteType,
} from '@/types/seguimientoDocumentoTypes'

export interface SeguimientoSolicitudProps {
  seguimientoData: ItemSeguimientoType[]
  documento: SeguimientoDocumentoType
  seguimientoDocExterno: ItemDatosSeguimientoDocExternoType[]
  participantesDocumento: SeguimientoParticipanteType[]
  bgColorFondo?: string
  bgColorCard?: string
  tieneBotonVolver?: boolean
}

export const SeguimientoDocumento = ({
  seguimientoData,
  documento,
  participantesDocumento,
  bgColorFondo,
  bgColorCard,
  seguimientoDocExterno,
  tieneBotonVolver = false,
}: SeguimientoSolicitudProps) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))

  const [mostrarSeguimientoExterno, setMostrarSeguimientoExterno] =
    useState<boolean>(false)

  const [menuExpandido, setMenuExpandido] = useState(
    seguimientoData.length <= 1
  )

  const handleMenuExpandido = () => {
    setMenuExpandido(!menuExpandido)
  }

  return (
    <>
      {participantesDocumento.length > 0 && (
        <Card
          sx={{
            position: 'absolute',
            borderRadius: '10px 10px 10px 10px',
            zIndex: 2,
            m: 1,
            mt: 0,
            right: tieneBotonVolver ? 0 : undefined,
            marginTop: 1,
            ...((xs || sm) && { ml: 7 }),
          }}
          elevation={2}
        >
          <Card
            sx={{
              paddingLeft: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderRadius: menuExpandido
                ? '10px 10px 0px 0px'
                : '10px 10px 10px 10px',
              cursor: 'pointer',
              bgcolor: 'background.paper',
              borderTop: `solid ${theme.palette.divider} 1px`,
              borderRight: `solid ${theme.palette.divider} 1px`,
              borderLeft: `solid ${theme.palette.divider} 1px`,
              borderBottom: !menuExpandido
                ? `solid ${theme.palette.divider} 1px`
                : {},
            }}
            onClick={handleMenuExpandido}
          >
            <span>Estado de aprobación y firmas</span>
            <IconoTooltip
              accion={handleMenuExpandido}
              titulo={menuExpandido ? 'Contraer' : 'Expandir '}
              icono={
                menuExpandido ? 'keyboard_arrow_up' : 'keyboard_arrow_down'
              }
              name="btn-expandir-acciones"
              id="btn-expandir-acciones"
              placement="right"
              color="inherit"
            />
          </Card>
          <Box
            display={'flex'}
            flexDirection={'column'}
            sx={{
              backgroundColor: menuExpandido
                ? theme.palette.background.default
                : '',
              transition: 'all .25s ease-in-out',
              overflow: 'hidden',
            }}
          >
            <Card
              sx={{
                background: theme.palette.background.paper,
                borderRadius: '0px 0px 10px 10px',
                borderRight: menuExpandido
                  ? `solid ${theme.palette.divider} 1px`
                  : undefined,
                borderLeft: menuExpandido
                  ? `solid ${theme.palette.divider} 1px`
                  : undefined,
                borderBottom: menuExpandido
                  ? `solid ${theme.palette.divider} 1px`
                  : undefined,
                overflow: 'hidden',
                overflowY: 'auto',
                marginRight: 10,
                width: '100%',
              }}
            >
              <Collapse in={menuExpandido} timeout={200}>
                <Box
                  sx={{
                    maxHeight: '350px',
                  }}
                >
                  {participantesDocumento.map((participante, index) => {
                    const renderEstado = () => (
                      <Box
                        sx={{
                          marginLeft: 'auto',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <TooltipCustom
                          title={
                            <Typography variant="body2">
                              {participante.estado === 'PENDIENTE'
                                ? `Pendiente de ${
                                    documento.validezLegal ===
                                    'CIUDADANIA_DIGITAL'
                                      ? 'Aprobación con ciudadanía'
                                      : 'Firma'
                                  }`
                                : `Documento ${
                                    documento.validezLegal ===
                                    'CIUDADANIA_DIGITAL'
                                      ? 'aprobado con ciudadanía'
                                      : 'firmado'
                                  } ${obtenerFecha(
                                    participante.fechaFirmaAprobacion,
                                    'D [de] MMMM [de] YYYY [a las] HH:mm'
                                  )}`}
                            </Typography>
                          }
                          placement="top"
                          closeDelayDispositivoTactil={3000}
                        >
                          <Box mr={1}>
                            {participante.estado === 'PENDIENTE' ? (
                              <Icono color="error">pending_actions</Icono>
                            ) : (
                              <Icono color="success">
                                {documento.validezLegal === 'CIUDADANIA_DIGITAL'
                                  ? 'fingerprint'
                                  : 'done_all'}
                              </Icono>
                            )}
                          </Box>
                        </TooltipCustom>
                      </Box>
                    )
                    return (
                      <Grid
                        key={`participante-${participante.id}-${index}`}
                        item
                        xs={12}
                        sm={12}
                        md={12}
                        pb={1}
                        pt={1}
                        sx={{ borderTop: `1px solid ${theme.palette.divider}` }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            pl: 1,
                          }}
                        >
                          <UsuarioCustomV2
                            srcFotoPerfil={participante.srcFoto}
                            variantTitulo={'subtitle2'}
                            titulo={participante.nombre}
                            titulo2={participante.titulo || ''}
                            genero={participante.genero}
                            tituloReact={renderEstado()}
                            id={participante.id}
                          />
                        </Box>
                      </Grid>
                    )
                  })}
                </Box>
              </Collapse>
            </Card>
          </Box>
        </Card>
      )}
      <Box
        sx={{
          overflow: 'auto',
          width: '100%',
          height: '100%',
          background: bgColorFondo,
          alignContent: 'center',
        }}
      >
        <Timeline
          position={xs ? 'right' : 'alternate'}
          sx={{
            marginLeft: xs ? '-13vw' : '0px',
            marginTop: participantesDocumento.length > 0 ? 6 : 0,
            mb: 5,
          }}
        >
          {seguimientoData.map((itemSeguimiento, index: number) => {
            const esUltimo = index === 0
            const estadosFinalesDocumento = [
              EstadoDocumento.ANULADO,
              EstadoDocumento.FIRMADO,
              EstadoDocumento.REVISADO,
            ]
            return (
              <TimelineItem key={index}>
                <TimelineSeparator>
                  {index >= 0 &&
                    !estadosFinalesDocumento.includes(documento.estado) && (
                      <TimelineConnector
                        sx={{ backgroundColor: theme.palette.divider }}
                      />
                    )}
                  <TimelineDot
                    variant="filled"
                    sx={{
                      backgroundColor: itemSeguimiento.color,
                      color: theme.palette.getContrastText(
                        theme.palette.grey[700]
                      ),
                    }}
                  >
                    <Icono color="inherit">{itemSeguimiento.icono}</Icono>
                  </TimelineDot>
                  {index !== seguimientoData.length - 1 && (
                    <TimelineConnector
                      sx={{ backgroundColor: theme.palette.divider }}
                    />
                  )}
                </TimelineSeparator>
                <TimelineContent>
                  <Box
                    width={'100%'}
                    display={'flex'}
                    justifyContent={index % 2 === 0 ? 'left' : 'right'}
                  >
                    <CardSeguimientoDocumento
                      item={itemSeguimiento}
                      esUltimo={esUltimo}
                      bgColorCard={bgColorCard}
                    />
                  </Box>
                </TimelineContent>
              </TimelineItem>
            )
          })}
        </Timeline>
      </Box>

      {isDesktop || ((xs || sm) && !mostrarSeguimientoExterno) ? (
        <Box
          overflow={'hidden'}
          sx={{
            position: 'absolute',
            borderRadius: '10px',
            zIndex: 2,
            m: xs || sm ? undefined : 1,
            bottom: 0,
            mb: 1,
            left: 0,
            filter:
              theme.palette.mode === 'dark' ? 'contrast(5%)' : 'opacity(0.2)',
          }}
        >
          <Image
            src={`${Constantes.sitePath}/img/arrow.png`}
            alt={'Londra'}
            width="40"
            height="60"
            priority
            style={{
              transform: 'rotate(180deg)',
              marginLeft: xs || sm ? undefined : '0.5rem',
            }}
          />
          {!(xs || sm) && (
            <Typography
              variant="body2"
              textAlign={'center'}
              color={theme.palette.text.primary}
            >
              Dirección
              <br />
              del flujo
            </Typography>
          )}
        </Box>
      ) : null}

      {seguimientoDocExterno.length > 0 && !mostrarSeguimientoExterno && (
        <Box
          sx={{
            position: 'absolute',
            borderRadius: '10px 10px 10px 10px',
            zIndex: 2,
            mb: 1,
            m: 1,
            right: 0,
            bottom: 0,
          }}
        >
          <Card
            sx={{
              background: theme.palette.background.paper,
              borderRadius: '10px 10px 10px 10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderRight: `solid ${theme.palette.divider} 1px`,
              borderLeft: `solid ${theme.palette.divider} 1px`,
              borderBottom: `solid ${theme.palette.divider} 1px`,
              borderTop: `solid ${theme.palette.divider} 1px`,
              p: 1,
              gap: 1,
            }}
            onClick={() => setMostrarSeguimientoExterno(true)}
          >
            <Icono fontSize={xs || sm ? 'large' : 'small'} color="primary">
              timeline
            </Icono>
            {!(xs || sm) && (
              <Typography variant="body1" color="primary">
                Seguimiento externo
              </Typography>
            )}
          </Card>
        </Box>
      )}

      {mostrarSeguimientoExterno && (
        <CardDetalleDocumentoExterno
          cerrarDetalle={() => setMostrarSeguimientoExterno(false)}
          mostrar={mostrarSeguimientoExterno}
          datosDocumentoExterno={seguimientoDocExterno}
        />
      )}
    </>
  )
}
