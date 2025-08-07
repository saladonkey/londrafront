import {
  Box,
  Collapse,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { DatosAprobacionDocumento } from '../types/dato-documento-aprobado.dto'
import { ValidezLegal } from '@/app/admin/(configuracion)/tipos-documento/constants'
import { Icono } from '@/components/Icono'
import { useState } from 'react'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { obtenerFecha } from '@/utils/fechas'

type Props = {
  data: DatosAprobacionDocumento
}

export const PanelValidacionDocumento = ({ data }: Props) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [expandidoDetalle, setExpandidoDetalle] = useState<
    {
      id: string
      estado: boolean
    }[]
  >([])

  const renderEtiqueta = (label: string, texto: string) => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: {
          xs: 'column',
          sm: 'initial',
        },
      }}
    >
      <Typography variant="subtitle2">{label}:</Typography>
      <Typography marginLeft={xs ? '20px' : 'auto'}>{texto}</Typography>
    </Box>
  )

  const actualizarExpandidoDetalle = (id: string) => {
    const nuevoDato = { id: id, estado: true }
    setExpandidoDetalle((prevExpandidoDetalle) => {
      const index = prevExpandidoDetalle.findIndex(
        (detalle) => detalle.id === nuevoDato.id
      )

      if (index !== -1) {
        // Si el ID ya existe, cambiamos el estado
        return prevExpandidoDetalle.map((detalle, i) =>
          i === index ? { ...detalle, estado: !detalle.estado } : detalle
        )
      } else {
        // Si el ID no existe, agregamos el nuevo dato
        return [...prevExpandidoDetalle, nuevoDato]
      }
    })
  }

  const buscarEstadoPorId = (id: string): boolean => {
    const detalle = expandidoDetalle.find((detalle) => detalle.id === id)
    return detalle ? detalle.estado : false
  }

  return (
    <Box
      sx={{
        overflow: 'auto',
        minHeight: '50px',
        maxHeight: '100%',
      }}
    >
      <TituloTabla
        minHeight={'auto'}
        tituloSecundario={`Este documento fue ${data.validezLegal === ValidezLegal.CIUDADANIA_DIGITAL ? 'aprobado' : 'firmado'} por:`}
        //variant={'disabled'}
      />
      <Box
        sx={{
          mb: 2,
          width: '100%',
          bgcolor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: '0px 0px 10px 10px',
        }}
      >
        {data.datosVerificacion.length > 0 &&
          data.datosVerificacion.map((item, index) => (
            <Box key={index}>
              <Box
                sx={{
                  borderTop: `1px solid ${theme.palette.divider}`,
                  width: '100%',
                  p: 1,
                  display: 'flex',
                  flexDirection: 'column',
                }}
                onClick={() => actualizarExpandidoDetalle(`id-${index}`)}
              >
                {item.nombreCompleto ? (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box
                      sx={{
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '35px',
                      }}
                    >
                      <Icono fontSize={'medium'}>person</Icono>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignContent: 'start',
                      }}
                    >
                      <Typography
                        variant="subtitle2"
                        sx={{
                          color: 'primary',
                        }}
                      >
                        {item.nombreCompleto}
                      </Typography>
                      <Typography variant="caption">{item.cargo}</Typography>
                    </Box>
                    <Box
                      sx={{
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        // width: '35px',
                        ml: 'auto',
                      }}
                    >
                      <IconoTooltip
                        titulo={
                          item.validezLegal === ValidezLegal.CIUDADANIA_DIGITAL
                            ? 'Aprobado'
                            : 'Firmado'
                        }
                        icono={'fingerprint'}
                        name={'fingerprint'}
                        id={'fingerprint'}
                        color="success"
                        fontSize="small"
                      />
                      <IconoTooltip
                        titulo={
                          !buscarEstadoPorId(`id-${index}`)
                            ? 'ocultar detalle'
                            : 'mostrar detalle'
                        }
                        icono={
                          !buscarEstadoPorId(`id-${index}`)
                            ? 'expand_more'
                            : 'expand_less'
                        }
                        name={'fingerprint'}
                        id={'fingerprint'}
                        color={'inherit'}
                        fontSize="small"
                      />
                    </Box>
                  </Box>
                ) : (
                  <Typography>(Pendiente aprobación)</Typography>
                )}

                <Collapse in={!buscarEstadoPorId(`id-${index}`)}>
                  <Box sx={{ pt: 1, px: 1, width: '100%' }}>
                    {item.tipoDocumento &&
                      renderEtiqueta('Tipo de documento', item.tipoDocumento)}
                    {item.nroDocumento &&
                      renderEtiqueta('Numero de documento', item.nroDocumento)}
                    {item.fechaAprobacion &&
                      renderEtiqueta(
                        `Fecha y hora de ${item.validezLegal === ValidezLegal.CIUDADANIA_DIGITAL ? 'aprobación' : 'firma'}`,
                        obtenerFecha(item.fechaAprobacion, 'DD/MM/YYYY')
                      )}
                    {data.validezLegal &&
                      renderEtiqueta(
                        'Validez legal',
                        data.validezLegal === ValidezLegal.CIUDADANIA_DIGITAL
                          ? 'CIUDADANÍA DIGITAL'
                          : 'FIRMA DIGITAL'
                      )}
                  </Box>
                </Collapse>
              </Box>
            </Box>
          ))}
      </Box>
    </Box>
  )
}
