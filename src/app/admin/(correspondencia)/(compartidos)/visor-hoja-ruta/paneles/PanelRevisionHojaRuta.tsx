import { useHojaRuta } from '@/context/HojaRutaProvider'
import { Box, Skeleton, useMediaQuery, useTheme } from '@mui/material'
import {
  AccionItem,
  AccionPermitida,
  DocumentoInfo,
} from '@/types/hojaRutaTypes'
import { DerivarRef, FormDialogDerivar } from './ui/FormDialogDerivar'
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import CardResumenHojaRuta from '../../card-resumen-hoja-ruta/CardResumenHojaRuta'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { LayoutDoblePanelV2 } from './LayoutDoblePanelV2'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import {
  AsociarRef,
  FormNuevaAsociacion,
} from '../../form-nueva-asociacion/FormNuevaAsociacion'
import { PanelRevisionDocumento } from './PanelRevisionDocumento'
import { PanelEdicionDocumento } from './PanelEdicionDocumento'
import { useDocumento } from '@/context/DocumentoProvider'
import { TablaDocumentos, TablaDocumentosRef } from './ui/TablaDocumentos'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { imprimir } from '@/utils/imprimir'
import { CiteCustom } from '@/components/cite/CiteCustom'
import {
  ParamsConsultaType,
  QueryParamsType,
} from '@/context/QueryParamsProvider'
import { CriterioOrdenType } from '@/types/ordenTypes'
import CardResumenHojaRutaCompartido from '../../card-resumen-hoja-ruta/CardResumenHojaRutaCompartido'
import { IdRolEnum } from '@/config/Constantes'
import { useAuth } from '@/context/AuthProvider'

export type PanelRevisionRefProps = {
  refresh: (
    paramsConsulta: Partial<ParamsConsultaType>,
    _valorInicial: QueryParamsType
  ) => void
  inicializarTabla: (criteriosOrden: CriterioOrdenType[]) => void
}

type Props = { esCompartidoConmigo?: boolean }

