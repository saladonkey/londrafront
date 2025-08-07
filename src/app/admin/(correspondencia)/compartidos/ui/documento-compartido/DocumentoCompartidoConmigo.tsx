'use client'
import { useDocumento } from '@/context/DocumentoProvider'
import React from 'react'
import { Box, Skeleton, useTheme } from '@mui/material'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { Hoja } from '@/app/admin/(configuracion)/tipos-documento/[id]/ui/Hoja'
import { TabNavegacionV2 } from '@/components/TabNavegacion/TabNavegacionV2'
import HideNavBarCustom from '@/components/navbars/HideNavBarCustom'
import { AccionItem } from '@/types/hojaRutaTypes'
import { ListaAcciones } from '@/components/datatable/ListaAcciones'
import dynamic from 'next/dynamic'
const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)

type Props = { mostrarTab?: boolean }

export const DocumentoCompartidoConmigo = ({ mostrarTab = false }: Props) => {
  const theme = useTheme()
  const {
    cargandoDocumento,
    vistaHTML,
    vistaPDF,
    procesandoAccion,
    activarVistaPDF,
    activarVistaHTML,
    obtenerDocumentoFORM,
    obtenerDocumentoPDF,
    obtenerDocumentoHTML,
  } = useDocumento()

  const skeletonPanelPrincipal = () => {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          width: '100%',
          gap: 2,
          p: 2,
        }}
      >
        <Skeleton variant="rectangular" height={'10%'} width={'100%'} />
        <Skeleton variant="rectangular" height={'90%'} width={'100%'} />
      </Box>
    )
  }

  const armarAccionesDocumento = (): AccionItem[] => {
    const acciones: AccionItem[] = []
    const documento = obtenerDocumentoFORM()
    if (!documento) return []

    acciones.push({
      name: 'modo_visualizacion',
      label: '',
      icono: '',
      tipoAccion: 'boton_seleccionable',
      variant: 'outlined',
      color: 'primary',
      disabled: procesandoAccion,
      botonSeleccionableItems: [
        {
          name: 'vista_previa',
          label: 'Vista previa',
          icono: 'visibility',
          tipoAccion: 'boton',
          variant: 'outlined',
          seleccionado: vistaHTML,
          disabled: procesandoAccion || documento.id === '0',
          onClick: () => activarVistaHTML(documento),
        },
        {
          name: 'vista_previa_pdf',
          label: 'Ver PDF',
          icono: 'picture_as_pdf',
          tipoAccion: 'boton',
          variant: 'outlined',
          seleccionado: vistaPDF,
          disabled: procesandoAccion || documento.id === '0',
          onClick: () => activarVistaPDF(documento),
        },
      ],
    })
    return acciones
  }

  const renderVistaHTML = () => {
    const documento = obtenerDocumentoFORM()
    if (!documento && cargandoDocumento) {
      return skeletonPanelPrincipal()
    }

    const html = obtenerDocumentoHTML()
    return (
      <Box
        sx={{
          py: { xs: 0.5, sm: 1.5 },
          px: { xs: 0.5, sm: 1 },
          minWidth: '200px',
          overflow: 'auto',
          height: '100%',
          width: '100%',
        }}
      >
        <Hoja>
          <Box dangerouslySetInnerHTML={{ __html: html }} />
        </Hoja>
      </Box>
    )
  }

  const renderVistaPDF = () => {
    const base64 = obtenerDocumentoPDF()
    return (
      <Box
        sx={{
          height: '100%',
          width: '100%',
          px: 1,
          pb: 1,
        }}
      >
        {base64 ? (
          <PdfPreviewReact fileBase64={{ base64 }} />
        ) : (
          <RecursoNoDisponible mensaje="Archivo PDF no disponible" centrar />
        )}
      </Box>
    )
  }

  const containerRef = React.useRef<HTMLDivElement>(null)

  return (
    <Box
      ref={containerRef}
      sx={{
        bgcolor: theme.palette.background.default,
        border: `solid ${theme.palette.divider} 1px`,
        overscrollBehavior: 'none',
        position: 'relative',
        overflow: 'auto',
        height: '100%',
        width: '100%',
        ...(vistaPDF && {
          display: 'flex',
          flexDirection: 'column',
        }),
      }}
    >
      <HideNavBarCustom
        childrenNavbar={
          <>
            {mostrarTab && (
              <TabNavegacionV2
                flexWrap={true}
                justifyContent="right"
                scrollable={true}
                loading={cargandoDocumento || procesandoAccion}
                itemSeleccionado={vistaPDF ? 1 : 0}
                onChange={(tabIndex) => {
                  const documento = obtenerDocumentoFORM()
                  if (!documento) return Promise.resolve(true)
                  if (tabIndex === 1) activarVistaPDF(documento)
                  if (tabIndex === 0) activarVistaHTML(documento)
                  return Promise.resolve(true)
                }}
                items={[{ label: 'Vista html' }, { label: 'Vista Pdf' }]}
                ocultarFondo
              />
            )}

            {!mostrarTab && (
              <Box id={'acciones-tabla'} sx={{ display: 'flex', p: 1 }}>
                <Box ml={'auto'}>
                  <ListaAcciones
                    name="acciones-tabla"
                    acciones={armarAccionesDocumento() || []}
                    cantidadAccionesVisible={2}
                    variant={'text'}
                  />
                </Box>
              </Box>
            )}
          </>
        }
        disableHide={vistaPDF}
        target={containerRef}
      />

      <Box
        sx={{
          overflow: 'auto',
          display: 'flex',
          flexGrow: 1,
        }}
      >
        {cargandoDocumento ? (
          skeletonPanelPrincipal()
        ) : (
          <>
            {vistaHTML && renderVistaHTML()}
            {vistaPDF && renderVistaPDF()}
          </>
        )}
      </Box>
    </Box>
  )
}
