'use client'
import React, { FC, useEffect, useRef, useState } from 'react'
import { Document, Page } from 'react-pdf'
import { pdfjs } from 'react-pdf'
import { Box, Card, Typography, useTheme } from '@mui/material'
import 'react-pdf/dist/Page/TextLayer.css'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import LazyLoad from 'react-lazyload'
import dynamic from 'next/dynamic'
import PdfPaginacion from './PdfPaginacion'
import PdfAcciones from './PdfAcciones'
import { sesionPeticionDatosPDF } from '@/utils/consultas'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { imprimir } from '@/utils/imprimir'
import { Icono } from '@/components/Icono'
import { useAuth } from '@/context/AuthProvider'
import { DocumentCallback } from 'react-pdf/dist/cjs/shared/types'
const CircularProgress = dynamic(() => import('@mui/material/CircularProgress'))
const LinearProgress = dynamic(() => import('@mui/material/LinearProgress'))

if (typeof Promise.withResolvers === 'undefined') {
  if (typeof window !== 'undefined') {
    // @ts-expect-error This does not exist outside of polyfill which this is doing
    window.Promise.withResolvers = function () {
      let resolve, reject
      const promise = new Promise((res, rej) => {
        resolve = res
        reject = rej
      })
      return { promise, resolve, reject }
    }
  } else {
    // @ts-expect-error This does not exist outside of polyfill which this is doing
    global.Promise.withResolvers = function () {
      let resolve, reject
      const promise = new Promise((res, rej) => {
        resolve = res
        reject = rej
      })
      return { promise, resolve, reject }
    }
  }
}

pdfjs.GlobalWorkerOptions.workerSrc =
  window.location.origin + '/pdf.worker.min.mjs'

type FilePdfReactProps = {
  url: string
  nombre?: string
  tipo?: string
  id?: string
}
interface PdfProp {
  file?: FilePdfReactProps
  fileObjeto?: { archivo: File; id: string }
  fileBase64?: { base64: string; nombre?: string; id?: string }
  altura?: number
  alto?: string
  ancho?: string
  anchoInicial?: number
  flexDirectionColumn?: boolean
  incrementoAltura?: number
  scrollBehavior?: 'auto' | 'instant' | 'smooth'
  autoajustable?: boolean
  bgcolor?: string
  tipoPeticion?: 'post' | 'get'
  mostrarMensajeZoom?: boolean
  ajusteCompleto?: boolean
}