const PanelRevisionHojaRutaComponent = (
  { esCompartidoConmigo }: Props,
  ref: React.Ref<PanelRevisionRefProps>
) => {
  const {
    procesandoAccion,
    hojaRuta,
    accionDerivarHojaRuta,
    accionDerivarSolicitud,
    panelDerecho,
    abrirPanelDerecho,
    cerrarPanelDerecho,
    panelIzquierdo,
    cerrarPanelIzquierdo,
    abrirPanelIzquierdo,
    actualizarEtiquetas,
    showOptions,
    setShowOptions,
  } = useHojaRuta()

  const { obtenerDocumentoFORM } = useDocumento()
  const { rolUsuario } = useAuth()

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const documento = obtenerDocumentoFORM()
  const esEdicion =
    (obtenerDocumentoFORM()?.accionesPermitidas?.editor || []).length > 0
  const dimensionPanelInicial: number[] = esEdicion ? [40, 60] : [30, 70]
  const [dimensionPanel, setDimensionPanel] = useState<number[]>(
    dimensionPanelInicial
  )

  const [panelIzquierdoEsMenor, setPanelIzquierdoEsMenor] =
    useState<boolean>(false)

  // INICIO - DATOS PARA TABLA DE DOCUMENTOS
  const [documentos, setDocumentos] = useState<DocumentoInfo[]>([])
  const [criteriosOrden, setCriteriosOrden] = useState<CriterioOrdenType[]>([])
  const [total, setTotal] = useState(0)
  // FIN - DATOS PARA TABLA DE DOCUMENTOS
  const tablaDocumentosRef = useRef<TablaDocumentosRef>(null)
  const derivarRef = useRef<DerivarRef>(null)
  const { cambiarDeRuta } = useProgresoLinealPagina()

  const confirmRef = useRef<ConfirmRef>(null)
  const nuevaAsociacionRef = useRef<AsociarRef>(null)

  const armarAccionesHojaRuta = (): AccionItem[] => {
    const acciones: AccionItem[] = []
    if (!hojaRuta) return []

    if (xs || sm) {
      if (panelDerecho) {
        acciones.push({
          name: 'cerrar_panel_izq',
          icono: 'visibility',
          label: 'Mostrar Resumen',
          variant: 'contained',
          tipoAccion: 'boton',
          onClick: () => {
            cerrarPanelDerecho()
            abrirPanelIzquierdo()
          },
        })
      }
    } else {
      if (panelIzquierdo && documento) {
        acciones.push({
          name: 'cerrar_panel_izq',
          icono: 'visibility',
          label: 'Resumen',
          variant: 'contained',
          color: 'secondary',
          tipoAccion: 'boton_con_tooltip',
          title_tooltip: 'Ocultar resumen',
          onClick: () => {
            cerrarPanelIzquierdo()
            if (!panelDerecho) {
              abrirPanelDerecho()
            }
          },
        })
      }

      if (!panelIzquierdo) {
        acciones.push({
          name: 'abrir_panel_izq',
          icono: 'visibility_off',
          label: 'Resumen',
          variant: 'outlined',
          tipoAccion: 'boton_con_tooltip',
          title_tooltip: 'Mostrar resumen',
          onClick: () => {
            abrirPanelIzquierdo()
          },
        })
      }

      if (panelDerecho) {
        acciones.push({
          name: 'cerrar_panel',
          icono: 'visibility',
          label: 'Vista previa',
          variant: 'contained',
          color: 'secondary',
          tipoAccion: 'boton_con_tooltip',
          title_tooltip: 'Ocultar vista previa',
          onClick: () => {
            cerrarPanelDerecho()
            if (!panelIzquierdo) {
              abrirPanelIzquierdo()
            }
          },
        })
      }

      if (!panelDerecho && documento) {
        acciones.push({
          name: 'abrir_panel',
          icono: 'visibility_off',
          label: 'Vista previa',
          variant: 'outlined',
          tipoAccion: 'boton_con_tooltip',
          title_tooltip: 'Mostrar vista previa',
          onClick: () => {
            abrirPanelDerecho()
          },
        })
      }
    }

    if (hojaRuta.accionesPermitidas?.visor?.includes(AccionPermitida.DERIVAR)) {
      if (documento) {
        acciones.push({
          name: 'divider_boton_principal',
          label: '',
          tipoAccion: 'divider_vertical',
        })
      }
      acciones.push({
        name: 'derivar',
        icono: 'send',
        label: 'Derivar',
        tipoAccion: 'boton',
        variant: 'contained',
        disabled: procesandoAccion,
        onClick: () => {
          if (!hojaRuta) return
          derivarRef.current?.open({
            idHojaRuta: hojaRuta.id,
            citeHojaRuta: hojaRuta.cite,
            derivacionesEnviadas: hojaRuta.derivacionesRealizadas,
            mostrarReferencias: true,
            onAceptarClick: async (datosForm) => {
              if (!hojaRuta) return false
              if (rolUsuario?.idRol === IdRolEnum.GESTOR_SALIDA) {
                const success = await accionDerivarSolicitud(
                  hojaRuta.id,
                  datosForm
                )
                if (success) {
                  cambiarDeRuta('/admin/bandeja-salida')
                }
                return success
              }
              const success = await accionDerivarHojaRuta(
                hojaRuta.id,
                datosForm
              )
              if (success) {
                cambiarDeRuta('/admin/hojas-ruta')
              }
              return success
            },
          })
        },
      })
    }

    return acciones
  }

  const verificaEstado =
    showOptions && Object.values(showOptions).some((valor) => valor)

  const mostrarOcultarTodaInformacion = () => {
    const data = showOptions
      ? Object.fromEntries(
          Object.entries(showOptions).map(([key]) => [key, !verificaEstado])
        )
      : {}
    setShowOptions?.(data)
  }
  const armarAccionesResumen = (): AccionItem[] => {
    if (!hojaRuta) return []
    const acciones: AccionItem[] = []
    acciones.push({
      name: 'cerrar_panel_izq',
      icono: verificaEstado ? 'keyboard_arrow_down' : 'keyboard_arrow_right',
      label: verificaEstado ? 'Ocultar información' : 'Mostrar información',
      variant: 'contained',
      color: 'inherit',
      title_tooltip: verificaEstado
        ? 'Ocultar información'
        : 'Mostrar información',

      onClick: () => {
        mostrarOcultarTodaInformacion()
      },
    })

    return acciones
  }

  const accionAbrirHojaRuta = (id: string) => {
    //router.push(`/admin/hojas-ruta/${id}/documentos`)
    window.open(`/admin/hojas-ruta/${id}/documentos`, '_blank')
  }

  const renderVistaResumen = () => {
    return (
      <>
        {hojaRuta ? (
          <>
            {!esCompartidoConmigo && (
              <CardResumenHojaRuta
                datos={hojaRuta}
                esDoblePanel={panelDerecho}
                accionAbrirHojaRuta={accionAbrirHojaRuta}
                accionRemoverEtiquetaCompletado={(idEtiqueta: string) => {
                  actualizarEtiquetas(
                    hojaRuta.etiquetas.filter(
                      (etiqueta) => etiqueta !== idEtiqueta
                    )
                  )
                }}
                accionAgregarEtiquetasCompletado={(idEtiqueta: string) => {
                  actualizarEtiquetas(hojaRuta.etiquetas.concat([idEtiqueta]))
                }}
              />
            )}

            {esCompartidoConmigo && (
              <CardResumenHojaRutaCompartido
                datos={hojaRuta}
                esDoblePanel={panelDerecho}
                accionAbrirHojaRuta={accionAbrirHojaRuta}
              />
            )}
          </>
        ) : (
          <Box p={2}>
            <Skeleton
              key={'skeleton-resumen-1'}
              variant="rectangular"
              height={'60px'}
              sx={{ mb: 1, borderRadius: 1 }}
            />
            <Skeleton
              key={'skeleton-resumen-2'}
              variant="rectangular"
              height={'60px'}
              sx={{ mb: 1, borderRadius: 1 }}
            />
            <Skeleton
              key={'skeleton-resumen-3'}
              variant="rectangular"
              height={'60px'}
              sx={{ mb: 1, borderRadius: 1 }}
            />
          </Box>
        )}
      </>
    )
  }
  const calculateDimensionPanel = () => {
    if (xs || sm) {
      return panelDerecho ? [0, 100] : [100, 0]
    } else if (panelIzquierdo && panelDerecho) {
      return dimensionPanelInicial
    } else if (panelIzquierdo && !panelDerecho) {
      return [100, 0]
    } else if (!panelIzquierdo && panelDerecho) {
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
  }, [xs, sm, panelIzquierdo, panelDerecho, esEdicion])

  const tableHandler: () => PanelRevisionRefProps = () => ({
    refresh: (paramsConsulta, _valorInicial) => {
      tablaDocumentosRef.current?.refresh(paramsConsulta, _valorInicial)
    },
    inicializarTabla: (criteriosOrden) => {
      setCriteriosOrden(criteriosOrden)
    },
  })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, tableHandler, [])

  return (
    <>
      <Box
        sx={{
          width: '100%',
          height: `100%`,
          px: xs || sm ? 0.5 : 2,
          pt: 1,
        }}
      >
        <Box
          position={'relative'}
          left={0}
          right={0}
          sx={{
            zIndex: 1,
            width: '100%',
            ml: 0,
            height: 'auto',
          }}
        >
          <TituloTabla
            variant={'text'}
            tituloPrincipal={`Hojas de ruta`}
            tituloSecundario={
              <Box display={'flex'} flexDirection={'row'} sx={{ pr: 4 }}>
                {hojaRuta && (
                  <CiteCustom
                    maxWidth={'280px'}
                    tipo={'hojaRuta'}
                    cite={hojaRuta.cite}
                    citePadre={hojaRuta.citeHojaRutaPadre}
                    tieneBorde={true}
                    tipoCopia={'chip'}
                    color="inherit"
                  />
                )}
              </Box>
            }
            mostrarSiempreTituloSecundario={true}
            mostrarVolverAtras
            acciones={armarAccionesHojaRuta()}
            cantidadAccionesVisible={4}
            flexDirectionColumn={xs || sm ? true : false}
          />
        </Box>

        <Box
          sx={{
            height: `calc(100vh - ${xs || sm ? '180px' : '150px'})`,
          }}
        >
          <LayoutDoblePanelV2
            dimensionPanel={dimensionPanel}
            borderDerecho={true}
            setPanelIzquierdoEsMenor={setPanelIzquierdoEsMenor}
            panelPrincipal={
              panelIzquierdo && (
                <Box>
                  <Box>
                    <TituloTabla
                      minHeight={'auto'}
                      tituloPrincipal="Resumen"
                      AccionesAutomatico={true}
                      acciones={armarAccionesResumen()}
                    />
                    {renderVistaResumen()}
                  </Box>
                  <TablaDocumentos
                    ref={tablaDocumentosRef}
                    panelIzquierdoEsMenor={
                      panelDerecho && panelIzquierdoEsMenor
                    }
                    documentos={documentos}
                    criteriosOrden={criteriosOrden}
                    total={total}
                    refrescarTabla={(opt) => {
                      if (typeof opt.criterios !== 'undefined') {
                        setCriteriosOrden(opt.criterios)
                      }
                      if (typeof opt.filas !== 'undefined') {
                        setDocumentos(opt.filas)
                      }
                      if (typeof opt.total !== 'undefined') {
                        setTotal(opt.total)
                      }
                    }}
                  />
                </Box>
              )
            }
            panelDerecho={
              panelDerecho && (
                <Box height={'100%'} width={'100%'} mt={'0.23rem'}>
                  {(obtenerDocumentoFORM()?.accionesPermitidas?.editor || [])
                    .length > 0 ? (
                    <PanelEdicionDocumento doblePanel={panelIzquierdo} />
                  ) : (
                    <PanelRevisionDocumento
                      doblePanel={panelIzquierdo}
                      accionAceptarAsociacionCompletada={() => {
                        tablaDocumentosRef.current?.refresh(
                          {},
                          { idHojaRuta: hojaRuta?.id }
                        )
                      }}
                      accionRechazarAsociacionCompletada={() => {
                        tablaDocumentosRef.current?.refresh(
                          {},
                          { idHojaRuta: hojaRuta?.id }
                        )
                      }}
                      accionEnviarSolicitudExternaCompletada={() => {
                        tablaDocumentosRef.current?.refresh(
                          {},
                          { idHojaRuta: hojaRuta?.id }
                        )
                      }}
                    />
                  )}
                </Box>
              )
            }
          />
        </Box>
      </Box>

      <ConfirmDialog ref={confirmRef} />
      <FormNuevaAsociacion ref={nuevaAsociacionRef} />
      <FormDialogDerivar ref={derivarRef} />
    </>
  )
}

export const PanelRevisionHojaRuta = forwardRef(PanelRevisionHojaRutaComponent)
