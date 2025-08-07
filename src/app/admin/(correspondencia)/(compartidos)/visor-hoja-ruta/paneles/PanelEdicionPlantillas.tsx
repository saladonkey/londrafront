import {
  Box,
  Grid,
  IconButton,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { usePlantilla } from '@/context/PlantillaProvider'
import { Hoja } from '@/app/admin/(configuracion)/tipos-documento/[id]/ui/Hoja'
import {
  DragDropContext,
  Draggable,
  DraggableProvided,
  DropResult,
  Droppable,
} from '@hello-pangea/dnd'
import { useFormContext } from 'react-hook-form'
import {
  ComponentePlantillaInfo,
  PlantillaForm,
  PlantillaInfo,
} from '@/types/plantillaTypes'
import { AccionItem } from '@/types/hojaRutaTypes'
import { EDITOR_ITEM_LIST } from '@/app/admin/(configuracion)/tipos-documento/componentes'
import { useParams, useRouter } from 'next/navigation'
import { imprimir } from '@/utils/imprimir'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { ListaAcciones } from '@/components/datatable/ListaAcciones'
import { PanelInformacionPlantilla } from './PanelInformacionPlantilla'
import { LayoutDoblePanelV2 } from './LayoutDoblePanelV2'
import { PanelContenedor, PanelContenido } from './base'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { useEffect, useRef, useState } from 'react'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import dynamic from 'next/dynamic'
import { Icono } from '@/components/Icono'
import { useAlerts } from '@/hooks'
import { delay } from '@/utils'
import {
  ConfirmRef,
  ConfirmVistaPDF,
} from '@/components/modales/ConfirmVistaPDF'

const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)

