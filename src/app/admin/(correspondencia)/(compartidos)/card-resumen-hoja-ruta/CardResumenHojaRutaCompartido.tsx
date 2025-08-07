import { Icono } from '@/components/Icono'
import {
  Box,
  Card,
  Chip,
  Collapse,
  Divider,
  Grid,
  Typography,
  useTheme,
} from '@mui/material'
import { useEffect, useRef } from 'react'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { removeUnderscore } from '@/utils'
import { useEstado } from '@/hooks/useEstado'
import { AccionItem, EstadoHojaRuta, HojaRutaInfo } from '@/types/hojaRutaTypes'
import 'dayjs/locale/es'
import { useAuth } from '@/context/AuthProvider'
import { imprimir } from '@/utils/imprimir'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import {
  AsignarEtiquetaRef,
  FormAsignarEtiqueta,
} from '../../(funcionario)/hojas-ruta/ui/FormAsignarEtiqueta'
import { obtenerFecha } from '@/utils/fechas'
import { EtiquetaResponsiveGrid } from '@/components/etiquetaContenido/EtiquetaResponsiveGrid'
import { TiposOpcionesShow, useHojaRuta } from '@/context/HojaRutaProvider'

type Props = {
  datos: HojaRutaInfo
  mostrarVolverAtras?: boolean
  accionAbrirHojaRuta?: (id: string) => void
  esDoblePanel?: boolean
  mostrarTitulo?: boolean
}

