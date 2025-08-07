import { IconoBoton } from '@/components/botones/IconoBoton'
import { useHojaRuta } from '@/context/HojaRutaProvider'
import { Box, Typography, useTheme } from '@mui/material'
import { AccionItem, PestaniaInfo } from '@/types/hojaRutaTypes'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { Constantes } from '@/config/Constantes'
import { useRouter } from 'next/navigation'
import { PanelPestanias } from '@/components/pestanias/PanelPestanias'

type Props = {
  titulo?: string
  acciones?: AccionItem[]
  mostrarPestanias?: boolean
  loading?: boolean
  mostrarBotonVolverAtras?: boolean
  accionVolver?: () => void
  accionVolverLabel?: string
}

export const PanelTitulo = ({
  titulo,
  acciones,
  mostrarPestanias,
  loading,
  mostrarBotonVolverAtras,
  accionVolver,
  accionVolverLabel,
}: Props) => {
  const theme = useTheme()
  const {
    pestanias,
    obtenerDocumentoSeleccionado,
    obtenerAdjuntoSeleccionado,
    seleccionarDocumento,
    abrirDocumento,
    cerrarDocumento,
    seleccionarAdjunto,
    abrirAdjunto,
    cerrarAdjunto,
    cargandoHojaRuta,
    cargandoVistaPrevia,
    procesandoAccion,
    resumenSeleccionado,
    seleccionarResumen,
  } = useHojaRuta()

  const router = useRouter()

  const armarPestainasAdicionales = (): PestaniaInfo[] => {
    const nuevasPestanias: PestaniaInfo[] = []

    nuevasPestanias.push({
      name: 'pestania_resumen_hojaruta',
      titulo: 'Resumen',
      fijo: true,
      metadatos: {},
      seleccionado: resumenSeleccionado,
      onClick: () => seleccionarResumen(),
    })

    return nuevasPestanias
  }

  return (
    <Box
      position={'relative'}
      height="100%"
      display={'flex'}
      sx={{
        backgroundColor:
          theme.palette.mode === 'dark'
            ? theme.palette.background.paper
            : theme.palette.primary.main,
        backgroundImage: `url(${Constantes.sitePath}/img/mask-banner-grayscale.png)`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center center',
        backgroundSize: 'cover',
        borderBottom: `solid ${
          theme.palette.mode === 'dark'
            ? theme.palette.primary.main
            : 'transparent'
        } 0px`,
      }}
    >
      {(accionVolver || mostrarBotonVolverAtras) && (
        <Box
          display={'flex'}
          alignItems={'center'}
          justifyContent={'left'}
          height={'100%'}
        >
          <IconoBoton
            key="accion_volver_atras"
            id="accion_volver_atras"
            accion={accionVolver ? accionVolver : () => router.back()}
            descripcion={accionVolverLabel || 'Volver atrás'}
            icono={'arrow_back'}
            texto={accionVolverLabel || 'Volver atrás'}
            iconoTooltipProps={{
              fontSize: 'small',
              sx: { color: theme.palette.grey[200] },
            }}
            variante="icono"
            buttonProps={{
              sx: {
                ml: 1,
                backgroundColor:
                  theme.palette.mode === 'dark'
                    ? theme.palette.primary.main
                    : theme.palette.grey[100],
                color:
                  theme.palette.mode === 'dark'
                    ? theme.palette.getContrastText(theme.palette.primary.main)
                    : 'black',
                '&:hover':
                  theme.palette.mode === 'dark'
                    ? undefined
                    : {
                        backgroundColor: theme.palette.grey[300],
                        borderColor: theme.palette.grey[500],
                        boxShadow: 'none',
                      },
              },
            }}
          />
        </Box>
      )}

      {titulo && (
        <Box
          display={'flex'}
          alignItems={'center'}
          justifyContent={'left'}
          height={'100%'}
          px={1}
          overflow={'hidden'}
          sx={{
            color:
              theme.palette.mode === 'dark'
                ? theme.palette.primary.main
                : theme.palette.getContrastText(theme.palette.primary.main),
          }}
        >
          <Typography noWrap color={'inherit'}>
            {titulo}
          </Typography>
        </Box>
      )}

      {/* PESTANIA DE DOCUMENTOS */}
      {mostrarPestanias && (
        <PanelPestanias
          pestanias={armarPestainasAdicionales().concat(
            pestanias.map((pestania) => ({
              ...pestania,
              seleccionado:
                !resumenSeleccionado && pestania.metadatos?.doc
                  ? obtenerDocumentoSeleccionado()?.id ===
                    pestania.metadatos.doc.id
                  : pestania.metadatos?.adj
                    ? obtenerAdjuntoSeleccionado()?.id ===
                      pestania.metadatos.adj.id
                    : false,
              onClick: () => {
                const doc = pestania.metadatos?.doc
                const adj = pestania.metadatos?.adj
                if (doc) return seleccionarDocumento(doc)
                if (adj && doc) return seleccionarAdjunto(adj.id, doc)
              },
              onDoubleClick: () => {
                const doc = pestania.metadatos?.doc
                const adj = pestania.metadatos?.adj
                if (doc) return abrirDocumento(doc)
                if (adj && doc) return abrirAdjunto(adj.id, doc)
              },
              onClose: () => {
                const doc = pestania.metadatos?.doc
                const adj = pestania.metadatos?.adj
                if (doc) return cerrarDocumento(doc.id)
                if (adj) return cerrarAdjunto(adj.id)
              },
            }))
          )}
        />
      )}

      {acciones && (
        <Box
          display={'flex'}
          alignItems={'center'}
          justifyContent={'right'}
          height={'100%'}
          px={1}
          ml={'auto'}
        >
          {acciones.map((accionItem, accionIndex) => {
            return (
              <IconoBoton
                key={accionIndex}
                id={`accion-panel-doc-${accionIndex}`}
                accion={() => accionItem.onClick && accionItem.onClick()}
                descripcion={accionItem.label}
                icono={accionItem.icono || ''}
                texto={accionItem.label}
                iconoTooltipProps={{
                  fontSize: 'small',
                  sx: { color: theme.palette.grey[200] },
                }}
                variante="icono"
                disabled={
                  accionItem.disabled ||
                  cargandoHojaRuta ||
                  cargandoVistaPrevia ||
                  procesandoAccion
                }
                buttonProps={{
                  sx: {
                    ml: 1,
                    backgroundColor:
                      theme.palette.mode === 'dark'
                        ? theme.palette.primary.main
                        : theme.palette.grey[100],
                    color:
                      theme.palette.mode === 'dark'
                        ? theme.palette.getContrastText(
                            theme.palette.primary.main
                          )
                        : 'black',
                    '&:hover':
                      theme.palette.mode === 'dark'
                        ? undefined
                        : {
                            backgroundColor: theme.palette.grey[300],
                            borderColor: theme.palette.grey[500],
                            boxShadow: 'none',
                          },
                  },
                }}
              />
            )
          })}
        </Box>
      )}

      <Box position={'absolute'} height={4} bottom={0} left={0} width={'100%'}>
        {loading && <ProgresoLineal />}
      </Box>
    </Box>
  )
}