export const PanelEdicionPlantillas = () => {
  const {
    accionCrearPlantilla,
    accionModificarPlantilla,
    accionCrearYPublicarPlantilla,
    accionDespublicarPlantilla,
    moverItemPlantilla,
    itemSeleccionado,
    seleccionarItem,
    panelComponentes,
    vistaFORM,
    vistaHTML,
    vistaPDF,
    activarVistaFORM,
    plantillaPublicada,
    obtenerPlantillaHTML,
    obtenerPlantillaPDF,
    cargandoPlantilla,
    procesandoAccion,
    abrirTutorialAyuda,
    cargarPlantillaParaEditar,
    removerItemPlantilla,
    cambiarSeccion,
  } = usePlantilla()
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { cambiarDeRuta, loadingPagina } = useProgresoLinealPagina()
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const { Alerta } = useAlerts()
  const { handleSubmit, getValues, watch } = useFormContext<PlantillaForm>()
  const componentesPlantilla = watch('plantilla.componentesPlantilla')

  const dimensionPanelInicial: number[] = [70, 30]
  const [dimensionPanel, setDimensionPanel] = useState<number[]>(
    plantillaPublicada ? [100, 0] : dimensionPanelInicial
  )
  const orientacion = watch('plantilla.configPagina.orientacion')
  const [cerradoPanelDerecho, setCerradoPanelDerecho] =
    useState<boolean>(plantillaPublicada)

  const [, setPublicandoPlantilla] = useState(false)
  const confirmRef = useRef<ConfirmRef>(null)

  const handleDragEnd = (result: DropResult) => {
    const { source, destination } = result
    if (!destination) {
      return
    }
    if (
      source.index === destination.index &&
      source.droppableId === destination.droppableId
    ) {
      return
    }
    if (itemSeleccionado === source.index) {
      seleccionarItem(destination.index)
    }
    if (itemSeleccionado === destination.index) {
      seleccionarItem(source.index)
    }
    moverItemPlantilla(source.index, destination.index)
  }

  const RenderComponente = (
    componentePlantillaField: ComponentePlantillaInfo,
    fieldIndex: number
  ) => {
    const etiqueta = componentePlantillaField.componente.etiqueta
    const formItem = EDITOR_ITEM_LIST[etiqueta]
    if (!formItem) return <></>
    if (!formItem.renderConfig) return <></>
    return formItem.renderConfig({
      componente: componentePlantillaField.componente,
      posicion: fieldIndex,
      modoLectura: plantillaPublicada,
      ocultarVistaPrevia: false,
      ocultarPropiedades: true,
    })
  }

  const skeletonPanelPrincipal = () => {
    return (
      <Box height={'100%'} overflow={'auto'}>
        <Box m={4}>
          <Stack>
            <Skeleton variant="rectangular" height={'1200px'} />
          </Stack>
        </Box>
      </Box>
    )
  }

  const renderVistaFORM = () => {
    const plantilla = getValues('plantilla')
    if (!plantilla && cargandoPlantilla) {
      return skeletonPanelPrincipal()
    }

    if (plantillaPublicada) {
      return (
        <Box
          height={'100%'}
          overflow={'auto'}
          onScroll={xs || sm ? handleScroll : undefined}
        >
          <Box m={xs ? 1 : 4}>
            <Hoja orientation={orientacion}>
              <>
                {componentesPlantilla.length === 0 &&
                  renderContenidoNoDisponible('Agrega nuevos componentes')}
                {componentesPlantilla.length > 0 && (
                  <div>
                    <Box key={'componentesPlantilla'}>
                      <>
                        {componentesPlantilla.map(
                          (componentePlantillaField, fieldIndex) => {
                            const esUltimoComponente =
                              fieldIndex === componentesPlantilla.length - 1
                            return (
                              <Box
                                key={fieldIndex}
                                mb={esUltimoComponente ? 0 : 2}
                              >
                                {RenderComponente(
                                  componentePlantillaField,
                                  fieldIndex
                                )}
                              </Box>
                            )
                          }
                        )}
                      </>
                    </Box>
                  </div>
                )}
              </>
            </Hoja>
          </Box>
        </Box>
      )
    }

    const renderItem = (
      draggableProvided: DraggableProvided,
      componentePlantillaField: ComponentePlantillaInfo,
      fieldIndex: number
    ) => {
      const selected = itemSeleccionado === fieldIndex
      const borderColor = selected ? theme.palette.primary.main : '#00000000'
      const hoverColor = selected
        ? theme.palette.primary.main
        : theme.palette.divider
      return (
        <Box
          ref={draggableProvided.innerRef}
          {...draggableProvided.draggableProps}
          borderLeft={`solid ${borderColor} 4px`}
          borderBottom={`solid ${borderColor} 1px`}
          borderTop={`solid ${borderColor} 1px`}
          borderRight={`solid ${borderColor} 1px`}
          marginBottom={4}
          sx={{
            ':hover': {
              borderLeft: `solid ${hoverColor} 4px`,
              borderBottom: `solid ${hoverColor} 1px`,
              borderTop: `solid ${hoverColor} 1px`,
              borderRight: `solid ${hoverColor} 1px`,
            },
          }}
        >
          <Box
            {...draggableProvided.dragHandleProps}
            onClick={() => seleccionarItem(fieldIndex)}
            sx={{
              bgcolor: selected ? theme.palette.action.hover : undefined,
              ':hover': {
                bgcolor: theme.palette.action.hover,
              },
            }}
          >
            {!plantillaPublicada && (
              <Grid container direction={'row'}>
                <Grid item md={6} xs={6}>
                  <Box
                    display={'flex'}
                    justifyContent={'start'}
                    alignItems={'center'}
                  >
                    <Icono color={'primary'} fontSize={'large'}>
                      blur_on
                    </Icono>

                    <Typography variant="caption" color="primary">
                      {componentePlantillaField.componente.nombre}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item md={6} xs={6}>
                  <Box
                    display={'flex'}
                    justifyContent={'end'}
                    alignItems={'center'}
                  >
                    <IconButton
                      color="error"
                      onClick={(event) => {
                        event.stopPropagation()
                        removerItemPlantilla(fieldIndex)
                      }}
                    >
                      <Icono color="inherit">delete</Icono>
                    </IconButton>
                  </Box>
                </Grid>
              </Grid>
            )}
            <Box px={2} pt={1} pb={2}>
              {RenderComponente(componentePlantillaField, fieldIndex)}
            </Box>
          </Box>
        </Box>
      )
    }

    return (
      <Box
        height={'100%'}
        overflow={'auto'}
        onScroll={xs || sm ? handleScroll : undefined}
      >
        <Box m={xs ? 1 : 4}>
          <Hoja orientation={orientacion}>
            <>
              {(!componentesPlantilla || componentesPlantilla.length === 0) &&
                renderContenidoNoDisponible('Agrega nuevos componentes')}
              {componentesPlantilla && componentesPlantilla.length > 0 && (
                <DragDropContext onDragEnd={handleDragEnd}>
                  <Droppable droppableId="editorPlantillas">
                    {(droppableProvided) => (
                      <Box
                        key={'editorPlantillas'}
                        {...droppableProvided.droppableProps}
                        ref={droppableProvided.innerRef}
                      >
                        {componentesPlantilla.map(
                          (componentePlantillaField, fieldIndex) => {
                            return (
                              <Draggable
                                key={fieldIndex}
                                draggableId={`drag-${fieldIndex}`}
                                index={fieldIndex}
                              >
                                {(draggableProvided) => {
                                  return renderItem(
                                    draggableProvided,
                                    componentePlantillaField,
                                    fieldIndex
                                  )
                                }}
                              </Draggable>
                            )
                          }
                        )}
                      </Box>
                    )}
                  </Droppable>
                </DragDropContext>
              )}
            </>
          </Hoja>
        </Box>
      </Box>
    )
  }

  const renderVistaHTML = () => {
    const plantilla = getValues('plantilla')
    if (!plantilla && cargandoPlantilla) {
      return skeletonPanelPrincipal()
    }

    const html = obtenerPlantillaHTML()
    if (!html) {
      return (
        <Box height={'100%'} overflow={'auto'}>
          <Box m={xs ? 1 : 4}>
            <Hoja orientation={orientacion}>
              {renderContenidoNoDisponible('Vista previa no disponible')}
            </Hoja>
          </Box>
        </Box>
      )
    }
    return (
      <Box height={'100%'} overflow={'auto'}>
        <Box m={xs ? 1 : 4}>
          <Hoja orientation={orientacion}>
            <Box dangerouslySetInnerHTML={{ __html: html }} />
          </Hoja>
        </Box>
      </Box>
    )
  }

  const renderVistaPDF = () => {
    const plantilla = getValues('plantilla')
    if (!plantilla && cargandoPlantilla) {
      return skeletonPanelPrincipal()
    }
    const base64 = obtenerPlantillaPDF()
    if (!base64) {
      return <RecursoNoDisponible mensaje="Archivo PDF no disponible" />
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
          <PdfPreviewReact tipoPeticion={'post'} fileBase64={{ base64 }} />
        </Box>
      </Box>
    )
  }

  const renderContenidoNoDisponible = (mensaje: string) => {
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
          {mensaje}
        </Typography>
      </Box>
    )
  }

  const _handleSubmitGuardar = async ({
    plantilla,
    vista,
    forzarActualizacion = false,
    openModalPDF = false,
    mostrarMensajeExito,
  }: {
    plantilla: PlantillaInfo
    vista?: 'FORM' | 'HTML' | 'PDF'
    forzarActualizacion?: boolean
    openModalPDF?: boolean
    mostrarMensajeExito?: boolean
  }) => {
    try {
      if (plantilla.id === '0') {
        let idNuevaPlantilla
        await handleSubmit(
          async (valores) => {
            const result = await accionCrearPlantilla(valores)
            if (!result) return false
            if (result) {
              idNuevaPlantilla = result.id
            }
            if (openModalPDF) localStorage.setItem('_view_modal', 'true')
          },
          (errors) => {
            imprimir(
              '[useForm] HandleSubmit Error',
              JSON.stringify(errors, null, 2)
            )
            Alerta({
              variant: 'warning',
              mensaje: JSON.stringify(errors).includes('required')
                ? 'No podemos continuar, existen campos obligatorios sin llenar.'
                : 'No podemos continuar, existen errores de validación en algunos campos.',
            })
            throw new Error()
          }
        )()
        if (idNuevaPlantilla) {
          if (vista) localStorage.setItem('_vista', vista)
          await delay(500)
          loadingPagina(
            `/admin/documentos/${idNuevaPlantilla}/editar`,
            'Guardando nueva plantilla...'
          )
          router.replace(`/admin/tipos-documento/${idNuevaPlantilla}`)
        }
      }

      if (plantilla.id !== '0') {
        await handleSubmit(
          async (valores) => {
            const respuesta = await accionModificarPlantilla(
              plantilla.id,
              valores,
              vista,
              forzarActualizacion,
              {
                mostrarMensajeExito: mostrarMensajeExito,
              }
            )
            if (!respuesta) throw new Error()
          },
          (errors) => {
            imprimir(
              '[useForm] HandleSubmit Error',
              JSON.stringify(errors, null, 2)
            )
            Alerta({
              variant: 'warning',
              mensaje: JSON.stringify(errors).includes('required')
                ? 'No podemos continuar, existen campos obligatorios sin llenar.'
                : 'No podemos continuar, existen errores de validación en algunos campos.',
            })
            throw new Error()
          }
        )()
      }
      return true
    } catch (error) {
      return false
    }
  }

  const handleAccionGuardar = async ({
    mostrarMensajeExito,
  }: {
    mostrarMensajeExito?: boolean
  } = {}) => {
    const plantilla = getValues('plantilla')
    if (!plantilla) return false

    setPublicandoPlantilla(false)
    await delay(500) // requerido para que las validaciones de campos requeridos se desactiven

    return await _handleSubmitGuardar({
      plantilla,
      vista: 'FORM',
      forzarActualizacion: true,
      mostrarMensajeExito,
    })
  }

  const handleAccionDespublicar = async () => {
    const plantilla = getValues('plantilla')
    if (!plantilla) return

    let success = false
    await handleSubmit(
      async () => {
        success = await accionDespublicarPlantilla(plantilla.id)
      },
      (errors) => {
        imprimir(
          '[useForm] HandleSubmit Error',
          JSON.stringify(errors, null, 2)
        )
      }
    )()

    if (success) {
      cargarPlantillaParaEditar(plantilla.id, null)
    }
  }

  const handleAccionGuardarYEnviar = async () => {
    const plantilla = getValues('plantilla')
    if (!plantilla) {
      return
    }

    setPublicandoPlantilla(true)
    await delay(500) // requerido para que las validaciones de campos requeridos se activen

    await handleSubmit(
      async (valores) => {
        const successEnviar = await accionCrearYPublicarPlantilla(valores)
        if (successEnviar) {
          cambiarDeRuta('/admin/tipos-documento')
        }
      },
      (errors) => {
        imprimir(
          '[useForm] HandleSubmit Error',
          JSON.stringify(errors, null, 2)
        )
        Alerta({
          variant: 'warning',
          mensaje: JSON.stringify(errors).includes('required')
            ? 'No podemos continuar, existen campos obligatorios sin llenar.'
            : 'No podemos continuar, existen errores de validación en algunos campos.',
        })
      }
    )()
  }

  const abrirConfirmacionModal = async () => {
    const plantilla = getValues('plantilla')
    if (!plantilla) return

    if (plantilla.id === '0') {
      await _handleSubmitGuardar({
        plantilla,
        openModalPDF: true,
      })
    } else {
      const resultado = await handleAccionGuardar({
        mostrarMensajeExito: false,
      })
      if (resultado) activarModalVistaPDF(id)
    }
  }

  const activarModalVistaPDF = (idPlantilla: string) => {
    const nombre = getValues('plantilla.nombre')
    confirmRef.current?.open({
      options: {
        title: 'Publicar plantilla',
        message: (
          <>
            <Typography gutterBottom>
              Al publicar la plantilla &quot;
              <strong>{nombre}</strong>&quot; los usuarios internos ya podrán
              crear este tipo de documentos.
            </Typography>
            <Typography>¿Desea continuar?</Typography>
          </>
        ),
        onAccept: async () => {
          await handleAccionGuardarYEnviar()
        },
      },
      typeAlert: 'vistaPDF',
      idPlantilla: idPlantilla,
    })
  }

  const despublicarPlantilla = () => {
    const plantilla = getValues('plantilla')
    if (!plantilla) return
    confirmRef.current?.open({
      options: {
        title: 'Despublicar plantilla',
        message: (
          <>
            <Typography gutterBottom>
              Al despublicar la plantilla &quot;
              <strong>{plantilla.nombre}</strong>&quot; los usuarios internos ya
              no podrán crear este tipo de documentos.
            </Typography>
            <Typography>¿Desea continuar?</Typography>
          </>
        ),
        onAccept: async () => {
          await handleAccionDespublicar()
        },
      },
      typeAlert: 'alerta',
    })
  }

  const armarAccionesPlantilla = () => {
    const plantilla = getValues('plantilla')
    if (!plantilla) return []

    const acciones: AccionItem[] = []

    acciones.push({
      name: 'modo_visualizacion',
      label: '',
      icono: '',
      tipoAccion: 'boton_seleccionable',
      variant: 'outlined',
      disabled: procesandoAccion,
      botonSeleccionableItems: [
        {
          name: 'modo_edicion',
          label: 'Edición',
          icono: 'edit',
          tipoAccion: 'boton',
          variant: 'outlined',
          seleccionado: vistaFORM,
          disabled: procesandoAccion,
          onClick: activarVistaFORM,
        },
        {
          name: 'vista_previa_html',
          label: 'Vista previa',
          icono: 'visibility',
          tipoAccion: 'boton',
          variant: 'outlined',
          seleccionado: vistaHTML,
          disabled: procesandoAccion,
          onClick: async () => {
            await _handleSubmitGuardar({ plantilla, vista: 'HTML' })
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
          // onClick: activarVistaPDF,
          onClick: async () => {
            await _handleSubmitGuardar({ plantilla, vista: 'PDF' })
          },
        },
      ],
    })

    acciones.push({
      name: 'divider',
      label: '',
      icono: '',
      tipoAccion: 'divider',
    })

    if (
      plantilla.estado === 'BORRADOR' ||
      plantilla.estado === 'DESPUBLICADO'
    ) {
      acciones.push({
        name: 'guardar',
        icono: 'save',
        label: 'Guardar',
        tipoAccion: 'boton',
        variant: 'contained',
        disabled: procesandoAccion,
        onClick: handleAccionGuardar,
      })
    }

    if (
      plantilla.estado === 'BORRADOR' ||
      plantilla.estado === 'DESPUBLICADO'
    ) {
      acciones.push({
        name: 'publicar',
        label: 'Guardar y Publicar',
        icono: 'send',
        tipoAccion: 'boton',
        disabled: procesandoAccion,
        variant: 'outlined',
        onClick: abrirConfirmacionModal,
      })
    }

    if (plantilla.estado === 'PUBLICADO') {
      acciones.push({
        name: 'despublicar',
        label: 'Despublicar',
        icono: 'reply',
        tipoAccion: 'boton',
        variant: 'contained',
        disabled: procesandoAccion,
        onClick: despublicarPlantilla,
      })
    }
    if (!plantillaPublicada)
      if (cerradoPanelDerecho) {
        acciones.push({
          name: 'abrir_panel',
          icono: 'visibility_on',
          label: 'Mostrar panel de componentes',
          tipoAccion: 'boton',
          variant: 'outlined',
          onClick: () => {
            setCerradoPanelDerecho(false)
            if (xs || sm) {
              setDimensionPanel([0, 100])
            } else {
              setDimensionPanel(dimensionPanelInicial)
            }
          },
        })
      } else {
        acciones.push({
          name: 'cerrar_panel',
          icono: 'visibility_off',
          label: 'Ocultar panel de componentes',
          tipoAccion: 'boton',
          variant: 'outlined',
          onClick: () => {
            setCerradoPanelDerecho(true)
            setDimensionPanel([100, 0])
          },
        })

        if (!(xs || sm)) {
          acciones.push({
            name: 'ayuda',
            icono: 'help',
            label: 'Ayuda',
            tipoAccion: 'boton',
            variant: 'outlined',
            disabled: procesandoAccion,
            onClick: () => {
              cambiarSeccion(0)
              abrirTutorialAyuda()
              setCerradoPanelDerecho(false)
              setDimensionPanel(dimensionPanelInicial)
            },
          })
        }
      }

    return acciones
  }

  const ALTO_BARRA_TITULO = '62px'
  const ALTO_PANEL_CONTENEDOR = `calc(100% - ${ALTO_BARRA_TITULO} - 180px)`

  const modificarPanelDerecho = (sw: boolean) => {
    if (plantillaPublicada) {
      setCerradoPanelDerecho(true)
      setDimensionPanel([100, 0])
    } else {
      setCerradoPanelDerecho(sw)
    }
  }

  const calculateDimensionPanel = () => {
    setTieneScroll(false)
    if (xs || sm) {
      modificarPanelDerecho(true)
      return [100, 0]
    } else {
      if (panelComponentes) {
        modificarPanelDerecho(false)
        return dimensionPanelInicial
      } else {
        modificarPanelDerecho(true)
        return [100, 0]
      }
    }
  }

  useEffect(() => {
    imprimir('🎨 Actualizando vista de paneles')
    const newDimensionPanel = calculateDimensionPanel()
    if (JSON.stringify(newDimensionPanel) !== JSON.stringify(dimensionPanel)) {
      setDimensionPanel(newDimensionPanel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xs, sm, plantillaPublicada])

  useEffect(() => {
    const actualizarVista = async () => {
      await delay(500)
      activarModalVistaPDF(id)
    }
    const openModalPDF = localStorage.getItem('_view_modal')
    if (openModalPDF) {
      localStorage.removeItem('_view_modal')
      actualizarVista()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const componenteSeleccionado = (index: string) => {
    imprimir(': ✔️ ', index)
    if (xs || sm) {
      setCerradoPanelDerecho(true)
      setDimensionPanel([100, 0])
    }
  }

  const [tieneScroll, setTieneScroll] = useState(false)
  const prevScrolled = useRef(false)
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('down')
  const prevScrollTop = useRef(0)

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop } = event.currentTarget
    const isCurrentlyScrolled = scrollTop > 2

    // Detectar dirección del scroll
    if (scrollTop > prevScrollTop.current) {
      setScrollDirection('down')
    } else if (scrollTop < prevScrollTop.current) {
      setScrollDirection('up')
    }

    // Actualizar prevScrollTop
    prevScrollTop.current = scrollTop

    // Actualizar estado tieneScroll
    if (isCurrentlyScrolled !== prevScrolled.current) {
      setTieneScroll(isCurrentlyScrolled)
      prevScrolled.current = isCurrentlyScrolled
    }
  }

  //funcion para mostrar el titulo
  const shouldShowTituloTabla =
    !tieneScroll || (scrollDirection === 'up' && tieneScroll)
  const isFixed = scrollDirection === 'up' && tieneScroll

  return (
    <>
      <ConfirmVistaPDF ref={confirmRef} />

      <Box
        sx={{
          width: '100%',
          height: `100%`,
          pr: 0.5,
          pt: 0,
        }}
      >
        <Box
          id={'acciones'}
          position={isFixed ? 'fixed' : 'relative'}
          left={0}
          right={0}
          sx={{
            display: shouldShowTituloTabla ? 'block' : 'none',
            zIndex: 1,
            width: '100%',
            ml: 0,
            transition: 'all 0.2s ease-out !important',
          }}
        >
          <TituloTabla
            tituloPrincipal={`Plantillas`}
            tituloSecundario={getValues('plantilla.nombre') || '-'}
            mostrarVolverAtras
            loading={cargandoPlantilla}
            acciones={xs || sm ? undefined : armarAccionesPlantilla()}
            cantidadAccionesVisible={xs || sm ? 3 : 4}
          />

          {(xs || sm) && (
            <Box
              display={'flex'}
              py={1}
              alignItems={'right'}
              justifyContent={'right'}
              sx={{ bgcolor: theme.palette.background.default }}
            >
              <ListaAcciones
                name="acciones-documento"
                acciones={armarAccionesPlantilla()}
                variant="text"
                cantidadAccionesVisible={xs ? 3 : 4}
              />
            </Box>
          )}
        </Box>
        <Box
          sx={{
            height: `calc(100vh - ${xs || sm ? (tieneScroll ? '75px' : '200px') : '150px'})`,
          }}
        >
          <LayoutDoblePanelV2
            dimensionPanel={plantillaPublicada ? [100, 0] : dimensionPanel}
            tipoPanel={'SOLICITUD'}
            panelPrincipal={
              <PanelContenedor margenSuperior={ALTO_PANEL_CONTENEDOR}>
                <PanelContenido>
                  <Box>
                    {vistaFORM && renderVistaFORM()}
                    {vistaHTML && renderVistaHTML()}
                    {vistaPDF && renderVistaPDF()}
                  </Box>
                </PanelContenido>
              </PanelContenedor>
            }
            panelDerecho={
              panelComponentes && (
                <PanelContenedor margenSuperior={ALTO_PANEL_CONTENEDOR}>
                  <PanelContenido>
                    <Box
                      height={`calc(100vh - ${xs || sm ? '205px' : '155px'})`}
                    >
                      <PanelInformacionPlantilla
                        componenteSeleccionado={componenteSeleccionado}
                      />
                    </Box>
                  </PanelContenido>
                </PanelContenedor>
              )
            }
          />
        </Box>
      </Box>
    </>
  )
}
