import { Box, Grid, useTheme } from '@mui/material'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import {
  AccionItem,
  EstadoHojaRuta,
  HojaRutaCRUDType,
} from '@/types/hojaRutaTypes'
import {
  AccessTime,
  LabelImportantOutlined,
  Person2,
  TaskAltOutlined,
} from '@mui/icons-material'

import * as React from 'react'
import Typography from '@mui/material/Typography'
import Image from 'next/image'
import { Constantes } from '@/config/Constantes'
import StyleCards from './StyleCards'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'

type Props = {
  solicitud: HojaRutaCRUDType
  acciones: Array<AccionItem>
}

export const CardSolicitudCiudadano = ({ solicitud, acciones }: Props) => {
  const { renderEtiquetas } = StyleCards()
  const theme = useTheme()

  const accionRevisarSolicitud = () => {
    const accionRevisar = acciones.find((accion) => accion.name === 'revisar')
    if (accionRevisar && accionRevisar.onClick) {
      accionRevisar.onClick()
    }
  }

  return (
    <Grid
      container
      sx={{
        padding: '5px',
        minHeight: 150,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden', // no es necesario pero es para prevenir
      }}
    >
      <Grid
        container
        sx={{
          display: 'flex',
          flexDirection: 'row',
          p: '0px',
          m: '0px',
        }}
      >
        <Box
          sx={{
            color: theme.palette.primary.light,
            background: theme.palette.background.paper,
            pt: '2px',
            pb: '2px',
            pl: '5px',
            borderTopLeftRadius: '5px',
            borderTopRightRadius: '20px 5px',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            //border: '2px solid #ff00ff',
            width: '60%',
            fontWeight: 700,
          }}
        >
          <TooltipOverflow
            text={
              solicitud.cite === 'SIN CITE'
                ? 'SIN HOJA DE RUTA'
                : solicitud.cite
            }
            fontSize={'12px'}
            placement={'top'}
            cortarPalabra={true}
            mostrarIcono={false}
          />
        </Box>

        <Box
          sx={{
            background: theme.palette.background.paper,
            color: 'white',
            //maxWidth: '20%',
            minWidth: '30px',
            mt: '3px',
            ml: '-1px',
            pb: '10px',
            mb: '-5px',
            mr: '10px',
            clipPath: 'polygon(0 0, 0 0, 100% 100%, 80% 100%, 0% 100%)',
          }}
        ></Box>
      </Grid>

      <Grid
        container
        sx={{
          p: '5px',
          position: 'relative',
          borderRadius: '0px 15px 15px 15px',
          backgroundColor: theme.palette.background.paper,
          boxShadow: '5px 5px 5px rgba(0, 0, 0, 0.2)',
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={accionRevisarSolicitud}
      >
        <Grid
          container
          sx={{
            p: '0px',
            borderRadius: '10px',
            alignItems: 'center',
            flexGrow: 1,
          }}
        >
          <Box
            overflow={'hidden'}
            sx={{
              mr: '5px',
              mt: '5px',
              ml: '5px',
              width: '20%',
            }}
          >
            <Image
              src={`${Constantes.sitePath}/img/logoDoc.png`}
              alt={'Londra'}
              width="70"
              height="70"
              style={{ maxWidth: '100%', height: 'auto', objectFit: 'contain' }}
              priority
            />
          </Box>
          <Box
            sx={{
              flexGrow: 1,
              width: '40%',
            }}
          >
            {solicitud.estado !== EstadoHojaRuta.CERRADO ? (
              <Box>
                {renderEtiquetas(
                  LabelImportantOutlined,
                  'Asunto',
                  solicitud.asunto
                )}

                {solicitud.fechaSolicitud &&
                  renderEtiquetas(
                    AccessTime,
                    'Fecha envío',
                    solicitud.fechaSolicitud
                  )}
              </Box>
            ) : (
              <Box>
                {renderEtiquetas(
                  LabelImportantOutlined,
                  'Asunto',
                  solicitud.asunto
                )}

                {solicitud.cerradoPor?.fecha &&
                  renderEtiquetas(
                    AccessTime,
                    'Fecha atención',
                    solicitud.cerradoPor?.fecha || ''
                  )}
              </Box>
            )}
          </Box>
        </Grid>

        <Grid
          container
          sx={{
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
          }}
        >
          {solicitud.estado !== EstadoHojaRuta.CERRADO ? (
            <TooltipCustom
              title={
                <Box pl={1}>
                  <li>Ciudadano Digital</li>
                  <li>
                    {solicitud.tipo === 'Entidad Privada'
                      ? 'Privada/Otro'
                      : solicitud.tipo}
                  </li>
                </Box>
              }
              placement={'right'}
              closeDelayDispositivoTactil={3000}
            >
              <Person2
                sx={{
                  color: theme.palette.primary.dark,
                  fontSize: '16px',
                  ml: '5px',
                }}
                onClick={(event) => {
                  event.stopPropagation()
                }}
              />
            </TooltipCustom>
          ) : (
            <Typography fontSize={'11px'} color={'primary.light'} noWrap>
              <TaskAltOutlined
                sx={{ fontSize: '14px', mb: '-3px', mr: '5px' }}
              />
              Atendido
            </Typography>
          )}

          {solicitud.estado !== EstadoHojaRuta.ANULADO && (
            <Box
              ml="auto"
              mb={-1}
              mt={-1}
              onClick={(event) => {
                event.stopPropagation()
              }}
            >
              {acciones.map((accion, accionIndex) => {
                return (
                  <IconoTooltip
                    sx={{ fontSize: '1.2rem' }}
                    key={accionIndex}
                    titulo={accion.label}
                    icono={accion.icono}
                    accion={accion.onClick}
                    name={accion.name}
                    id={`accion_${accion.name}_${accionIndex}`}
                  />
                )
              })}
            </Box>
          )}
        </Grid>
      </Grid>
    </Grid>
  )
}
