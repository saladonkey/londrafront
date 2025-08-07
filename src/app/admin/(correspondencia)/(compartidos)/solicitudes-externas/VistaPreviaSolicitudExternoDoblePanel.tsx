'use client'

import {
  Box,
  Button,
  Card,
  CardActionArea,
  DialogActions,
  Divider,
  Grid,
  Skeleton,
  Stack,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import React, { useEffect, useRef, useState } from 'react'
import { Icono } from '@/components/Icono'
import TituloFormulario from '@/app/admin/(correspondencia)/(solicitudes-externas)/solicitudes/crear-solicitud/ui/titulo-formulario'
import { Constantes } from '@/config/Constantes'
import { useThemeContext } from '@/themes/ThemeRegistry'
import { SolicitudType } from '@/app/admin/(correspondencia)/(solicitudes-externas)/solicitudes/revisar/types/solicitudTypes'
import { delay, guardarCookie, InterpreteMensajes } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { useAlerts, useSession } from '@/hooks'
import { DropzoneFile } from '@/components/archivos/Dropzone'
import {
  EstadoSolicitud,
  LayoutDoblePanelV2,
} from '@/app/admin/(correspondencia)/(compartidos)'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { AlertCustom } from '@/components/alerts/AlertCustom'
import { FilePdfReactProps } from '@/components/preview/reactPdf/PdfReactType'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'

const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)