const CardResumenHojaRutaCompartido = ({
  datos,
  mostrarVolverAtras,
  accionAbrirHojaRuta,
  esDoblePanel,
  mostrarTitulo,
}: Props) => {
  const { showOptions, setShowOptions } = useHojaRuta()
  const theme = useTheme()
  const { validacionCite } = useAuth()
  const asignarEtiquetaRef = useRef<AsignarEtiquetaRef>(null)
  const estadoHR = useEstado().getEstadoHojaRuta(datos.estado || '')

  const tipoHR = datos.cite.startsWith('HRD-')
    ? 'Hoja de ruta Externa Digital'
    : datos.cite.startsWith('HRF-')
      ? 'Hoja de ruta Externa Física'
      : 'Hoja de ruta'

  const armarAccionesHojaRuta = (datos: HojaRutaInfo) => {
    const acciones: AccionItem[] = []

    if (datos.esCopia) {
      acciones.push({
        tipoAccion: 'chip',
        name: 'copia',
        label: 'COPIA',
        chipColor: 'success',
      })
    }

    if (datos.estado === EstadoHojaRuta.NUEVO) {
      acciones.push({
        tipoAccion: 'chip',
        name: 'estado',
        label: removeUnderscore(datos.estado),
        chipColor: 'info',
      })
    }

    return acciones
  }
  useEffect(() => {
    if (!setShowOptions) return
    let actualizado: {
      [key: string]: boolean
    } = showOptions || {}
    actualizado[TiposOpcionesShow.expandidoDatosGenerales] = true
    if (datos.datosSolicitante) {
      actualizado[TiposOpcionesShow.expanderDatosRemitente] = true
    }
    if (datos.referencias && datos.referencias.length > 0)
      actualizado[TiposOpcionesShow.expandidoReferencias] = false

    if (datos.hojasRutaAgrupadas && datos.hojasRutaAgrupadas.length > 0)
      actualizado[TiposOpcionesShow.expandidoHRagrupadas] = false
    setShowOptions(actualizado)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datos, setShowOptions])

  const negarShowOptions = (tipo: string) => {
    if (!(showOptions && setShowOptions)) return
    const actualizado = {
      ...showOptions,
      [tipo]: !showOptions[tipo],
    }
    setShowOptions(actualizado)
  }
  return (
    <>
      {mostrarTitulo && (
        <TituloTabla
          variant="text"
          tituloPrincipal={`Bandeja hoja de ruta`}
          tituloSecundario={validacionCite(datos.cite)}
          acciones={armarAccionesHojaRuta(datos)}
          mostrarVolverAtras={mostrarVolverAtras}
        />
      )}
      <Card
        sx={{
          border: `solid ${theme.palette.divider} 1px`,
          mb: 2,
          width: '100%',
        }}
      >
        <Box width={'100%'}>
          <Grid
            container
            color={'primary'}
            sx={{
              cursor: 'pointer',
              p: 1,
              display: 'flex',
              alignItems: 'center',
            }}
            onClick={() =>
              negarShowOptions(TiposOpcionesShow.expandidoDatosGenerales)
            }
          >
            <Icono fontSize={'large'}>
              {showOptions?.[TiposOpcionesShow.expandidoDatosGenerales]
                ? 'expand_more'
                : 'expand_less'}
            </Icono>
            <Typography fontWeight={500} fontSize={'1rem'}>
              Datos generales
            </Typography>
            <Box ml="auto" display={'flex'}>
              {estadoHR.label && (
                <Box sx={{ color: theme.palette.grey[200] }} pl={1}>
                  <Chip
                    variant="filled"
                    size="small"
                    color={'default'}
                    label={estadoHR.label}
                  />
                </Box>
              )}
            </Box>
          </Grid>

          <Collapse
            in={showOptions?.[TiposOpcionesShow.expandidoDatosGenerales]}
          >
            <Grid container spacing={1} px={2} pb={1}>
              <EtiquetaResponsiveGrid
                dimensionXs={esDoblePanel}
                mostrar={datos.cite}
                texto={validacionCite(datos.cite)}
                label={tipoHR}
                p={0}
              />

              <EtiquetaResponsiveGrid
                dimensionXs={esDoblePanel}
                mostrar={datos.asunto}
                texto={datos.asunto}
                label={'Asunto'}
                p={0}
              />

              <EtiquetaResponsiveGrid
                dimensionXs={esDoblePanel}
                mostrar={datos.origenHojaRuta}
                texto={datos.origenHojaRuta}
                label={'Tipo'}
                p={0}
              />

              {datos.ventanillaRecepcion && (
                <>
                  <EtiquetaResponsiveGrid
                    dimensionXs={esDoblePanel}
                    mostrar={datos.ventanillaRecepcion.usuario}
                    texto={datos.ventanillaRecepcion.usuario}
                    textoSecundario={datos.ventanillaRecepcion.nombre}
                    label={'Recepcionado por'}
                    p={0}
                  />
                  <EtiquetaResponsiveGrid
                    dimensionXs={esDoblePanel}
                    mostrar={datos.ventanillaRecepcion.fecha}
                    texto={obtenerFecha(
                      datos.ventanillaRecepcion.fecha,
                      'D [de] MMMM [de] YYYY [a las] HH:mm'
                    )}
                    label={'Fecha y hora de recepción'}
                    p={0}
                  />
                </>
              )}

              {datos.hojaRutaAgrupadaEn && (
                <EtiquetaResponsiveGrid
                  dimensionXs={esDoblePanel}
                  mostrar={!!datos.hojaRutaAgrupadaEn}
                  label={'Fecha y hora de recepción'}
                  texto={datos.hojaRutaAgrupadaEn.cite}
                  textoSecundario={datos.hojaRutaAgrupadaEn.fechaAgrupacion}
                  p={0}
                />
              )}
            </Grid>
          </Collapse>

          {datos.datosSolicitante && (
            <>
              <Divider />

              <Grid
                container
                color={'primary'}
                sx={{
                  cursor: 'pointer',
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                }}
                onClick={() =>
                  negarShowOptions(TiposOpcionesShow.expanderDatosRemitente)
                }
              >
                <Icono fontSize={'large'}>
                  {showOptions?.[TiposOpcionesShow.expanderDatosRemitente]
                    ? 'expand_more'
                    : 'expand_less'}
                </Icono>
                <Typography fontWeight={500} fontSize={'1rem'}>
                  Datos del solicitante
                </Typography>
              </Grid>

              <Collapse
                in={showOptions?.[TiposOpcionesShow.expanderDatosRemitente]}
              >
                <Grid container spacing={1} px={2} pb={1}>
                  <EtiquetaResponsiveGrid
                    dimensionXs={esDoblePanel}
                    mostrar={datos.datosSolicitante.solicitante}
                    label={datos.datosSolicitante.solicitante}
                    texto={datos.datosSolicitante.nombrePersona}
                    textoSecundario={datos.datosSolicitante.titulo}
                    p={0}
                  />

                  <EtiquetaResponsiveGrid
                    dimensionXs={esDoblePanel}
                    mostrar={datos.datosSolicitante.tipoPersona}
                    label={'Tipo'}
                    texto={datos.datosSolicitante.tipoPersona}
                    p={0}
                  />

                  <EtiquetaResponsiveGrid
                    dimensionXs={esDoblePanel}
                    mostrar={datos.datosSolicitante.fechaCreacion}
                    label={'Fecha creación'}
                    texto={
                      datos.datosSolicitante.fechaCreacion &&
                      obtenerFecha(
                        datos.datosSolicitante.fechaCreacion,
                        'D [de] MMMM [de] YYYY [a las] HH:mm'
                      )
                    }
                    p={0}
                  />
                </Grid>
              </Collapse>
            </>
          )}

          {/* DATOS REFERENCIAS */}
          {datos.referencias && datos.referencias.length > 0 && (
            <>
              <Divider />
              <Grid
                container
                color={'primary'}
                sx={{
                  cursor: 'pointer',
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                }}
                onClick={() =>
                  negarShowOptions(TiposOpcionesShow.expandidoReferencias)
                }
              >
                <Icono fontSize={'large'}>
                  {showOptions?.[TiposOpcionesShow.expandidoReferencias]
                    ? 'expand_more'
                    : 'expand_less'}
                </Icono>
                <Typography fontWeight={500} fontSize={'1rem'}>
                  Referencias
                </Typography>
              </Grid>
              <Collapse
                in={showOptions?.[TiposOpcionesShow.expandidoReferencias]}
              >
                <Grid container p={'0px 10px 10px 10px'}>
                  {datos.referencias.map((ref, refIndex) => (
                    <Box
                      key={`Ref-${refIndex}`}
                      sx={{ borderRadio: 1, p: 0.5, maxWidth: '400px' }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          textAlign: 'left',
                          width: '100%',
                          border: `solid ${theme.palette.divider} 1px`,
                          borderRadius: 3,
                          p: 1,
                          textDecoration: 'none',
                        }}
                      >
                        <Box
                          sx={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            alignContent: 'center',
                          }}
                        >
                          <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                            {ref.cite}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Grid>
              </Collapse>
            </>
          )}

          {/* HOJAS RUTA AGRUPADAS */}
          {datos.hojasRutaAgrupadas && datos.hojasRutaAgrupadas.length > 0 && (
            <>
              <Divider />
              <Grid
                container
                color={'primary'}
                sx={{
                  cursor: 'pointer',
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                }}
                onClick={() =>
                  negarShowOptions(TiposOpcionesShow.expandidoHRagrupadas)
                }
              >
                <Icono fontSize={'large'}>
                  {showOptions?.[TiposOpcionesShow.expandidoHRagrupadas]
                    ? 'expand_more'
                    : 'expand_less'}
                </Icono>
                <Typography fontWeight={500} fontSize={'1rem'}>
                  Hojas de ruta agrupadas
                </Typography>
              </Grid>

              <Collapse
                in={showOptions?.[TiposOpcionesShow.expandidoHRagrupadas]}
              >
                <Grid container p={'0px 10px 10px 10px'}>
                  {datos.hojasRutaAgrupadas.map((hr, hrIndex) => (
                    <Box
                      key={`HR-agrupada-${hrIndex}`}
                      sx={{ borderRadio: 1, p: 0.5, maxWidth: '400px' }}
                    >
                      <TooltipCustom title={`Abrir hoja de ruta: ${hr.cite}`}>
                        <Box
                          onClick={() => {
                            imprimir('Accion Abrir hoja de ruta...')
                            if (accionAbrirHojaRuta) accionAbrirHojaRuta(hr.id)
                          }}
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            textAlign: 'left',
                            width: '100%',
                            border: `solid ${theme.palette.divider} 1px`,
                            borderRadius: 1,
                            p: 1,
                            cursor: 'pointer',
                            '&:hover': {
                              bgcolor: theme.palette.background.default,
                            },
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 450 }}
                          >
                            {hr.cite}
                          </Typography>
                          <Typography variant="subtitle2" color="textSecondary">
                            Agrupado el {hr.fechaAgrupacion}
                          </Typography>
                        </Box>
                      </TooltipCustom>
                    </Box>
                  ))}
                </Grid>
              </Collapse>
            </>
          )}
        </Box>
      </Card>
      <FormAsignarEtiqueta ref={asignarEtiquetaRef} />
    </>
  )
}

export default CardResumenHojaRutaCompartido
