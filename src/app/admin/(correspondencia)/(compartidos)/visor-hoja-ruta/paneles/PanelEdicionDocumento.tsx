import {
  Box,
  Button,
  List,
  Skeleton,
  Stack,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  AccionItem,
  AccionPermitida,
  DocumentoConValores,
  DocumentoForm,
  EstadoDocumento,
} from '@/types/hojaRutaTypes'
import { Hoja } from '@/app/admin/(configuracion)/tipos-documento/[id]/ui/Hoja'
import { EDITOR_ITEM_LIST } from '@/app/admin/(configuracion)/tipos-documento/componentes'
import { useRouter } from 'next/navigation'
import { useDocumento } from '@/context/DocumentoProvider'
import { useFormContext } from 'react-hook-form'
import { imprimir } from '@/utils/imprimir'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import {
  FormNuevoDocumento,
  NuevoDocRef,
} from '@/app/admin/(correspondencia)/(compartidos)'
import React, { useRef, useState } from 'react'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import {
  FormNuevaAsociacion,
  AsociarRef,
} from '../../form-nueva-asociacion/FormNuevaAsociacion'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import dynamic from 'next/dynamic'
import { useAlerts } from '@/hooks'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import HideNavBarCustom from '@/components/navbars/HideNavBarCustom'
import { DrawerPermisoCompartir } from '../../permiso-compartir-doc/DrawerPermisoCompartir'
import { ConfiguracionCompartirType } from '@/types/compartirTypes'
import { delay } from '@/utils'
import { AlertDialog } from '@/components/modales/AlertDialog'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'
import { OrientacionPaginaEnum } from '@/app/admin/(configuracion)/tipos-documento/constants'
import 'ckeditor5/ckeditor5.css'

const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)

type Props = {
  abrirEnPantallaCompleta?: boolean
  doblePanel?: boolean
}

