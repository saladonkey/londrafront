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
import {
  ArchivoAprobacionType,
  ArchivoGenAdjType,
  EstadoFirmaAprobDocumento,
} from '../../(funcionario)/documentos/types/documentosTypes'
import { useEffect, useRef, useState } from 'react'
import { Icono } from '@/components/Icono'
import { useAlerts, useSession } from '@/hooks'
import { InterpreteMensajes, delay, guardarCookie } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { Constantes } from '@/config/Constantes'
import { Pane } from 'split-pane-react'
import SplitPane from 'split-pane-react/esm/SplitPane'
import 'split-pane-react/esm/themes/default.css'
import { AlertCustom } from '@/components/alerts/AlertCustom'
import dynamic from 'next/dynamic'
import { customColors } from '@/themes/custom-colors'
const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)
export interface ModalAprobacionDocumentoType {
  idDocumentoPrincipal: string
  abrirAutomaticoPdfPorId?: string | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const ModalAprobacionDocumento = ({
  idDocumentoPrincipal,
  abrirAutomaticoPdfPorId = null,
  //accionCorrecta,
  accionCancelar,
}: ModalAprobacionDocumentoType) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const colorGreen = customColors.find((color) => color.name === 'green')
  const colorSuccess = isDark ? colorGreen?.dark : colorGreen?.light
  const { Alerta } = useAlerts()
  const { sesionPeticion, sesionPeticionDatos } = useSession()
  const [loading, setLoading] = useState<boolean>(false)
  const [loadingBotonFirma, setLoadingBotonFirma] = useState<boolean>(false)
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const boxRef = useRef<HTMLDivElement>(null)
  const [seleccionado, setSeleccionado] = useState<{
    archivo: ArchivoAprobacionType | null
    tipo: string
  }>({ archivo: null, tipo: '' })
  const [isSplitPaneReady, setIsSplitPaneReady] = useState(false)
  const [archivoGeneradoAdjunto, setArchivoGeneradoAdjunto] =
    useState<ArchivoGenAdjType | null>(null)
  const [sizes, setSizes] = useState([50, 50])
  const [isDragging, setIsDragging] = useState(false)
  const estadoCompletado = EstadoFirmaAprobDocumento.COMPLETADO
  const estadoPendiente = EstadoFirmaAprobDocumento.PENDIENTE