const PdfPreviewReact: FC<PdfProp> = ({
  //archivo = null,
  file,
  fileObjeto,
  fileBase64,
  altura = 400,
  incrementoAltura = 100,
  scrollBehavior = 'instant',
  alto = '100%',
  ancho = '100%',
  flexDirectionColumn = true,
  autoajustable = true,
  bgcolor,
  tipoPeticion,
  mostrarMensajeZoom = true,
  ajusteCompleto = false,
}) => {
  const theme = useTheme()
  const bgColorSeleccionado = bgcolor
    ? bgcolor
    : theme.palette.mode === 'dark'
      ? theme.palette.background.paper
      : theme.palette.grey[300]
  const [numPages, setNumPages] = useState<number>(0)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [pageHeight, setPageHeight] = useState(altura)
  const [pageWidth, setPageWidth] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const pdfContainerRef = useRef<HTMLElement>(null)
  const [pageDisplay, setPageDisplay] = useState<number>(0)
  const [pageAnchoInicial, setPageAnchoInicial] = useState(altura)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [historialArchivos, setHistorialArchivos] = useState<
    { archivo: File; id: string }[]
  >([])
  const [archivo, setArchivo] = useState<File | null>(null)
  const [noDisponiblePDF, setNoDisponiblePDF] = useState<boolean>(false)
  const [mensajeNoDisponible, setMensajeNoDisponible] = useState(
    'Archivo PDF no disponible'
  )

  //limites del zoom eh incremento
  const [minHeightZoom, setMinHeightZoom] = useState(100)
  const [maxHeightZoom, setMaxHeightZoom] = useState(3500)
  const [zoomText, setZoomText] = useState('')
  const cantidadMaxMinZoom = 14

  const { cargoSeleccionado } = useAuth()

  //Obtenemos el pdf
  const obtenerDocumentoPrincipal = async () => {
    //para la variable file
    if (file && file.url) {
      setArchivo(null)
      setLoading(true)
      const existeHistorial = historialArchivos.find(
        (item) => item.id === `id-${file.url}`
      )
      if (existeHistorial) {
        setArchivo(existeHistorial.archivo)
        setLoading(false)
        return setNoDisponiblePDF(false)
      }
      const url = `${file.url}?realizarAccionComo=${cargoSeleccionado}`
      const { esCorrecto, datos, mensaje } = await sesionPeticionDatosPDF({
        url: url,
        formatoRespuesta: 'blobURL',
        ...(tipoPeticion && { tipo: tipoPeticion }),
      })

      if (mensaje) {
        setMensajeNoDisponible(mensaje)
      }

      if (!esCorrecto || !datos?.blobURL) {
        setLoading(false)
        return setNoDisponiblePDF(true)
      }
      const fileComvertido = await convertirBlobAFile(datos.blobURL, file)
      setArchivo(fileComvertido)
      actualizarHistorial(fileComvertido, `id-${file.url}`)
      setLoading(false)
    }
    //para la variable fileObjeto
    if (fileObjeto) {
      setLoading(true)
      setArchivo(fileObjeto.archivo)
      actualizarHistorial(fileObjeto.archivo, fileObjeto.id)
      setLoading(false)
    }

    //para la variable fileBase64
    if (fileBase64) {
      setLoading(true)
      const fileComvertido = convertirBase64AFile(
        limpiarCabeceraBase64(fileBase64.base64),
        { nombre: fileBase64.nombre || 'documento-londra' }
      )
      setArchivo(fileComvertido)
      setLoading(false)
      if (fileComvertido) {
        return setNoDisponiblePDF(false)
      }
    }
  }

  const actualizarHistorial = (archivo: File | null, id: string) => {
    if (archivo && historialArchivos.length < 10) {
      const nuevoArchivo = { archivo, id }
      setHistorialArchivos([nuevoArchivo, ...historialArchivos])
    }
  }

  const convertirBase64AFile = (
    base64: string,
    file: { nombre?: string; tipo?: string }
  ): File | null => {
    try {
      // Convertir base64 a Blob
      const base64ToBlob = (base64: string, contentType: string) => {
        const byteCharacters = atob(base64)
        const byteNumbers = new Array(byteCharacters.length)
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i)
        }
        const byteArray = new Uint8Array(byteNumbers)
        return new Blob([byteArray], { type: contentType })
      }

      const blob = base64ToBlob(base64, 'application/pdf')
      const fileName = obtenerNombreArchivo(file.nombre)
      return new File([blob], fileName, {
        type: 'application/pdf',
      })
    } catch (error) {
      setNoDisponiblePDF(true)
      return null
    }
  }

  const convertirBlobAFile = async (
    blobUrl: string,
    file: { nombre?: string; tipo?: string }
  ): Promise<File | null> => {
    try {
      const response = await fetch(blobUrl)
      const blob = await response.blob()
      const fileName = obtenerNombreArchivo(file.nombre)
      return new File([blob], fileName, {
        type: 'application/pdf',
      })
    } catch (error) {
      setNoDisponiblePDF(true)
      return null
    }
  }

  const obtenerNombreArchivo = (nombre?: string): string => {
    if (nombre?.toLowerCase().endsWith('.pdf')) {
      return nombre.slice(0, -4)
    }
    return nombre || 'documento-londra'
  }

  const limpiarCabeceraBase64 = (base64: string): string => {
    const prefix = 'data:application/pdf;base64,'
    if (base64.startsWith(prefix)) {
      return base64.slice(prefix.length)
    }
    return base64
  }

  //actualiza el numero de pagina al scrollear
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const cardContainer = event.target as HTMLDivElement
    const scrollTop = cardContainer.scrollTop
    const newPage = Math.floor(scrollTop / pageHeight) + 1
    if (newPage !== currentPage) {
      setCurrentPage(newPage)
      setPageDisplay(newPage)
    }
  }

  const centerHorizontalScroll = () => {
    if (pdfContainerRef.current) {
      const container = pdfContainerRef.current
      const scrollWidth = container.scrollWidth
      const clientWidth = container.clientWidth
      const centerPosition = (scrollWidth - clientWidth) / 2
      container.scrollLeft = centerPosition
    }
  }

  const actualizarDatos = () => {
    setPageHeight(pageAnchoInicial)
    centerHorizontalScroll()
  }

  const onDocumentLoadSuccess = ({ numPages }: DocumentCallback) => {
    setNumPages(numPages)
    setPageDisplay(1)
    setLoading(false)
  }

  const renderLoadingPagina = (dentroPagina?: boolean) => {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress size={30} />
        <Typography
          sx={{
            textAlign: 'center',
            color: dentroPagina ? '#000' : {},
          }}
          variant={'subtitle2'}
        >
          Cargando PDF
        </Typography>
      </Box>
    )
  }

  const ActualizarAnchoCard = async () => {
    if (!cardRef.current || !autoajustable || !archivo) return

    try {
      const { width, height } = await (async () => {
        const pdfDocument = await pdfjs.getDocument({
          data: await archivo.arrayBuffer(),
        }).promise
        const firstPage = await pdfDocument.getPage(1)
        return firstPage.getViewport({ scale: 1 })
      })()

      const modalWidth = cardRef.current.offsetWidth
      const modalHeight = cardRef.current.offsetHeight
      if (ajusteCompleto) {
        const esHorizontal = width > height

        let newHeight, newWidth

        if (esHorizontal) {
          newHeight = modalHeight * 0.9
          const ratio = newHeight / height
          newWidth = width * ratio

          if (newWidth > modalWidth * 0.9) {
            newWidth = modalWidth * 0.9
            newHeight = Math.floor(newWidth * (height / width))
          }
        } else {
          newHeight = Math.floor(
            Math.min((height / modalHeight) * modalHeight, modalHeight * 0.9)
          )
        }

        setPageHeight(newHeight)
        setPageAnchoInicial(newHeight)
        setMinHeightZoom(newHeight - incrementoAltura * cantidadMaxMinZoom)
        setMaxHeightZoom(newHeight + incrementoAltura * cantidadMaxMinZoom)
      } else {
        const currentWidth = modalWidth
        const dimension = Math.min(
          currentWidth * 0.9,
          width > height ? 1360 : 1080
        )

        const newHeight = Math.floor(dimension * (height / width))

        setPageHeight(newHeight)
        setPageAnchoInicial(newHeight)
        setMinHeightZoom(dimension - incrementoAltura * cantidadMaxMinZoom)
        setMaxHeightZoom(dimension + incrementoAltura * cantidadMaxMinZoom)
      }

      centerHorizontalScroll()
    } catch (error) {
      imprimir('Error processing PDF:', error)
    }
  }

  useEffect(() => {
    ActualizarAnchoCard()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [archivo])

  useEffect(() => {
    obtenerDocumentoPrincipal()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileObjeto?.archivo, file?.url, fileBase64?.base64])

  useEffect(() => {
    const calculateZoomText = () => {
      if (pageHeight > pageAnchoInicial) {
        const overIncrement = Math.ceil(
          (pageHeight - pageAnchoInicial) / incrementoAltura
        )
        return `Aumentado x${overIncrement}`
      } else if (pageHeight < pageAnchoInicial) {
        const underIncrement = Math.ceil(
          (pageAnchoInicial - pageHeight) / incrementoAltura
        )
        return `Reducido x${underIncrement}`
      } else {
        return ''
      }
    }
    let newZoomText = ''

    if (mostrarMensajeZoom) {
      newZoomText = calculateZoomText()
    }
    setZoomText(newZoomText)

    const timer = setTimeout(() => {
      setZoomText('')
    }, 1500)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageHeight])

  return (
    <Card
      ref={cardRef}
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        height: alto,
        width: ancho,
        borderRadius: 0,
        bgcolor: bgColorSeleccionado,
        border: `1px solid ${bgColorSeleccionado}`,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          mt: '50px',
          ml: '10px',
          zIndex: 2,
          display: 'flex',
        }}
      >
        {zoomText && (
          <Box display={'flex'} maxWidth={'100%'} alignItems={'center'}>
            <Icono
              sx={{
                display: 'inline-block',
                color: '#fff',
                textShadow: `
                1px 1px 0 ${theme.palette.primary.main}, 
                -1px -1px 0 ${theme.palette.primary.main}, 
                1px -1px 0 ${theme.palette.primary.main}, 
                -1px 1px 0 ${theme.palette.primary.main}
              `,
              }}
            >
              {zoomText.includes('aumentado') ? 'zoom_in' : 'zoom_out'}
            </Icono>
            <Typography
              color={'primary'}
              variant={'h6'}
              sx={{
                display: 'inline-block',
                color: '#fff',
                textShadow: `
                1px 1px 0 ${theme.palette.primary.main}, 
                -1px -1px 0 ${theme.palette.primary.main}, 
                1px -1px 0 ${theme.palette.primary.main}, 
                -1px 1px 0 ${theme.palette.primary.main}
              `,
              }}
            >
              {zoomText}
            </Typography>
          </Box>
        )}
      </Box>

      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        flexWrap={'wrap'}
        maxHeight={'40px'}
        borderBottom={`2px solid ${theme.palette.divider}`}
      >
        {pageAnchoInicial >= 500 && (
          <PdfPaginacion
            archivo={archivo}
            currentPage={currentPage}
            numPages={numPages}
            pageDisplay={pageDisplay}
            setPageDisplay={setPageDisplay}
            scrollBehavior={scrollBehavior}
          />
        )}

        <PdfAcciones
          archivo={archivo}
          pageHeight={pageHeight}
          setPageHeight={setPageHeight}
          minHeight={minHeightZoom}
          maxHeight={maxHeightZoom}
          incrementoAltura={incrementoAltura}
          setLoading={setLoading}
          currentPage={currentPage}
          setPageWidth={setPageWidth}
          actualizarDatos={actualizarDatos}
          pageAnchoInicial={pageAnchoInicial}
        />
      </Box>

      {noDisponiblePDF ? (
        <RecursoNoDisponible mensaje={mensajeNoDisponible} centrar />
      ) : (
        <>
          {loading && <LinearProgress />}
          {archivo && !loading ? (
            <Box
              onScroll={handleScroll}
              id="pdf-container"
              sx={{
                overflowY: 'auto',
                overflowX: 'auto',
                flexGrow: 1,
                position: 'relative',
                boxSizing: 'border-box',
                justifyContent: 'center',
                scrollMargin: '',
                width: '100%',
                background: theme.palette.divider,
              }}
              ref={pdfContainerRef}
            >
              <Document
                file={archivo}
                onLoadSuccess={onDocumentLoadSuccess}
                loading=""
                onLoadError={(error) => {
                  imprimir(error)
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    width: '100%',
                    flexDirection: flexDirectionColumn ? 'column' : 'row',
                    minWidth: '100%',
                  }}
                >
                  {Array.from(new Array(numPages), (_, index) => (
                    <Box
                      key={`page_${index + 1}`}
                      id={`page_${index + 1}`}
                      sx={{
                        display: 'inline-flex',
                        mt: 0.7,
                        mb: 0.7,
                      }}
                      height={`${pageHeight}px`}
                    >
                      <LazyLoad
                        height={`${pageHeight * cantidadMaxMinZoom}px`}
                        overflow
                        offset={800}
                        style={{
                          marginLeft: 'auto',
                          marginRight: 'auto',
                          boxSizing: 'border-box',
                          background: theme.palette.divider,
                        }}
                      >
                        <Page
                          pageNumber={index + 1}
                          renderTextLayer={false}
                          renderAnnotationLayer={false}
                          loading={
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                height: `${pageHeight - 1}px`,
                                width: `${pageWidth}px`,
                              }}
                            >
                              {renderLoadingPagina(true)}
                            </Box>
                          }
                          height={pageHeight - 1}
                          scale={1}
                        />
                      </LazyLoad>
                    </Box>
                  ))}
                </Box>
              </Document>
            </Box>
          ) : (
            <Box
              sx={{
                height: '100%',
                minHeight: '200px',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: theme.palette.divider,
              }}
            >
              {renderLoadingPagina()}
            </Box>
          )}
        </>
      )}

      {pageAnchoInicial < 500 && (
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          flexWrap="wrap"
          sx={{
            position: 'relative',
            bottom: 0,
            borderTop: `2px solid ${theme.palette.divider}`,
          }}
        >
          <PdfPaginacion
            archivo={archivo}
            currentPage={currentPage}
            numPages={numPages}
            pageDisplay={pageDisplay}
            setPageDisplay={setPageDisplay}
            scrollBehavior={scrollBehavior}
          />
        </Box>
      )}
    </Card>
  )
}

export default PdfPreviewReact
