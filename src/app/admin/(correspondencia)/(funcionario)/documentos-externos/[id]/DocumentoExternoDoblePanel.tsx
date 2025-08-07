'use client'

import {
  Box,
  Card,
  CardActionArea,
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
import { imprimir } from '@/utils/imprimir'
import { DropzoneFile } from '@/components/archivos/Dropzone'
import { LayoutDoblePanelV2 } from '@/app/admin/(correspondencia)/(compartidos)'
import dynamic from 'next/dynamic'
import { useDocumento } from '@/context/DocumentoProvider'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { CiteDocumento } from '@/components/cite-documento/CiteDocumento'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { obtenerFecha } from '@/utils/fechas'
const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)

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

interface VistaPreviaSolicitudProps {}
export const DocumentoExternoDoblePanel = ({}: VistaPreviaSolicitudProps) => {
  const {
    obtenerDocumentoPDF,
    documentoExterno,
    consultaAdjuntoExterno,
    cargarDocumentoExterno,
    pdfSeleccionado,
    cargandoDocumento: loading,
  } = useDocumento()

  const dimensionPanelInicial: number[] = [30, 70]
  const boxRef = useRef<HTMLDivElement>(null)
  const [dimensionPanel, setDimensionPanel] = useState<number[]>(
    dimensionPanelInicial
  )
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))

  // #region panel izquierdo
  const renderPanelIzquierdo = () => {
    const todasReferencias = (
      documentoExterno?.datosDocumento.docInfo.referencias || []
    )
      .concat(
        documentoExterno?.datosDocumento.docInfo.referenciasExternas || []
      )
      .sort((a, b) => a.cite.localeCompare(b.cite))

    const todosAdjuntos =
      documentoExterno?.datosDocumento.docInfo.adjuntos || []

    const todasFirmas =
      documentoExterno?.datosDocumento.docInfo.firmasDocumento || []

    return (
      <Box p={2}>
        <Grid container>
          <Grid item xs={12}>
            <Grid container direction={'column'} justifyContent="space-evenly">
              {documentoExterno && (
                <>
                  <Grid item xs={12}>
                    <Box></Box>
                    <Typography variant={'h6'}>Archivo principal</Typography>
                    <Divider />
                  </Grid>
                  <Box height={'10px'} />
                  <Box>
                    <Grid container spacing={1}>
                      <Grid key={`archivo-generado`} item xs={12}>
                        <CardFilePreview
                          idSeleccionado={pdfSeleccionado}
                          archivo={{
                            url: documentoExterno.datosDocumento.docInfo.base64,
                            nombreOriginal: 'Documento.pdf',
                            tamanioBytes: 0,
                            id: documentoExterno.datosConsulta
                              .idDocumentoExterno,
                            transactionId: 'id-transacion',
                            nombreUUID: 'nombre-UUID',
                            tipo: 'application/pdf',
                            uploaded: true,
                          }}
                          setMostrarPdf={() => {
                            cargarDocumentoExterno(
                              documentoExterno.datosConsulta.idDocumentoExterno,
                              documentoExterno.datosConsulta.cite
                            )
                          }}
                        />
                      </Grid>
                    </Grid>
                  </Box>
                </>
              )}

              {todosAdjuntos.length > 0 && (
                <>
                  <Grid item xs={12} mt={1}>
                    <Typography variant={'h6'}>Archivos adjuntos</Typography>
                    <Divider />
                  </Grid>
                  <Box height={'10px'} />
                  <Box>
                    <Grid container spacing={1}>
                      {todosAdjuntos.map((adjunto, index) => (
                        <Grid key={`archivo-${index}`} item xs={12}>
                          <CardFilePreview
                            idSeleccionado={pdfSeleccionado}
                            archivo={{
                              id: adjunto.id || '',
                              nombreOriginal: adjunto.nombreOriginal || '',
                              nombreUUID: '',
                              tamanioBytes: 0,
                              tipo: '',
                              transactionId: '',
                              uploaded: true,
                            }}
                            setMostrarPdf={() => {
                              consultaAdjuntoExterno(adjunto.id)
                            }}
                          />
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                </>
              )}

              {todasReferencias.length > 0 && (
                <>
                  <Grid item xs={12} mt={1}>
                    <Typography variant={'h6'}>Referencias</Typography>
                    <Divider />
                  </Grid>
                  <Box height={'10px'} />
                  <Grid container columnSpacing={2} alignItems={'start'}>
                    <Grid xs={12} item sm>
                      <Box display={'flex'} flexDirection={'column'}>
                        {todasReferencias.map((ref) => {
                          return (
                            <React.Fragment key={ref.idDocumentoExterno}>
                              <CiteDocumento
                                id={ref.idDocumentoExterno}
                                cite={ref.cite}
                                asunto={ref.asunto}
                              />
                            </React.Fragment>
                          )
                        })}
                      </Box>
                    </Grid>
                  </Grid>
                </>
              )}

              {todasFirmas.length > 0 && (
                <>
                  <Grid item xs={12} mt={1}>
                    <Typography variant={'h6'}>Firmas</Typography>
                    <Divider />
                  </Grid>
                  <Box height={'10px'} />
                  <Grid container columnSpacing={2} alignItems={'start'}>
                    <Grid xs={12} item sm>
                      <Box display={'flex'} flexDirection={'column'}>
                        {todasFirmas.map((firma, firmaIndex) => {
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
                                    {!firma.firmado
                                      ? `Pendiente de ${
                                          firma.validezLegal ===
                                          'CIUDADANIA_DIGITAL'
                                            ? 'Aprobación con ciudadanía'
                                            : 'Firma'
                                        }`
                                      : `Documento ${
                                          firma.validezLegal ===
                                          'CIUDADANIA_DIGITAL'
                                            ? 'aprobado con ciudadanía'
                                            : 'firmado'
                                        } ${obtenerFecha(
                                          firma.fechaAprobacion,
                                          'D [de] MMMM [de] YYYY'
                                        )}`}
                                  </Typography>
                                }
                                placement="top"
                                closeDelayDispositivoTactil={3000}
                              >
                                <Box mr={1}>
                                  {!firma.firmado ? (
                                    <Icono color="error">pending_actions</Icono>
                                  ) : (
                                    <Icono color="success">
                                      {firma.validezLegal ===
                                      'CIUDADANIA_DIGITAL'
                                        ? 'fingerprint'
                                        : 'done_all'}
                                    </Icono>
                                  )}
                                </Box>
                              </TooltipCustom>
                            </Box>
                          )
                          return (
                            <Box key={firmaIndex} mb={2}>
                              <UsuarioCustomV2
                                id={`firma-item-${firmaIndex}`}
                                variantTitulo={'subtitle2'}
                                titulo={firma.nombrePersona}
                                titulo2={'Funcionario público'}
                                tituloReact={renderEstado()}
                              />
                            </Box>
                          )
                        })}
                      </Box>
                    </Grid>
                  </Grid>
                </>
              )}
            </Grid>
          </Grid>
        </Grid>
      </Box>
    )
  }

  // #region panel derecho
  const renderPanelDerecho = () => (
    <Box
      sx={{
        height: '100%',
        width: '100%',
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
          {obtenerDocumentoPDF() && (
            <PdfPreviewReact fileBase64={{ base64: obtenerDocumentoPDF() }} />
          )}
        </Box>
      )}
    </Box>
  )

  const barraNavBar = xs ? '50px' : '100px'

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
    <Box>
      <Box
        sx={{
          minHeight: '200px',
          width: '100%',
          height: `calc(100vh - ${barraNavBar})`,
          display: 'flex',
          alignItems: 'center',
          flexDirection: 'column',
        }}
      >
        <Box sx={{ width: '100%', display: 'flex' }}>
          <TituloTabla
            tituloPrincipal={documentoExterno?.datosConsulta.asunto}
            tituloSecundario={documentoExterno?.datosConsulta.cite}
          />
        </Box>
        <Box
          ref={boxRef}
          sx={{
            flexGrow: 1,
            flexShrink: 1,
            width: '100%',
            overflow: 'auto',
          }}
        >
          {!(xs || sm) ? (
            <LayoutDoblePanelV2
              dimensionPanel={dimensionPanel}
              panelPrincipal={renderPanelIzquierdo()}
              panelDerecho={renderPanelDerecho()}
              borderDerecho={false}
              borderPrincipal={false}
            />
          ) : (
            <Box>
              <Box>{renderPanelIzquierdo()}</Box>
              <Box sx={{ height: xs ? '70vh' : sm ? '70vh' : {} }}>
                {renderPanelDerecho()}
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  )
}