  useEffect(() => {
    const renderizarDatosModal = async (idDocumento: string) => {
      setLoadingBotonFirma(true)
      const archivoGeneradoAdjunto = await obtenerArchivoGenAdj(idDocumento)
      if (archivoGeneradoAdjunto) {
        let archivoPorDefecto: ArchivoAprobacionType | null = null
        let tipo: string = ''
        if (abrirAutomaticoPdfPorId) {
          //abrir DPF por su id
          ;({ archivoPorDefecto, tipo } = obtenerArchivoPendientePorId(
            archivoGeneradoAdjunto,
            abrirAutomaticoPdfPorId
          ))
        } else {
          //abrir PDF por defecto con estado pendiente
          ;({ archivoPorDefecto, tipo } = obtenerArchivoPendiente(
            archivoGeneradoAdjunto
          ))
        }
        if (archivoPorDefecto) {
          setSeleccionado({ archivo: archivoPorDefecto, tipo: tipo })
        }
      }
      await delay(300)
      setIsSplitPaneReady(true)
      setLoadingBotonFirma(false)
    }

    renderizarDatosModal(idDocumentoPrincipal)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const obtenerArchivoGenAdj = async (idDocumento: string) => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<ArchivoGenAdjType>({
      url: `${Constantes.baseUrl}/documentos/archivos-aprobacion/${idDocumento}`,
    })
    setLoading(false)
    if (!esCorrecto || !datos) return null
    setArchivoGeneradoAdjunto(datos)
    return datos
  }

  const obtenerArchivoPendiente = (
    archGenAdj: ArchivoGenAdjType
  ): {
    archivoPorDefecto: ArchivoAprobacionType | null
    tipo: string
  } => {
    const { generado, adjuntos } = archGenAdj
    const pendiente = adjuntos.find(
      (x) => x.estadoAprobacion === estadoPendiente
    )
    return pendiente
      ? { archivoPorDefecto: pendiente, tipo: 'ADJUNTO' }
      : { archivoPorDefecto: generado, tipo: 'GENERADO' }
  }

  function obtenerArchivoPendientePorId(
    archivoGenerado: ArchivoGenAdjType,
    id: string
  ): { archivoPorDefecto: ArchivoAprobacionType | null; tipo: string } {
    const { generado, adjuntos } = archivoGenerado
    const archivoConId = adjuntos.find((archivo) => archivo.id === id)
    return archivoConId
      ? { archivoPorDefecto: archivoConId, tipo: 'ADJUNTO' }
      : { archivoPorDefecto: generado, tipo: 'GENERADO' }
  }

  const aprobarDocumento = async (idDocumentoPrincipal: string) => {
    setLoadingBotonFirma(true)
    await delay(600)
    try {
      const path = `${window.location.pathname}${window.location.search ? `${window.location.search}&` : '?'}abrirModal=${idDocumentoPrincipal}`
      guardarCookie('pathAprobarCD', path)

      const urlAprobacion: string = `${Constantes.baseUrl}/aprobaciones/interno/aprobar-individual`

      const respuesta = await sesionPeticion({
        url: urlAprobacion,
        tipo: 'post',
        body: {
          idDocumento: idDocumentoPrincipal,
        },
      })
      imprimir(`respuesta de aprobación: ${respuesta}`)
      if (respuesta.finalizado && respuesta.datos) {
        window.location.href = respuesta.datos.link
      }
    } catch (e) {
      imprimir(`Error al aprobar el documento`, e)
      Alerta({
        mensaje: `${InterpreteMensajes(e) ?? 'Error al aprobar la solicitud'}`,
        variant: 'error',
      })
    } finally {
      setLoadingBotonFirma(false)
    }
  }

  const CardFilePreview = ({
    tipo,
    datosArchivo,
    setMostrarPdf,
  }: {
    tipo: string
    datosArchivo: ArchivoAprobacionType
    setMostrarPdf: (id: string, tipo: string) => void
  }) => {
    const cardSeleccionado =
      seleccionado.archivo?.id === datosArchivo.id && seleccionado.tipo === tipo
        ? true
        : false
    const colorLabel = cardSeleccionado
      ? datosArchivo.estadoAprobacion === estadoCompletado
        ? colorSuccess
        : 'primary.main'
      : 'text.secondary'
    return (
      <CardActionArea
        component="span"
        onClick={() => {
          setMostrarPdf(datosArchivo.id, tipo)
        }}
        sx={{ borderRadius: 3 }}
      >
        <Card
          elevation={4}
          variant={'outlined'}
          sx={{
            borderRadius: 3,
            p: '7px',
            color:
              datosArchivo.estadoAprobacion === estadoCompletado
                ? colorSuccess
                : 'primary.main',
            boxShadow: '0px 2px 7px rgba(0, 0, 0, 0.2)',
            ...(cardSeleccionado && {
              bgcolor:
                datosArchivo.estadoAprobacion === estadoCompletado
                  ? alpha(colorSuccess ? colorSuccess : '#1e8449 ', 0.1)
                  : alpha(theme.palette.primary.main, 0.15),
            }),
          }}
        >
          <Stack
            direction="row"
            alignItems={'center'}
            justifyContent={'space-between'}
          >
            <Stack direction={'row'} spacing={1} alignItems={'center'}>
              <Icono fontSize="large" sx={{ color: colorLabel }}>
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
                    color: colorLabel,
                  }}
                  variant="subtitle2"
                >
                  {datosArchivo.nombre}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {datosArchivo.tamanioBytes || '0.25 Kb'}
                </Typography>
              </Stack>
            </Stack>
            {datosArchivo.estadoAprobacion === estadoCompletado && (
              <Stack direction={'row'} spacing={1} alignItems={'center'}>
                <Icono sx={{ color: colorSuccess }} fontSize="medium">
                  task_alt
                </Icono>
              </Stack>
            )}
          </Stack>
        </Card>
      </CardActionArea>
    )
  }

  const skeletonPanelIzquierdo = () => (
    <>
      <Skeleton
        variant="rectangular"
        key="skeleton-f"
        height="55px"
        sx={{ mb: 2, borderRadius: 1 }}
      />
      <Skeleton
        variant="rectangular"
        key="skeleton-a"
        height="30px"
        width="50%"
        sx={{ mb: 1, borderRadius: 1 }}
      />
      <Skeleton
        variant="rectangular"
        key="skeleton-b"
        height="55px"
        sx={{ mb: 2, borderRadius: 1 }}
      />
      <Skeleton
        variant="rectangular"
        key="skeleton-c"
        height="30px"
        width="50%"
        sx={{ mb: 1, borderRadius: 1 }}
      />
      <Skeleton
        variant="rectangular"
        key="skeleton-d"
        height="55px"
        sx={{ mb: 1, borderRadius: 1 }}
      />
      <Skeleton
        variant="rectangular"
        key="skeleton-e"
        height="55px"
        sx={{ mb: 1, borderRadius: 1 }}
      />
    </>
  )

  // #region panel izquierdo
  const PanelIzquierdo = () => (
    <Box
      sx={{
        height: '100%',
        overflowY: 'auto',
        maxWidth: '100%',
        p: 0,
        width: '100%',
      }}
    >
      {loading ? (
        <Box p={1.5}>{skeletonPanelIzquierdo()}</Box>
      ) : (
        <Grid
          container
          sx={{
            overflowY: 'auto',
            maxHeight: '100%',
            p: '5px',
          }}
        >
          {archivoGeneradoAdjunto?.generado.estadoAprobacion ===
            estadoCompletado && (
            <Grid item xs={12} p={1}>
              <AlertCustom
                mensaje={
                  <Typography>
                    <strong>El documento se encuentra firmado.</strong>
                    <br />
                    En espera de las firmas de los demás participantes para
                    proceder con su aprobación.
                  </Typography>
                }
              />
            </Grid>
          )}

          <Grid item xs={12} mt={1}>
            <Typography variant={'h6'}>Documento principal</Typography>
            <Divider />
          </Grid>

          <Grid item xs={12} mt={1}>
            <Box key={`archivo-principal-pdf`} p={'5px'}>
              {archivoGeneradoAdjunto?.generado && (
                <CardFilePreview
                  tipo={'GENERADO'}
                  datosArchivo={archivoGeneradoAdjunto?.generado}
                  setMostrarPdf={(id, tipo) => {
                    if (
                      !(
                        seleccionado.archivo?.id === id &&
                        seleccionado.tipo === tipo
                      )
                    ) {
                      setSeleccionado({
                        archivo: archivoGeneradoAdjunto.generado,
                        tipo: 'GENERADO',
                      })
                      actualizarScroll()
                    }
                  }}
                />
              )}
            </Box>
          </Grid>

          {archivoGeneradoAdjunto?.adjuntos &&
            archivoGeneradoAdjunto?.adjuntos.length > 0 && (
              <>
                <Grid item xs={12} mt={2}>
                  <Typography variant={'h6'}>Documentos Adjuntos</Typography>
                  <Divider />
                </Grid>

                <Grid item xs={12} mt={1}>
                  {archivoGeneradoAdjunto.adjuntos.map((archivo, index) => (
                    <Box key={`archivo-adjunto-pdf-${index}`} p={'5px'}>
                      <CardFilePreview
                        tipo={'ADJUNTO'}
                        datosArchivo={archivo}
                        setMostrarPdf={(id, tipo) => {
                          if (
                            !(
                              seleccionado.archivo?.id === id &&
                              seleccionado.tipo === tipo
                            )
                          ) {
                            setLoading(false)
                            setSeleccionado({
                              archivo: archivo,
                              tipo: 'ADJUNTO',
                            })
                            actualizarScroll()
                          }
                        }}
                      />
                    </Box>
                  ))}
                </Grid>
              </>
            )}
        </Grid>
      )}
    </Box>
  )

  // #region panel derecho
  const PanelDerecho = () => (
    <Box sx={{ width: '100%', height: '100%', p: 1, overflow: 'hidden' }}>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: xs || sm ? `calc(100vh - 150px)` : '100%',
        }}
      >
        {isDragging && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              zIndex: 1,
              backgroundColor: alpha(theme.palette.primary.main, 0.2),
            }}
          />
        )}

        {seleccionado.archivo?.estadoAprobacion === estadoCompletado && (
          <Box
            component="span"
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              transform: 'rotate(45deg)',
              transformOrigin: 'top right',
              bgcolor: colorSuccess,
              width: '150px',
              color: isDark ? '#000' : '#fff',
              padding: '1px',
              borderRadius: '5px',
              fontVariant: 'h6',
              zIndex: 1,
              ml: '-55px',
              mb: '-35px',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography variant="subtitle2">Aprobado</Typography>
          </Box>
        )}
        {seleccionado.archivo && (
          <PdfPreviewReact
            file={{
              url: seleccionado.archivo?.url,
              nombre: seleccionado.archivo.nombre,
            }}
            bgcolor={
              theme.palette.mode === 'dark'
                ? theme.palette.background.default
                : theme.palette.grey[200]
            }
          />
        )}
      </Box>
    </Box>
  )

  const actualizarScroll = () => {
    if (boxRef.current) {
      boxRef.current.scrollTo({
        top: boxRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }

  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        p: '0px',
        overflowY: 'auto',
      }}
    >
      <Grid
        container
        sx={{
          flexGrow: 1,
          p: '5px',
          overflowY: 'auto',
        }}
      >
        <Box
          sx={{
            height: '100%',
            width: '100%',
            overflowY: 'auto',
          }}
          ref={boxRef}
        >
          {!xs && !sm ? (
            <>
              {isSplitPaneReady ? (
                <SplitPane
                  sashRender={() => (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100%',
                        width: '10px',
                        cursor: 'col-resize',
                      }}
                    >
                      <Box
                        sx={{
                          background: theme.palette.background.paper,
                          display: 'flex',
                          flexDirection: 'column',
                          borderRadius: '10px',
                          boxShadow: '0px 0px 7px rgba(0, 0, 0, 0.5)',
                          alignItems: 'center',
                        }}
                      >
                        <Icono sx={{ fontSize: '17px' }}>
                          keyboard_double_arrow_left
                        </Icono>
                        <Icono sx={{ fontSize: '17px' }}>
                          keyboard_double_arrow_right
                        </Icono>
                      </Box>
                    </Box>
                  )}
                  split="vertical"
                  sizes={sizes}
                  onChange={setSizes}
                  onDragStart={() => {
                    setIsDragging(true)
                  }}
                  onDragEnd={() => {
                    setIsDragging(false)
                  }}
                >
                  <Pane minSize={'30%'} maxSize="70%">
                    {PanelIzquierdo()}
                  </Pane>
                  <Pane minSize={50}>{PanelDerecho()}</Pane>
                </SplitPane>
              ) : (
                <Box sx={{ width: '100%', height: '100%', display: 'flex' }}>
                  <Box
                    sx={{
                      width: '50%',
                      height: '100%',
                      pb: 1,
                      mr: 1,
                      pt: 2,
                      ml: 2,
                    }}
                  >
                    {skeletonPanelIzquierdo()}
                  </Box>
                  <Box
                    sx={{
                      width: '50%',
                      height: '100%',
                      p: 2,
                      borderRadius: 1,
                    }}
                  >
                    <Skeleton
                      variant="rectangular"
                      key={`skeleton-4`}
                      height={'100%'}
                      width={'100%'}
                      sx={{ borderRadius: 2 }}
                    />
                  </Box>
                </Box>
              )}
            </>
          ) : (
            <Box>
              {PanelIzquierdo()}
              {PanelDerecho()}
            </Box>
          )}
        </Box>
      </Grid>
      <Divider />
      <DialogActions
        sx={{
          my: 1,
          mx: 2,
          justifyContent: {
            lg: 'flex-end',
            md: 'flex-end',
            xs: 'center',
            sm: 'center',
          },
        }}
      >
        {archivoGeneradoAdjunto?.generado.estadoAprobacion ===
          estadoCompletado &&
        archivoGeneradoAdjunto.generado.adjuntosFirmados ? (
          <Button variant={'contained'} onClick={accionCancelar}>
            <Icono sx={{ mr: '5px' }} color={'inherit'} fontSize="medium">
              close
            </Icono>
            Cerrar
          </Button>
        ) : (
          <>
            <Button variant={'outlined'} onClick={accionCancelar}>
              <Icono sx={{ mr: '5px' }} fontSize="medium">
                close
              </Icono>
              Cancelar
            </Button>
            <Button
              variant={'contained'}
              onClick={() => {
                if (seleccionado.archivo?.id) {
                  imprimir(
                    ': 👤📝 Aprobando con CD el archivo: ',
                    seleccionado.archivo.nombre
                  )
                  aprobarDocumento(idDocumentoPrincipal)
                } else {
                  imprimir(': ❌ No se encontró el archivo.')
                }
              }}
              disabled={
                loading ||
                loadingBotonFirma ||
                seleccionado.archivo?.estadoAprobacion === estadoCompletado
              }
            >
              <Icono fontSize="medium" sx={{ color: 'inherit', mr: '5px' }}>
                task_alt
              </Icono>
              {seleccionado.archivo?.estadoAprobacion === estadoCompletado
                ? !xs
                  ? 'APROBADO CON CIUDADANÍA DIGITAL'
                  : 'APROBADO'
                : !xs
                  ? 'Aprobar con ciudadanía digital'
                  : 'Aprobar'}
            </Button>
          </>
        )}
      </DialogActions>
    </Box>
  )
}
