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
  useTheme,
} from '@mui/material'
import React, { useEffect, useState } from 'react'
import { Icono } from '@/components/Icono'
import TituloFormulario from '@/app/admin/(correspondencia)/(solicitudes-externas)/solicitudes/crear-solicitud/ui/titulo-formulario'
import { Constantes } from '@/config/Constantes'
import { useThemeContext } from '@/themes/ThemeRegistry'
import { SolicitudType } from '@/app/admin/(correspondencia)/(solicitudes-externas)/solicitudes/revisar/types/solicitudTypes'
import { delay, guardarCookie, InterpreteMensajes } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { useAlerts, useSession } from '@/hooks'
import { DropzoneFile } from '@/components/archivos/Dropzone'
import PdfPreview from '@/components/preview/PdfPreview'
import { ArchivoType } from '@/types/fileType'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { EstadoSolicitud } from '@/app/admin/(correspondencia)/(compartidos)'
import { sesionPeticionDatosPDF } from '@/utils/consultas'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'

const ToolbarAcciones: React.FC<{
  loading: boolean
  idSolicitud: string
  setLoading: (loading: boolean) => void
  mostrarBtnContinuar: boolean
}> = ({ loading, idSolicitud, setLoading, mostrarBtnContinuar }) => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()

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
        window.location.href = respuesta.datos.link
      }
    } catch (e) {
      imprimir('Error al enviar y aprobar', e)
      Alerta({
        mensaje: `${InterpreteMensajes(e) ?? 'Error al aprobar la solicitud'}`,
        variant: 'error',
      })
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
}: {
  archivo: DropzoneFile
  setMostrarPdf: () => void
}) => {
  return (
    <CardActionArea
      component="span"
      onClick={() => {
        setMostrarPdf()
      }}
    >
      <Card
        variant={'outlined'}
        sx={{
          borderRadius: 3,
          height: 75,
          pl: 2,
          pr: 1,
          pt: 2,
        }}
      >
        <Stack
          direction="row"
          alignItems={'center'}
          justifyContent={'space-between'}
        >
          <Stack direction={'row'} spacing={1} alignItems={'center'}>
            <Icono fontSize="large">picture_as_pdf</Icono>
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

export const VistaPreviaSolicitudExterno = ({
  rutaAtras,
  idSolicitud,
}: VistaPreviaSolicitudProps) => {
  const { themeMode } = useThemeContext()
  const theme = useTheme()
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [loading, setLoading] = useState<boolean>(false)
  const [documentoPrincipal, setDocumentoPrincipal] = useState<any>(null)
  const [datosSolicitud, setDatosSolicitud] = useState<SolicitudType>()
  const [sw, setSw] = useState<boolean>(false)
  const [mostrarBtnContinuar, setMostrarBtnContinuar] = useState<boolean>(true)
  const [mostrarPDF, setMostrarPDF] = useState<boolean>(false)
  const [archivoEdicion, setArchivoEdicion] = useState<
    ArchivoType | undefined | null
  >()

  const cerrarModalPdf = () => {
    setMostrarPDF(false)
    setArchivoEdicion(null)
  }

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

      await obtenerDocumentoPrincipal(
        respuesta.datos.archivoPrincipal.url as string
      )
    } catch (e) {
      imprimir('error solicitud revisar', e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      cambiarDeRuta('/admin/solicitudes')
    } finally {
      setLoading(false)
    }
  }

  const obtenerDocumentoPrincipal = async (url: string) => {
    setLoading(true)
    const { esCorrecto, datos, mensaje } = await sesionPeticionDatosPDF({
      url,
      formatoRespuesta: 'base64',
    })
    setLoading(false)
    if (!esCorrecto || !datos?.base64) {
      return Alerta({
        mensaje: mensaje || 'Archivo PDF no disponible',
        variant: 'error',
      })
    }
    setDocumentoPrincipal(datos.base64)
    setSw(!sw)
  }

  const getArchivoBase64 = async (archivo: DropzoneFile) => {
    if (!archivo.url) {
      return Alerta({
        mensaje: 'Archivo PDF no disponible',
        variant: 'error',
      })
    }

    const { esCorrecto, datos, mensaje } = await sesionPeticionDatosPDF({
      url: archivo.url,
      formatoRespuesta: 'base64',
    })
    if (!esCorrecto || !datos?.base64) {
      return Alerta({
        mensaje: mensaje || 'Archivo PDF no disponible',
        variant: 'error',
      })
    }

    setArchivoEdicion({
      nombre: archivo.nombreOriginal,
      tipo: 'application/pdf',
      espacio: archivo.tamanioBytes,
      imgUrlLocal: `data:application/pdf;base64,${datos.base64}`,
    })
    setMostrarPDF(true)
  }

  useEffect(() => {
    if (idSolicitud) {
      verificarSolicitud().finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idSolicitud])

  return (
    <>
      <CustomDialog isOpen={mostrarPDF} handleClose={cerrarModalPdf}>
        <PdfPreview archivo={archivoEdicion} />
      </CustomDialog>

      <Grid
        container
        justifyContent="center"
        alignItems="center"
        sx={{ maxWidth: '1600px' }}
      >
        <TituloFormulario
          tituloPrincipal={`Revisa la información de tu solicitud`}
          rutaBtnAtras={
            datosSolicitud?.citeHojaRuta
              ? rutaAtras
              : `/admin/solicitudes/crear-solicitud/${idSolicitud}`
          }
        />
        <Box
          sx={{
            padding: '20px',
            width: '100%',
            height: 'auto',
            borderRadius: '0 0 20px 20px',
            border: themeMode === 'light' ? '1px solid' : 'none',
            borderColor: theme.palette.grey[300],
            borderTop: '0px',
            background: theme.palette.background.paper,
          }}
        >
          <Grid
            container
            direction={'row'}
            spacing={{
              xs: 2,
              sm: 1,
              md: 2,
            }}
          >
            <Grid item xs={12} sm={12} md={12} order={1}>
              {loading ? (
                <Skeleton
                  key={`skeleton-3`}
                  height={'600px'}
                  style={{
                    marginTop: -100,
                  }}
                />
              ) : (
                documentoPrincipal && (
                  <PdfPreview
                    archivo={{
                      nombre: 'Doc Externo',
                      tipo: 'application/pdf',
                      espacio: 0,
                      imgUrlLocal: `data:application/pdf;base64,${documentoPrincipal}`,
                    }}
                  />
                )
              )}
            </Grid>
            <Grid item xs={12} sm={12} md={12} order={2}>
              <Grid
                container
                direction={'column'}
                justifyContent="space-evenly"
                mt={3}
              >
                <Grid item xs={12} md={12}>
                  <Typography variant={'h6'}>Archivos Adjuntos</Typography>
                  <Divider />
                </Grid>
                <Box height={'20px'} />
                <Box>
                  <Grid container spacing={1}>
                    {datosSolicitud?.adjuntos?.map((archivo, index) => (
                      <Grid key={`archivo-${index}`} item xs={12} sm={6} md={6}>
                        <CardFilePreview
                          archivo={archivo}
                          setMostrarPdf={async () => {
                            await getArchivoBase64(archivo)
                          }}
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Grid>
              {datosSolicitud?.respuestaSolicitud && (
                <Grid
                  container
                  direction={'column'}
                  justifyContent="space-evenly"
                  mt={3}
                >
                  <Grid item xs={12} md={12}>
                    <Typography variant={'h6'}>Respuesta solicitud</Typography>
                    <Divider />
                  </Grid>
                  <Box height={'20px'} />
                  <Box>
                    {datosSolicitud?.respuestaSolicitud.length === 0 ? (
                      <>
                        <Typography variant={'body1'}>
                          Tu solicitud aún se encuentra en proceso por lo cual
                          todavía no se ha generado una respuesta.
                        </Typography>
                      </>
                    ) : (
                      <>
                        <Grid container spacing={1}>
                          {datosSolicitud?.respuestaSolicitud?.map(
                            (archivo, index) => (
                              <Grid
                                key={`archivo-${index}`}
                                item
                                xs={12}
                                sm={6}
                                md={6}
                              >
                                <CardFilePreview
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
                                  setMostrarPdf={async () => {
                                    await getArchivoBase64({
                                      transactionId: archivo.id,
                                      id: archivo.id,
                                      nombreUUID: archivo.nombre,
                                      tipo: archivo.tipo,
                                      uploaded: true,
                                      nombreOriginal: archivo.nombre,
                                      tamanioBytes: archivo.tamanioBytes,
                                      url: archivo.url,
                                    })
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
            </Grid>
          </Grid>
          <ToolbarAcciones
            loading={loading}
            idSolicitud={idSolicitud}
            mostrarBtnContinuar={mostrarBtnContinuar}
            setLoading={setLoading}
          />
        </Box>
      </Grid>
    </>
  )
}
