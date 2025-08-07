import { useHojaRuta } from '@/context/HojaRutaProvider'
import {
  Box,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  AccionItem,
  AccionPermitida,
  DocumentoInfo,
} from '@/types/hojaRutaTypes'
import { Hoja } from '@/app/admin/(configuracion)/tipos-documento/[id]/ui/Hoja'
import { DerivarRef, FormDialogDerivar } from './ui/FormDialogDerivar'
import { Fragment, useEffect, useRef, useState } from 'react'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { LayoutDoblePanelV2 } from './LayoutDoblePanelV2'
import { PanelDocumentosSolictud } from './PanelDocumentosSolicitud'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { imprimir } from '@/utils/imprimir'
import dynamic from 'next/dynamic'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)
export type RevisionFormModel = {
  observacion: string
}

export const PanelRevisionSolicitud = () => {
  const {
    pestanias,
    vistaHTML,
    vistaPDF,
    cambiarVistaPDF,
    cambiarVistaHTML,
    cargandoVistaPrevia,
    cargandoHojaRuta,
    obtenerDocumentoSeleccionado,
    obtenerDocumentoHTML,
    obtenerDocumentoPDF,
    obtenerAdjuntoPDF,
    obtenerAdjuntoSeleccionado,
    procesandoAccion,
    accionDerivarSolicitud,
    hojaRuta,
    panelDerecho,
    abrirPanelDerecho,
    cerrarPanelDerecho,
    cerrarModalVistaPrevia,
    panelIzquierdo,
    verificarCierreSolicitud,
    cerrarSolicitud,
  } = useHojaRuta()
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const dimensionPanelInicial: number[] = [30, 70]
  const [dimensionPanel, setDimensionPanel] = useState<number[]>(
    dimensionPanelInicial
  )
  const derivarRef = useRef<DerivarRef>(null)
  const confirmRef = useRef<ConfirmRef>(null)

  const { cambiarDeRuta } = useProgresoLinealPagina()
  const skeletonPanelPrincipal = () => {
    return (
      <Stack spacing={1} sx={{ m: 4 }}>
        <Skeleton variant="rectangular" height={'1200px'} />
      </Stack>
    )
  }

  const armarAccionesHojaRuta = (): AccionItem[] => {
    const acciones: AccionItem[] = []
    if (!hojaRuta) return []

    if (hojaRuta.accionesPermitidas?.visor?.includes(AccionPermitida.DERIVAR)) {
      acciones.push({
        name: 'derivar',
        icono: 'send',
        label: 'Derivar',
        variant: 'contained',
        tipoAccion: 'boton',
        disabled: procesandoAccion,
        onClick: () => {
          if (!hojaRuta) return
          derivarRef.current?.open({
            idHojaRuta: hojaRuta.id,
            citeHojaRuta: hojaRuta.cite,
            mostrarReferencias: true,
            onAceptarClick: async (datosForm) => {
              if (!hojaRuta) return false
              const success = await accionDerivarSolicitud(
                hojaRuta.id,
                datosForm
              )
              if (success) {
                cambiarDeRuta('/admin/bandeja')
              }
              return success
            },
          })
        },
      })
      acciones.push({
        name: 'divider_boton_principal',
        label: '',
        tipoAccion: 'divider_vertical',
      })
    }

    if (
      hojaRuta.accionesPermitidas?.visor?.includes(
        AccionPermitida.CERRAR_SOLICITUD
      )
    ) {
      acciones.push({
        name: 'cerrar',
        icono: 'lock',
        label: 'Cerrar solicitud',
        color: 'error',
        variant: 'outlined',
        tipoAccion: 'boton',
        disabled: procesandoAccion,
        onClick: async () => {
          const { sePuedeCerrar, mostrarAdvertencia, advertencia } =
            await verificarCierreSolicitud(hojaRuta.id)
          if (!sePuedeCerrar) return
          confirmRef.current?.open({
            title: 'Cerrar solicitud',
            message: mostrarAdvertencia ? advertencia : undefined,
            formEnabled: true,
            onAccept: async (datosConfirmacion) => {
              const success = await cerrarSolicitud(
                hojaRuta.id,
                datosConfirmacion.mensaje || ''
              )
              if (success) {
                cambiarDeRuta('/admin/bandeja')
              }
            },
          })
        },
      })
      acciones.push({
        name: 'divider_boton_principal',
        label: '',
        tipoAccion: 'divider_vertical',
      })
    }

    acciones.push({
      name: 'modo_visualizacion',
      label: '',
      icono: '',
      tipoAccion: 'boton_seleccionable',
      variant: 'outlined',
      disabled: procesandoAccion,
      botonSeleccionableItems: [
        {
          name: 'vista_previa_html',
          label: 'Revisión',
          icono: 'visibility',
          tipoAccion: 'boton',
          variant: 'outlined',
          seleccionado: vistaHTML,
          disabled: procesandoAccion,
          onClick: () => {
            cambiarVistaHTML()
            abrirPanelDerecho()
          },
        },
        {
          name: 'vista_previa_pdf',
          label: 'Ver PDF',
          icono: 'picture_as_pdf',
          tipoAccion: 'boton',
          variant: 'outlined',
          seleccionado: vistaPDF,
          disabled: procesandoAccion,
          onClick: () => {
            cambiarVistaPDF()
            abrirPanelDerecho()
          },
        },
      ],
    })

    if (panelDerecho) {
      acciones.push({
        name: 'cerrar_panel',
        icono: 'visibility',
        label: 'Ocultar vista previa',
        variant: 'contained',
        tipoAccion: 'boton',
        onClick: () => {
          setDimensionPanel([100, 0])
          cerrarPanelDerecho()
          cerrarModalVistaPrevia()
        },
      })
    } else {
      acciones.push({
        name: 'abrir_panel',
        icono: 'visibility_off',
        label: 'Mostrar vista previa',
        variant: 'outlined',
        tipoAccion: 'boton',
        onClick: () => {
          abrirPanelDerecho()
          setDimensionPanel([0, 100])
        },
      })
    }

    return acciones
  }

  const renderVistaHTML = (info: DocumentoInfo) => {
    const html = obtenerDocumentoHTML(info.id)
    return (
      <Box height={'100%'} overflow={'auto'}>
        <Box p={xs || sm ? 1 : panelIzquierdo ? 2 : 4}>
          <Hoja>
            <Box dangerouslySetInnerHTML={{ __html: html }} />
          </Hoja>
        </Box>
      </Box>
    )
  }

  const renderVistaPDF = (info: DocumentoInfo) => {
    const base64 = obtenerDocumentoPDF(info.id)
    if (!base64) {
      return renderArchivoPDFNoDisponible()
    }
    return (
      <Box
        sx={{
          height: '100%',
          width: '100%',
        }}
      >
        <Box
          sx={{
            height: '100%',
            overflow: 'auto',
            width: '100%',
          }}
        >
          <PdfPreviewReact
            fileBase64={{ base64, nombre: info.cite, id: info.id }}
          />
        </Box>
      </Box>
    )
  }

  const renderVistaPreviaDocumento = (info: DocumentoInfo) => {
    return (
      <Box
        overflow={'auto'}
        width={'100%'}
        height={'100%'}
        position={'relative'}
      >
        {!cargandoVistaPrevia && (
          <>
            {vistaHTML && renderVistaHTML(info)}
            {vistaPDF && renderVistaPDF(info)}
          </>
        )}
      </Box>
    )
  }

  const renderArchivoPDFNoDisponible = () => {
    return (
      <Box
        display={'flex'}
        justifyContent={'center'}
        alignItems={'center'}
        height={'100%'}
        px={4}
        sx={{ color: theme.palette.text.disabled }}
      >
        <Typography variant="h5" color={'inherit'} align="center">
          Archivo PDF no disponible
        </Typography>
      </Box>
    )
  }

  const renderContenidoPestanias = () => {
    return (
      <>
        {pestanias.map((pestania) => {
          if (pestania.metadatos.doc) {
            return (
              <Box
                key={`doc_${pestania.metadatos.doc.id}`}
                sx={{
                  visibility: pestania.seleccionado ? 'visible' : 'hidden',
                  height: pestania.seleccionado ? '100%' : '0',
                  overflow: pestania.seleccionado ? undefined : 'hidden',
                }}
              >
                <Box
                  display={'flex'}
                  flexDirection={'column'}
                  justifyContent={'center'}
                  alignItems={'center'}
                  height={'100%'}
                  minWidth={'350px'}
                >
                  {renderVistaPreviaDocumento(pestania.metadatos.doc)}
                </Box>
              </Box>
            )
          }
          if (pestania.metadatos.adj) {
            const base64 = obtenerAdjuntoPDF(pestania.metadatos.adj.id)
            if (!base64) {
              return (
                <Fragment key={`adj_${pestania.metadatos.adj.id}`}>
                  {renderArchivoPDFNoDisponible()}
                </Fragment>
              )
            }
            return (
              <Box
                key={`adj_${pestania.metadatos.adj.id}`}
                sx={{
                  visibility: pestania.seleccionado ? 'visible' : 'hidden',
                  height: pestania.seleccionado ? '100%' : '0',
                  overflow: pestania.seleccionado ? undefined : 'hidden',
                }}
              >
                <Box
                  display={'flex'}
                  justifyContent={'center'}
                  width={'100%'}
                  height={'100%'}
                >
                  <Box height={'100%'} p={4} width={'100%'}>
                    <iframe
                      src={`data:application/pdf;base64,${base64}`}
                      height="100%"
                      width="100%"
                    />
                  </Box>
                </Box>
              </Box>
            )
          }
          return <></>
        })}
        {!obtenerDocumentoSeleccionado() && !obtenerAdjuntoSeleccionado() && (
          <Box
            display={'flex'}
            justifyContent={'center'}
            alignItems={'center'}
            height={'100%'}
            px={4}
            sx={{ color: theme.palette.text.disabled }}
          >
            <Typography variant="h5" color={'inherit'} align="center">
              Selecciona un documento o un archivo adjunto
            </Typography>
          </Box>
        )}
      </>
    )
  }
  const calculateDimensionPanel = () => {
    if (xs || sm) {
      return panelDerecho ? [0, 100] : [100, 0]
    } else if (panelDerecho) {
      return dimensionPanelInicial
    } else if (!panelDerecho) {
      return [100, 0]
    } else if (panelDerecho) {
      return [0, 100]
    } else {
      return [50, 50]
    }
  }

  useEffect(() => {
    imprimir('🎨 Actualizando vista de paneles')
    const newDimensionPanel = calculateDimensionPanel()
    if (JSON.stringify(newDimensionPanel) !== JSON.stringify(dimensionPanel)) {
      setDimensionPanel(newDimensionPanel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xs, sm, panelDerecho])

  return (
    <>
      <Box
        sx={{
          width: '100%',
          height: `100%`,
        }}
      >
        <Box>
          <TituloTabla
            tituloPrincipal={`Solicitudes`}
            tituloSecundario={hojaRuta?.cite || <>&nbsp;</>}
            mostrarVolverAtras
            loading={cargandoHojaRuta}
            acciones={armarAccionesHojaRuta()}
            mostrarSiempreTituloSecundario
            AccionesAutomatico
            flexWrap
          />
        </Box>

        <Box
          sx={{
            height: `calc(100vh - ${xs ? '170px' : '145px'})`,
            overflow: 'auto',
          }}
        >
          <LayoutDoblePanelV2
            tipoPanel={'SOLICITUD'}
            dimensionPanel={dimensionPanel}
            overflowPanelDerecho={'auto'}
            borderDerecho={true}
            panelPrincipal={
              <Box height={'100%'}>
                <PanelDocumentosSolictud esDoblePanel={panelDerecho} />
              </Box>
            }
            panelDerecho={
              panelDerecho && (
                <Box
                  sx={{
                    height: '100%',
                    overflow: 'auto',
                  }}
                >
                  {(cargandoVistaPrevia || cargandoHojaRuta) &&
                    skeletonPanelPrincipal()}

                  {!(cargandoVistaPrevia || cargandoHojaRuta) &&
                    renderContenidoPestanias()}
                </Box>
              )
            }
          />
        </Box>
      </Box>
      <FormDialogDerivar ref={derivarRef} />
      <ConfirmDialog ref={confirmRef} />
    </>
  )
}