const ToolbarAcciones: React.FC<{
  loading: boolean
  idSolicitud: string
  setLoading: (loading: boolean) => void
  mostrarBtnContinuar: boolean
}> = ({ loading, idSolicitud, setLoading, mostrarBtnContinuar }) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const router = useRouter()
  const enviarSolicitudPeticion = async () => {
    try {
      setLoading(true)
      await delay(500)
      guardarCookie('idSolicitud', idSolicitud)
      guardarCookie('pathAprobarCD', `solicitudDeCiudadanoDigital`)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/solicitudes-ciudadano/${idSolicitud}/enviar`,
        tipo: 'GET',
      })
      imprimir(`respuesta de aprobacion CD: ${respuesta}`)
      if (respuesta.finalizado && respuesta.datos) {
        if (!respuesta.datos.link) {
          Alerta({
            mensaje: respuesta.datos.mensaje,
            variant: 'info',
            duracion: 5000,
          })
          await delay(5000)
          return router.push('/admin/solicitudes')
        }
        window.location.href = respuesta.datos.link
      }
    } catch (e) {
      imprimir('Error al enviar y aprobar', e)
      Alerta({
        mensaje: `${InterpreteMensajes(e) ?? 'Error al aprobar la solicitud'}`,
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <DialogActions
      sx={{
        justifyContent: 'flex-end',
      }}
    >
      {mostrarBtnContinuar && (
        <Button
          id="btn-guardar-stepper"
          type={'submit'}
          disabled={loading}
          variant="contained"
          startIcon={<Icono color="inherit">fast_forward</Icono>}
          onClick={() => {
            setLoading(true)
            enviarSolicitudPeticion().finally()
          }}
        >
          Aprobar y Enviar
        </Button>
      )}
    </DialogActions>
  )
}

const CardFilePreview = ({
  archivo,
  setMostrarPdf,
  idSeleccionado,
}: {
  archivo: DropzoneFile
  idSeleccionado?: string
  setMostrarPdf: () => void
}) => {
  const theme = useTheme()

  return (
    <CardActionArea
      component="span"
      onClick={() => {
        setMostrarPdf()
      }}
    >
      <Card
        elevation={4}
        variant={'outlined'}
        sx={{
          borderRadius: 3,
          p: 1,
          background:
            idSeleccionado && idSeleccionado === archivo.id
              ? alpha(theme.palette.primary.main, 0.15)
              : {},
        }}
      >
        <Stack
          direction="row"
          alignItems={'center'}
          justifyContent={'space-between'}
        >
          <Stack direction={'row'} spacing={1} alignItems={'center'}>
            <Icono
              fontSize="large"
              sx={{
                color:
                  idSeleccionado && idSeleccionado === archivo.id
                    ? 'primary'
                    : 'text.secondary',
              }}
            >
              picture_as_pdf
            </Icono>
            <Stack direction={'column'} sx={{ display: 'grid' }}>
              <Typography
                sx={{
                  width: '100%',
                  display: '-webkit-box',
                  overflow: 'hidden',
                  WebkitBoxOrient: 'vertical',
                  textOverflow: 'ellipsis',
                  WebkitLineClamp: `${1}`,
                }}
                variant="caption"
                color={
                  idSeleccionado && idSeleccionado === archivo.id
                    ? 'primary'
                    : 'text.secondary'
                }
              >
                {archivo.nombreOriginal}
              </Typography>
              <Typography variant="caption" color={'text.secondary'}>
                {(archivo.tamanioBytes / 1000 / 1000).toFixed(2)} Mb
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </Card>
    </CardActionArea>
  )
}

interface VistaPreviaSolicitudProps {
  rutaAtras: string
  idSolicitud: string
}

export const VistaPreviaSolicitudExternoDoblePanel = ({
  rutaAtras,
  idSolicitud,
}: VistaPreviaSolicitudProps) => {
  const dimensionPanelInicial: number[] = [30, 70]
  const [file, setFile] = useState<FilePdfReactProps | null>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const [dimensionPanel, setDimensionPanel] = useState<number[]>(
    dimensionPanelInicial
  )
  const { themeMode } = useThemeContext()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [loading, setLoading] = useState<boolean>(false)
  const [datosSolicitud, setDatosSolicitud] = useState<SolicitudType>()
  const [mostrarBtnContinuar, setMostrarBtnContinuar] = useState<boolean>(true)

  const verificarSolicitud = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/solicitudes-ciudadano/${idSolicitud}`,
        tipo: 'GET',
      })
      imprimir('respuesta solicitud revisar', respuesta)
      setDatosSolicitud(respuesta.datos)

      const puedoEnviar =
        respuesta?.datos?.estado === EstadoSolicitud.NUEVO ||
        respuesta?.datos?.estado === EstadoSolicitud.CREADO

      setMostrarBtnContinuar(puedoEnviar)

      setFile({
        url: respuesta.datos.archivoPrincipal.url,
        nombre: 'documento-generado-londra',
        tipo: 'application/pdf',
        id: 'id-generado',
      })
    } catch (e) {
      imprimir('error solicitud revisar', e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      cambiarDeRuta('/admin/solicitudes')
    } finally {
      setLoading(false)
    }
  }

  const actualizarScroll = () => {
    if (boxRef.current) {
      boxRef.current.scrollTo({
        top: boxRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }

  // #region panel izquierdo
  const renderPanelIzquierdo = () => (
    <Grid container>
      <Grid item xs={12}>
        {datosSolicitud?.respuestaSolicitud && (
          <Grid
            container
            direction={'column'}
            justifyContent="space-evenly"
            p={1}
          >
            <Grid item xs={12} md={12}>
              <Typography variant={'h6'}>Respuesta solicitud</Typography>
              <Divider />
            </Grid>
            <Box height={'5px'} />
            <Box>
              {datosSolicitud?.respuestaSolicitud.length === 0 ? (
                <AlertCustom
                  mensaje={
                    <Typography>
                      Tu solicitud aún se encuentra en proceso por lo cual
                      todavía no se ha generado una respuesta.
                    </Typography>
                  }
                />
              ) : (
                <>
                  <Grid container spacing={1}>
                    {datosSolicitud?.respuestaSolicitud?.map(
                      (archivo, index) => (
                        <Grid key={`archivo-${index}`} item xs={12}>
                          <CardFilePreview
                            idSeleccionado={file?.id}
                            archivo={{
                              transactionId: archivo.id,
                              id: archivo.id,
                              nombreUUID: archivo.nombre,
                              tipo: archivo.tipo,
                              uploaded: true,
                              nombreOriginal: archivo.nombre,
                              tamanioBytes: archivo.tamanioBytes,
                              url: archivo.url,
                            }}
                            setMostrarPdf={() => {
                              if (archivo.url && archivo.id !== file?.id) {
                                setFile({
                                  url: archivo.url,
                                  nombre: archivo.nombre,
                                  tipo: 'application/pdf',
                                  id: archivo.id,
                                })
                                actualizarScroll()
                              }
                            }}
                          />
                        </Grid>
                      )
                    )}
                  </Grid>
                </>
              )}
            </Box>
          </Grid>
        )}
        <Grid
          container
          direction={'column'}
          justifyContent="space-evenly"
          p={1}
        >
          <Grid item xs={12}>
            <Typography variant={'h6'}>Archivo generado</Typography>
            <Divider />
          </Grid>
          <Box height={'10px'} />
          <Box>
            <Grid container spacing={1}>
              <Grid key={`archivo-generado`} item xs={12}>
                <CardFilePreview
                  idSeleccionado={file?.id}
                  archivo={{
                    url: datosSolicitud?.archivoPrincipal.url,
                    nombreOriginal: 'Archivo-generado.pdf',
                    tamanioBytes:
                      datosSolicitud?.archivoPrincipal.tamanioBytes || 250000,
                    id: 'id-generado',
                    transactionId: 'id-transacion',
                    nombreUUID: 'nombre-UUID',
                    tipo: 'application/pdf',
                    uploaded: true,
                  }}
                  setMostrarPdf={() => {
                    if (
                      datosSolicitud?.archivoPrincipal.url &&
                      datosSolicitud?.archivoPrincipal.url !== file?.url
                    ) {
                      setFile({
                        url: datosSolicitud?.archivoPrincipal.url,
                        nombre: 'Archivo-generado.pdf',
                        tipo: 'application/pdf',
                        id: 'id-generado',
                      })
                      actualizarScroll()
                    }
                  }}
                />
              </Grid>
            </Grid>
          </Box>
          <Grid item xs={12} mt={1}>
            <Typography variant={'h6'}>Archivos adjuntos</Typography>
            <Divider />
          </Grid>
          <Box height={'10px'} />
          <Box>
            <Grid container spacing={1}>
              {datosSolicitud?.adjuntos?.map((archivo, index) => (
                <Grid key={`archivo-${index}`} item xs={12}>
                  <CardFilePreview
                    idSeleccionado={file?.id}
                    archivo={archivo}
                    setMostrarPdf={() => {
                      if (archivo.url && archivo.id !== file?.id) {
                        setFile({
                          url: archivo.url,
                          nombre: archivo.nombreOriginal,
                          tipo: 'application/pdf',
                          id: archivo.id,
                        })
                        actualizarScroll()
                      }
                    }}
                  />
                </Grid>
              ))}
            </Grid>
          </Box>
        </Grid>
      </Grid>
    </Grid>
  )

  // #region panel derecho
  const renderPanelDerecho = () => (
    <Box
      sx={{
        height: '100%',
        width: '100%',
        borderTop: `1px solid ${theme.palette.divider}`,
      }}
    >
      {loading ? (
        <Box p={2}>
          <Skeleton
            key={`skeleton-3`}
            variant={'rectangular'}
            height={'600px'}
          />
        </Box>
      ) : (
        <Box sx={{ height: '100%', width: '100%', p: 0 }}>
          {file && <PdfPreviewReact file={file} />}
        </Box>
      )}
    </Box>
  )

  useEffect(() => {
    if (idSolicitud) {
      verificarSolicitud().finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idSolicitud])
  const barraNavBar = xs ? '80px' : '130px'

  const calculateDimensionPanel = () => {
    if (xs || sm) {
      return [100, 0]
    } else {
      return dimensionPanelInicial
    }
  }

  useEffect(() => {
    imprimir('🎨 Actualizando vista de paneles')
    const newDimensionPanel = calculateDimensionPanel()
    if (JSON.stringify(newDimensionPanel) !== JSON.stringify(dimensionPanel)) {
      setDimensionPanel(newDimensionPanel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xs, sm])

  return (
    <Box
      sx={{
        minHeight: '200px',
        borderRadius: '10px',
        width: '100%',
        height: `calc(100vh - ${barraNavBar})`,
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ width: '100%', display: 'flex' }}>
        <TituloFormulario
          tituloPrincipal={`Revisa la información de tu solicitud`}
          rutaBtnAtras={
            datosSolicitud?.citeHojaRuta
              ? rutaAtras
              : `/admin/solicitudes/crear-solicitud/${idSolicitud}`
          }
        />
      </Box>
      <Box
        ref={boxRef}
        sx={{
          flexGrow: 1,
          flexShrink: 1,
          width: '100%',
          overflow: 'auto',
          bgcolor:
            theme.palette.mode === 'dark'
              ? theme.palette.background.default
              : theme.palette.background.paper,
        }}
      >
        {!(xs || sm) ? (
          <LayoutDoblePanelV2
            dimensionPanel={dimensionPanel}
            panelPrincipal={renderPanelIzquierdo()}
            panelDerecho={renderPanelDerecho()}
            borderDerecho={false}
          />
        ) : (
          <Box>
            <Box p={1}>{renderPanelIzquierdo()}</Box>
            <Box p={1} sx={{ height: xs ? '70vh' : sm ? '70vh' : {} }}>
              {renderPanelDerecho()}
            </Box>
          </Box>
        )}
      </Box>
      <Box
        sx={{
          width: '100%',
          height: 'auto',
          borderRadius: '0px 0px 10px 10px',
          border: themeMode === 'light' ? '1px solid' : 'none',
          borderColor: theme.palette.grey[300],
          background: theme.palette.background.paper,
        }}
      >
        <ToolbarAcciones
          loading={loading}
          idSolicitud={idSolicitud}
          mostrarBtnContinuar={mostrarBtnContinuar}
          setLoading={setLoading}
        />
      </Box>
    </Box>
  )
}
