'use client'

import { IconoBoton } from '@/components/botones/IconoBoton'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { Constantes } from '@/config/Constantes'
import { InterpreteMensajes } from '@/utils'
import {
  Box,
  Divider,
  Grid,
  Skeleton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { DatosAprobacionDocumento } from '../types/dato-documento-aprobado.dto'
import Image from 'next/image'
import { HttpStatusCode } from 'axios'
import { imprimir } from '@/utils/imprimir'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { PanelValidacionDocumento } from './PanelValidacionDocumento'
import dynamic from 'next/dynamic'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)
enum OrigenVerificacion {
  CODIGO_QR = 'CODIGO_QR',
  ARCHIVO = 'ARCHIVO',
  CITE = 'CITE',
}

export default function ValidarDocumento() {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))

  const [documentoPrincipal, setDocumentoPrincipal] = useState<{
    base64: string
    nombre?: string
    id: string
  }>({ base64: '', nombre: '', id: '' })
  const [datosAprobacionDocumento, setDatosAprobacionDocumento] =
    useState<DatosAprobacionDocumento>()
  const [versionAnterior, setVersionAnterior] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(false)

  const { cambiarDeRuta } = useProgresoLinealPagina()

  const validarDocumento = async (data: any, origen: OrigenVerificacion) => {
    const metodoValidacion = {
      [OrigenVerificacion.ARCHIVO]: obtenerArchivoPDFLocal,
      [OrigenVerificacion.CODIGO_QR]: buscarPorCodigoQr,
      [OrigenVerificacion.CITE]: buscarDocumento,
    }
    try {
      setLoading(true)
      const token = sessionStorage.getItem('token') || ''
      sessionStorage.removeItem('token')
      const result = await metodoValidacion[origen](data, token)
      if (result?.codigo === HttpStatusCode.UnprocessableEntity) {
        setVersionAnterior(InterpreteMensajes(result))
        setLoading(false)
        return
      }
      if (!result.finalizado) throw new Error(InterpreteMensajes(result))
      setDocumentoPrincipal({
        base64: result.datos.base64 as string,
        nombre: result.datos.cite as string,
        id: `id-${result.datos.cite as string}-validacion-doc`,
      })
      setDatosAprobacionDocumento(result.datos)
    } catch (error) {
      imprimir('error al verificar documento ', error)
    } finally {
      setLoading(false)
    }
  }

  //#region VERIFICACIÓN POR CÓDIGO QR
  const buscarPorCodigoQr = async (codigo: any, token: string) => {
    const respuesta = await fetch(
      `${Constantes.baseUrl}/verificacion-documentos/${codigo as string}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          authorization: `${token}`,
        },
      }
    )
    return await respuesta.json()
  }
  //#endregion

  //#region PETICIÓN POR CITE Y CÓDIGO
  const buscarDocumento = async (datos: any, token: string) => {
    const respuesta = await fetch(
      `${Constantes.baseUrl}/verificacion-documentos/buscar`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authorization: `${token}`,
        },
        body: JSON.stringify(datos),
      }
    )
    return await respuesta.json()
  }

  //#endregion

  //#region VERIFICAR PDF
  const obtenerArchivoPDFLocal = async (fileURL: any, token: string) => {
    setLoading(true)
    const reponse = await fetch(fileURL as string)
    const blob = await reponse.blob()
    if (!blob) {
      throw new Error('error desconocido')
    }
    setLoading(true)
    return await buscarArchivoPDF(blob, token)
  }

  const buscarArchivoPDF = async (archivo: any, token: string) => {
    const formData = new FormData()
    formData.append('archivo', archivo)
    const data = await fetch(
      `${Constantes.baseUrl}/verificacion-documentos/pdf`,
      {
        method: 'POST',
        headers: {
          authorization: `${token}`,
        },
        body: formData,
      }
    )
    return await data.json()
  }
  //#endregion

  useEffect(() => {
    const urlPDF = sessionStorage.getItem('archivo')
    if (urlPDF) {
      sessionStorage.removeItem('archivo')
      validarDocumento(urlPDF, OrigenVerificacion.ARCHIVO)
    }
    const datosConsulta = sessionStorage.getItem('datos')
    if (datosConsulta) {
      sessionStorage.removeItem('datos')
      const consulta = JSON.parse(datosConsulta)
      validarDocumento(consulta, OrigenVerificacion.CITE)
    }
    const codigoQr = sessionStorage.getItem('codigoVerificacion')
    if (codigoQr) {
      sessionStorage.removeItem('codigoVerificacion')
      validarDocumento(codigoQr, OrigenVerificacion.CODIGO_QR)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <Box height={'60px'} />
      <Box
        sx={{
          mx: xs ? 0 : 2,
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: '5px',
          display: 'flex',
          flexDirection: 'column',
          height: `calc(100vh - 120px)`,
          bgcolor: theme.palette.background.paper,
        }}
      >
        <Box
          sx={{
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <TituloTabla
            mostrarVolverAtras={true}
            tituloPrincipal="Valida tu documento"
            tituloSecundario={'Gestor de validación'}
            flexWrap={true}
            acciones={[
              {
                name: 'volver_inicio',
                icono: 'home_icon',
                label: 'Volver a inicio',
                onClick: () => {
                  cambiarDeRuta('/')
                },
              },
            ]}
            loading={loading}
          />
        </Box>
        <Box sx={{ height: '100%', overflow: 'auto' }}>
          {datosAprobacionDocumento ? (
            <Grid
              container
              sx={{
                overflow: 'auto',
                width: '100%',
                height: xs || sm ? {} : `calc(100vh - 190px)`,
              }}
            >
              <Grid
                item
                xs={12}
                md={5}
                p={1}
                sx={{ maxHeight: '100%', height: '100%' }}
              >
                <PanelValidacionDocumento data={datosAprobacionDocumento} />
              </Grid>

              <Grid
                item
                xs={12}
                md={7}
                p={1}
                pl={{ xs: 1, md: 0 }}
                sx={{ maxHeight: '100%', height: '100%' }}
              >
                <Box
                  sx={{
                    height: '100%',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    border: `1px solid ${theme.palette.divider}`,
                    overflow: 'auto',
                    minHeight: '50px',
                    maxHeight: xs
                      ? `calc(100vh - 220px)`
                      : sm
                        ? `calc(100vh - 200px)`
                        : '100%',
                  }}
                >
                  <Box
                    sx={{
                      borderBottom: `1px solid ${theme.palette.divider}`,
                    }}
                  >
                    <TituloTabla
                      minHeight={'auto'}
                      tituloPrincipal={
                        datosAprobacionDocumento.cite || 'Documento'
                      }
                      acciones={[
                        {
                          name: 'volver_inicio',
                          icono: 'search',
                          label: 'Verificar otro',
                          variant: 'outlined',
                          tipoAccion: 'boton',
                          onClick: () => cambiarDeRuta('/verificar-documento'),
                        },
                      ]}
                      flexDirectionColumn={xs ? true : false}
                      flexWrap={xs ? false : true}
                    />
                  </Box>
                  <Box
                    sx={{
                      flex: 1,
                      overflow: 'auto',
                      p: 1,
                    }}
                  >
                    {documentoPrincipal && (
                      <PdfPreviewReact
                        fileBase64={documentoPrincipal}
                        bgcolor={
                          theme.palette.mode === 'dark'
                            ? theme.palette.background.default
                            : theme.palette.grey[200]
                        }
                        alto={
                          xs
                            ? `calc(100vh - 320px)`
                            : sm
                              ? `calc(100vh - 270px)`
                              : '100%'
                        }
                      />
                    )}
                  </Box>
                </Box>
              </Grid>
            </Grid>
          ) : loading ? (
            <Box
              sx={{
                width: '100%',
                height: '100%',
                bgcolor: theme.palette.background.default,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'center',
                p: 2,
                overflow: 'auto',
              }}
            >
              <Skeleton
                variant="rectangular"
                key={`skeleton-flujo-titulo`}
                height={'10%'}
                width={'100%'}
                sx={{
                  borderRadius: 1,
                  maxWidth: '500px',
                  m: 1,
                }}
              />
              <Skeleton
                variant="rectangular"
                key={`skeleton-flujo-body`}
                height={'70%'}
                width={'100%'}
                sx={{
                  borderRadius: 1,
                  m: 1,
                  maxWidth: '700px',
                }}
              />
            </Box>
          ) : (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'center',
                flexDirection: 'column',
                p: xs ? 1 : 3,
              }}
            >
              {!versionAnterior && (
                <Box sx={{ maxWidth: 600 }}>
                  <Divider />
                  <Typography
                    sx={{
                      textAlign: 'center',
                      p: 2,
                      color:
                        theme.palette.mode == 'dark'
                          ? theme.palette.secondary.light
                          : '#78909C',
                    }}
                  >
                    No encontramos el documento con la información que
                    ingresaste, por favor revisa e intenta nuevamente.
                  </Typography>
                  <Divider />
                </Box>
              )}
              {versionAnterior && (
                <Box>
                  <AlertCustomV2
                    variant={'warning'}
                    titulo={
                      <Typography fontWeight={650}>
                        Estado del documento
                      </Typography>
                    }
                    mensaje={
                      <Typography
                        variant={'subtitle1'}
                        sx={{ lineHeight: 1.5, textAlign: xs ? 'justify' : {} }}
                      >
                        {versionAnterior}
                      </Typography>
                    }
                  />
                </Box>
              )}
              <Box
                sx={{
                  flexGrow: 1,
                  flexShrink: 0,
                  width: '100%',
                  maxWidth: 600,
                  position: 'relative',
                  m: xs ? 1 : 3,
                }}
              >
                <Image
                  src={`${Constantes.sitePath}/img/no-data.png`}
                  alt={'archivo no encontrado'}
                  priority={true}
                  layout="fill"
                  objectFit="contain"
                />
              </Box>

              <Box>
                <IconoBoton
                  id={'verificar'}
                  texto={'VERIFICAR OTRO'}
                  icono={'search'}
                  descripcion={'Verificar otro documento'}
                  accion={() => cambiarDeRuta('/verificar-documento')}
                  variant="outlined"
                />
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </>
  )
}
