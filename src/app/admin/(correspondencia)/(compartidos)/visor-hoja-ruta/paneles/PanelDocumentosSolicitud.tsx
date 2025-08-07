import { Box, Skeleton, Stack } from '@mui/material'
import { useHojaRuta } from '@/context/HojaRutaProvider'
import { useRef } from 'react'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import CardResumenHojaRuta from '../../card-resumen-hoja-ruta/CardResumenHojaRuta'
import { CardAdjuntosDocumento } from '../../card-adjuntos-documento/CardAdjuntosDocumento'

type Props = {
  esDoblePanel?: boolean
}

export const PanelDocumentosSolictud = ({ esDoblePanel }: Props) => {
  const { hojaRuta, cargandoHojaRuta, pestanias, archivosPendientesDescarga } =
    useHojaRuta()
  const eliminarRef = useRef<ConfirmRef>(null)

  const skeletonPanelIzquierdo = () => {
    return (
      <Stack spacing={1} sx={{ m: 2 }}>
        <Skeleton variant="rounded" height={60} />
        <Skeleton variant="rounded" height={60} />
        <Skeleton variant="rounded" height={60} />
      </Stack>
    )
  }

  const renderSeccionResumenHojaRuta = () => {
    if (!hojaRuta) return <></>

    return (
      <Box p={2}>
        <CardResumenHojaRuta esDoblePanel={esDoblePanel} datos={hojaRuta} />
      </Box>
    )
  }

  const renderSeccionAdjuntosHojaRuta = () => {
    return pestanias.map((pestania) => {
      if (pestania.metadatos.doc) {
        return (
          <Box key={pestania.metadatos.doc.id} width={'100%'} px={2} pb={2}>
            <CardAdjuntosDocumento
              mobile
              datos={{
                adjuntos: pestania.metadatos.doc.adjuntos.map((adj) => {
                  return {
                    ...adj,
                    descargado: !archivosPendientesDescarga.some(
                      (filename) => filename === adj.nombreUUID
                    ),
                  }
                }),
              }}
            />
          </Box>
        )
      }
    })
  }

  return (
    <>
      <Box>
        {cargandoHojaRuta && skeletonPanelIzquierdo()}
        {!cargandoHojaRuta && renderSeccionResumenHojaRuta()}
        {!cargandoHojaRuta && renderSeccionAdjuntosHojaRuta()}
      </Box>
      <ConfirmDialog ref={eliminarRef} />
    </>
  )
}