export const PanelEdicionDocumento = ({
  abrirEnPantallaCompleta,
  doblePanel,
}: Props) => {
  const {
    vistaFORM,
    vistaHTML,
    vistaPDF,
    cargandoDocumento,
    obtenerDocumentoFORM,
    obtenerDocumentoHTML,
    obtenerDocumentoPDF,
    procesandoAccion,
    accionCrearDocumento,
    accionModificarDocumento,
    accionGuardarEnviarDocumentoParaRevision,
    obtenerParametrosDocumento,
    verificarDuplicarDocumento,
    cargarDocumentoParaLLenarDatos,
    abrirTutorialAyuda,
    actualizarPermisos,
    documentoGuardado,
  } = useDocumento()
  const router = useRouter()
  const { Alerta } = useAlerts()
  const { cambiarDeRuta, loadingPagina } = useProgresoLinealPagina()
  const [enviandoDocumento, setEnviandoDocumento] = useState(false)
  const {
    handleSubmit,
    getValues,
    formState: { isSubmitting, errors },
  } = useFormContext<DocumentoForm>()
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const nuevoDocRef = useRef<NuevoDocRef>(null)
  const confirmRef = useRef<ConfirmRef>(null)
  const nuevaAsociacionRef = useRef<AsociarRef>(null)
  const [permisosCompartir, setPermisosCompartir] =
    useState<ConfiguracionCompartirType>({
      participantePara: true,
      participanteVia: true,
      participanteDe: true,
    })
  const [modalConfirmacion, setModalConfirmacion] = useState(false)

  const skeletonPanelPrincipal = () => {
    return (
      <Stack spacing={1} sx={{ m: 4 }}>
        <Skeleton variant="rectangular" height={'1200px'} />
      </Stack>
    )
  }

  const _handleSubmitGuardar = async (
    documento: DocumentoConValores,
    vista: 'FORM' | 'HTML' | 'PDF' = 'FORM',
    forzarActualizacion = false
  ) => {
    if (documento.id === '0') {
      let idNuevoDocumento
      await handleSubmit(
        async (valores) => {
          if (!documento.plantilla) return
          const result = await accionCrearDocumento(
            valores,
            documento.plantilla.id
          )
          if (!result) return
          if (result) {
            idNuevoDocumento = result.id
          }
        },
        (errors) => {
          imprimir(
            'demo [useForm] HandleSubmit Error',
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
      if (idNuevoDocumento) {
        localStorage.setItem('_vista', vista)
        await delay(500)
        loadingPagina(
          `/admin/documentos/${idNuevoDocumento}/editar`,
          'Guardando documento...'
        )
        router.replace(`/admin/documentos/${idNuevoDocumento}/editar`)
      }
    }

    if (documento.id !== '0') {
      await handleSubmit(
        async (valores) => {
          await accionModificarDocumento(
            documento.id,
            valores,
            vista,
            forzarActualizacion
          )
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
  }

  const handleAccionGuardar = async () => {
    const documento = obtenerDocumentoFORM()
    if (!documento) return

    setEnviandoDocumento(false)
    await delay(500) // requerido para que las validaciones de campos requeridos se desactiven

    await _handleSubmitGuardar(documento, 'FORM', true)
  }

  const handleAccionGuardarYEnviar = async () => {
    const documento = obtenerDocumentoFORM()
    if (!documento) {
      setModalConfirmacion(false)
      return
    }

    setEnviandoDocumento(true)
    await delay(500) // requerido para que las validaciones de campos requeridos se activen

    await handleSubmit(
      async (valores) => {
        const successEnviar = await accionGuardarEnviarDocumentoParaRevision({
          idDocumento: documento.id,
          idPlantilla: documento.plantilla?.id,
          asuntoHojaRuta: '',
          idHojaRuta: '',
          datos: valores,
        })
        if (successEnviar) {
          cambiarDeRuta('/admin/hojas-ruta')
          setModalConfirmacion(false)
        } else {
          setModalConfirmacion(false)
        }
      },
      (errors) => {
        setModalConfirmacion(false)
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

  const armarAccionesDocumento = (): AccionItem[] => {
    const documento = obtenerDocumentoFORM()
    if (!documento) return []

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
          onClick: () => {
            cargarDocumentoParaLLenarDatos(documento.id, documentoGuardado)
          },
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
            await _handleSubmitGuardar(documento, 'HTML')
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
          onClick: async () => {
            await _handleSubmitGuardar(documento, 'PDF')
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
      documento.accionesPermitidas?.editor?.includes(AccionPermitida.GUARDAR)
    ) {
      acciones.push({
        name: 'guardar',
        icono: 'save',
        label: 'Guardar',
        tipoAccion: 'boton',
        variant: 'contained',
        disabled: procesandoAccion || !vistaFORM || !!errors.doc,
        onClick: handleAccionGuardar,
      })
    }

    if (
      documento.accionesPermitidas?.editor?.includes(AccionPermitida.ENVIAR) &&
      (documento.estado === EstadoDocumento.BORRADOR ||
        documento.estado === EstadoDocumento.OBSERVADO)
    ) {
      acciones.push({
        name: 'guardar_y_enviar',
        icono: 'send',
        label: 'Guardar y enviar',
        tipoAccion: 'boton',
        variant: vistaHTML || vistaPDF ? 'contained' : 'outlined',
        disabled: procesandoAccion || !!errors.doc,
        onClick: agregarConfirmacionModal,
      })
    }

    if (
      documento.accionesPermitidas?.editor?.includes(
        AccionPermitida.DUPLICAR
      ) &&
      documento.id !== '0'
    ) {
      acciones.push({
        name: 'duplicar',
        icono: 'content_copy',
        label: 'Duplicar',
        tipoAccion: 'boton',
        variant: 'outlined',
        disabled: procesandoAccion,
        onClick: async () => {
          const documento = obtenerDocumentoFORM()
          if (!documento) return

          await handleSubmit(
            async () => {
              const duplicar = await verificarDuplicarDocumento(documento.id)
              if (duplicar) {
                nuevoDocRef.current?.open({
                  data: {
                    hojaRuta: undefined,
                  },
                  title: 'Duplicar documento',
                  soloLectura: false,
                  onComplete: (result) => {
                    const asuntoQuery = result.asuntoHR
                      ? `&asuntoHR=${encodeURIComponent(result.asuntoHR)}`
                      : ''
                    const url = result.hojaRuta
                      ? `/admin/documentos/nuevo?plantilla=${documento.plantilla?.id}&hojaruta=${result.hojaRuta.id}&duplicar=${documento.id}`
                      : `/admin/documentos/nuevo?plantilla=${documento.plantilla?.id}&duplicar=${documento.id}${asuntoQuery}`
                    cambiarDeRuta(url)
                  },
                })
              }
            },
            (errors) => {
              imprimir(
                '[useForm] HandleSubmit Error',
                JSON.stringify(errors, null, 2)
              )
            }
          )()
        },
      })
    }

    if (!xs || !sm) {
      acciones.push({
        name: 'ayuda-crear-documento',
        icono: 'help',
        label: 'Ayuda',
        tipoAccion: 'boton',
        variant: 'outlined',
        disabled: procesandoAccion || !vistaFORM,
        onClick: abrirTutorialAyuda,
      })
    }

    return acciones
  }

  const renderSeccionObservaciones = (detalleObs: { general: string }) => {
    return (
      <>
        <AlertCustomV2 mensaje={detalleObs.general} variant="warning" />
      </>
    )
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
          overflow: 'auto',
          height: abrirEnPantallaCompleta
            ? `calc(100vh - ${xs ? '160px' : '145px'})`
            : '100%',
        }}
        p={xs || sm ? 1 : 3}
      >
        <Box m={xs || sm ? 1 : 4}>
          <Hoja
            orientation={
              documento?.plantilla?.configPagina?.orientacion ??
              OrientacionPaginaEnum.LANDSCAPE
            }
          >
            <Box dangerouslySetInnerHTML={{ __html: html }} />
          </Hoja>
        </Box>
      </Box>
    )
  }

  const renderVistaFORM = () => {
    const documento = obtenerDocumentoFORM()
    const componentes = documento ? documento.plantilla?.componentes || {} : {}
    return (
      <Box
        sx={{
          overflow: abrirEnPantallaCompleta ? 'auto' : '',
          height: abrirEnPantallaCompleta
            ? `calc(100vh - ${xs ? '160px' : '145px'})`
            : '100%',
        }}
        p={xs || sm ? 1 : doblePanel ? 2 : 4}
      >
        <Hoja
          orientation={
            documento?.plantilla?.configPagina?.orientacion ??
            OrientacionPaginaEnum.LANDSCAPE
          }
        >
          <>
            {documento?.observacion && (
              <Box mb={2}>
                {renderSeccionObservaciones(documento.observacion)}
              </Box>
            )}
            <List>
              {Object.keys(componentes)
                .sort((a, b) => {
                  return componentes[a].posicion > componentes[b].posicion
                    ? 1
                    : -1
                })
                .map((key, keyIndex) => {
                  const formItem = EDITOR_ITEM_LIST[componentes[key].etiqueta]
                  if (!formItem) return <></>
                  if (!formItem.renderFormulario) return <></>
                  const esUltimoComponente =
                    keyIndex === Object.keys(componentes).length - 1
                  return (
                    <Box
                      key={key}
                      width={'100%'}
                      mb={esUltimoComponente ? 0 : 2}
                    >
                      {formItem.renderFormulario({
                        name: key,
                        config: getValues(`doc.plantilla.componentes.${key}`)
                          .config,
                        value: getValues(`doc.valores.${key}`),
                        params: obtenerParametrosDocumento(key),
                        disabled: cargandoDocumento || procesandoAccion,
                        plantilla: getValues('doc.plantilla'),
                        enviandoDocumento,
                      })}
                    </Box>
                  )
                })}
            </List>
          </>
        </Hoja>
      </Box>
    )
  }

  const renderVistaPDF = () => {
    const base64 = obtenerDocumentoPDF()

    return (
      <Box
        sx={{
          height: `calc(100vh - ${abrirEnPantallaCompleta ? (xs || sm ? '165px' : '145px') : xs ? '300px' : '230px'})`,
          width: '100%',
          // p: 1,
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

  const renderVistaPreviaDocumento = () => {
    return (
      <Box>
        {!cargandoDocumento && (
          <>
            {vistaFORM && renderVistaFORM()}
            {vistaHTML && renderVistaHTML()}
            {vistaPDF && renderVistaPDF()}
          </>
        )}
      </Box>
    )
  }

  const renderContenidoPrincipal = () => {
    const documento = obtenerDocumentoFORM()
    return (
      <>
        {cargandoDocumento && skeletonPanelPrincipal()}
        {!cargandoDocumento && documento && renderVistaPreviaDocumento()}
        {!cargandoDocumento && !documento && <RecursoNoDisponible />}
      </>
    )
  }
  const containerRef = React.useRef<HTMLDivElement>(null)

  const [loadingConfig, setLoadinConfig] = useState(false)

  const agregarConfirmacionModal = () => {
    setModalConfirmacion(true)
  }
  const cerrarModalConfirmacion = () => {
    setModalConfirmacion(false)
  }

  return (
    <>
      <AlertDialog
        isOpen={modalConfirmacion}
        icono="info"
        titulo={<TooltipOverflow text="Guardar y Enviar" textVariant="h6" />}
        texto={'¿Estás seguro de que deseas guardar y enviar este documento?'}
      >
        <Button onClick={cerrarModalConfirmacion} disabled={isSubmitting}>
          NO
        </Button>
        <Button
          variant="contained"
          onClick={handleAccionGuardarYEnviar}
          disabled={isSubmitting}
        >
          SÍ, CONTINUAR
        </Button>
      </AlertDialog>

      <Box
        ref={containerRef}
        sx={{
          height: `calc(100vh - ${abrirEnPantallaCompleta ? (xs || sm ? '70px' : '70px') : xs || sm ? '185px' : '155px'})`,
          overflow:
            vistaPDF || (vistaFORM && abrirEnPantallaCompleta)
              ? 'hidden'
              : 'auto',
          width: '100%',
          position: 'relative',
          minWidth: '320px',
          overscrollBehavior: 'none',
        }}
      >
        <HideNavBarCustom
          childrenNavbar={
            <Box
              sx={{
                filter: loadingConfig ? 'blur(2px)' : 'none',
                transition: 'filter 0.3s ease',
                pointerEvents: loadingConfig ? 'none' : 'auto',
              }}
            >
              <TituloTabla
                idAcciones="acciones-documento"
                tituloPrincipal={
                  xs || sm
                    ? ` ${getValues('doc.plantilla.nombre') || ''}`
                    : `Documentos - ${getValues('doc.plantilla.nombre') || ''}`
                }
                tituloSecundario={getValues('doc.cite') || ''}
                mostrarVolverAtras={abrirEnPantallaCompleta}
                loading={cargandoDocumento || procesandoAccion}
                acciones={armarAccionesDocumento()}
                mostrarSiempreTituloSecundario={
                  !(abrirEnPantallaCompleta && (xs || sm))
                }
                AccionesAutomatico
                flexWrap
              />
            </Box>
          }
          childrenSecondary={
            <DrawerPermisoCompartir
              data={permisosCompartir}
              actualizarPermisos={actualizarPermisos}
              setData={setPermisosCompartir}
              setLoading={setLoadinConfig}
              loading={loadingConfig}
            />
          }
          disableHide={abrirEnPantallaCompleta}
          target={containerRef}
        />
        <Box
          sx={{
            filter: loadingConfig ? 'blur(2px)' : 'none',
            transition: 'filter 0.3s ease',
            pointerEvents: loadingConfig ? 'none' : 'auto',
          }}
        >
          {renderContenidoPrincipal()}
        </Box>
      </Box>

      <FormNuevoDocumento ref={nuevoDocRef} ocultarTipoDocumento={true} />
      <ConfirmDialog ref={confirmRef} />
      <FormNuevaAsociacion ref={nuevaAsociacionRef} />
    </>
  )
}
