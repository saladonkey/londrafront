import {
  Alert,
  Box,
  Grid,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  AccionItem,
  AccionPermitida,
  EstadoDocumento,
  ParamClasificacion,
  SolicitudesExternasSalidaEstado,
} from '@/types/hojaRutaTypes'
import { Icono } from '@/components/Icono'
import { Hoja } from '@/app/admin/(configuracion)/tipos-documento/[id]/ui/Hoja'
import React, { useRef } from 'react'
import { useDocumento } from '@/context/DocumentoProvider'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import {
  AsociarRef,
  FormNuevaAsociacion,
} from '../../form-nueva-asociacion/FormNuevaAsociacion'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import {
  FormNuevoDocumento,
  NuevoDocRef,
} from '@/app/admin/(correspondencia)/(compartidos)'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { useHojaRuta } from '@/context/HojaRutaProvider'
import dynamic from 'next/dynamic'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import HideNavBarCustom from '@/components/navbars/HideNavBarCustom'
import DocSecreto from '@/components/docSecreto'
import { OrientacionPaginaEnum } from '@/app/admin/(configuracion)/tipos-documento/constants'
import { useAuth } from '@/context/AuthProvider'
import { IdRolEnum } from '@/config/Constantes'
import { obtenerValorDeObjeto } from '@/utils'
import { ListaDestinatarioType } from '@/app/admin/(configuracion)/destinatarios/types/destinatariosCRUDTypes'
import { CardEnvioExterno, CardEnvioExternoProps } from './ui/CardEnvioExterno'
import CardDetalleDocumentoExterno from '../../../(funcionario)/documentos/ui/seguimiento/SeguimientoDocumentoExterno'

const PdfPreviewReact = dynamic(
  () => import('@/components/preview/reactPdf/PdfPreviewReact'),
  { ssr: false }
)

type Props = {
  doblePanel?: boolean
  abrirEnPantallaCompleta?: boolean
  accionAceptarAsociacionCompletada?: () => void
  accionRechazarAsociacionCompletada?: () => void
  accionEnviarSolicitudExternaCompletada?: () => void
}

export const armarLabelEstadoEnvio = (
  estado: SolicitudesExternasSalidaEstado
) => {
  if (estado === SolicitudesExternasSalidaEstado.ACEPTADO) return 'Entregado'
  if (estado === SolicitudesExternasSalidaEstado.ENVIADO) return 'Enviado'
  if (estado === SolicitudesExternasSalidaEstado.PENDIENTE) return 'Pendiente'
  if (estado === SolicitudesExternasSalidaEstado.RECHAZADO) return 'Rechazado'
  return estado
}

export const PanelRevisionDocumento = ({
  doblePanel,
  abrirEnPantallaCompleta,
  accionAceptarAsociacionCompletada,
  accionRechazarAsociacionCompletada,
  accionEnviarSolicitudExternaCompletada,
}: Props) => {
  const {
    vistaHTML,
    vistaPDF,
    activarVistaPDF,
    activarVistaHTML,
    cargandoDocumento,
    obtenerDocumentoFORM,
    obtenerDocumentoHTML,
    obtenerDocumentoPDF,
    procesandoAccion,
    accionObservarDocumento,
    accionEnviarDocumentoExterno,
    accionDarVistoBueno,
    accionAsociarOtraHojaRuta,
    accionAsociarNuevaHojaRuta,
    accionEnviarDocumentoParaRevision,
    verificarDuplicarDocumento,
    datosSeguimiento,
    mostrarSeguimiento,
    consultaCargarSeguimiento,
    mostrarOcultarSeguimiento,
  } = useDocumento()

  const { rolUsuario } = useAuth()

  const { cerrarPanelDerecho, abrirPanelIzquierdo, cerrarDocumento } =
    useHojaRuta()

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const nuevoDocRef = useRef<NuevoDocRef>(null)
  const confirmRef = useRef<ConfirmRef>(null)
  const nuevaAsociacionRef = useRef<AsociarRef>(null)
  const { cambiarDeRuta } = useProgresoLinealPagina()

  const skeletonPanelPrincipal = () => {
    return (
      <Stack spacing={1} sx={{ m: 4 }}>
        <Skeleton variant="rectangular" height={'1200px'} />
      </Stack>
    )
  }

  const handleAccionEnviar = async () => {
    const documento = obtenerDocumentoFORM()
    if (!documento) return

    if (documento.id !== '0') {
      const successEnviar = await accionEnviarDocumentoParaRevision(
        documento.id
      )
      if (successEnviar) {
        cambiarDeRuta('/admin/hojas-ruta')
      }
    }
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
      disabled: procesandoAccion,
      botonSeleccionableItems: [
        {
          name: 'vista_previa_html',
          label: 'Revisión',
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

    if (
      documento.accionesPermitidas?.visor?.includes(AccionPermitida.OBSERVAR)
    ) {
      acciones.push({
        name: 'observar',
        icono: 'warning',
        tipoAccion: 'boton',
        label: 'Observar',
        disabled: procesandoAccion,
        variant: 'outlined',
        color: 'error',
        onClick: () => {
          confirmRef.current?.open({
            title: 'Observar documento',
            formEnabled: true,
            formLabel: 'Observación',
            formPlaceholder: 'Escriba aquí el motivo de la observación',
            acceptLabel: 'Observar y devolver',
            cancelLabel: 'Cancelar',
            acceptIcon: 'send',
            cancelIcon: 'close',
            onAccept: async ({ mensaje }) => {
              if (!mensaje) return
              const sucess = await accionObservarDocumento(
                documento.id,
                mensaje
              )
              if (sucess) {
                cambiarDeRuta('/admin/hojas-ruta')
              }
            },
          })
        },
      })
    }

    if (
      documento.accionesPermitidas?.visor?.includes(AccionPermitida.APROBAR)
    ) {
      acciones.push({
        name: 'aprobar',
        icono: 'check',
        tipoAccion: 'boton',
        label: 'Aprobar',
        variant: 'outlined',
        color: 'success',
        disabled: procesandoAccion,
        onClick: async () => {
          const success = await accionDarVistoBueno(documento.id)
          if (success) {
            cambiarDeRuta('/admin/hojas-ruta')
          }
        },
      })
    }

    if (
      documento.accionesPermitidas?.visor?.includes(
        AccionPermitida.ACEPTAR_ASOCIACION
      )
    ) {
      acciones.push({
        name: 'aceptar_asociacion',
        icono: 'check',
        tipoAccion: 'boton',
        label: 'Aceptar asociación',
        variant: 'outlined',
        color: 'success',
        disabled: procesandoAccion,
        onClick: async () => {
          const success = await accionDarVistoBueno(documento.id)
          if (success) {
            if (accionAceptarAsociacionCompletada) {
              accionAceptarAsociacionCompletada()
            }
            cerrarDocumento(documento.id)
            cerrarPanelDerecho()
            abrirPanelIzquierdo()
          }
        },
      })
    }

    if (
      documento.accionesPermitidas?.visor?.includes(
        AccionPermitida.RECHAZAR_ASOCIACION
      )
    ) {
      acciones.push({
        name: 'rechazar_asociacion',
        icono: 'warning',
        tipoAccion: 'boton',
        label: 'Rechazar asociación',
        disabled: procesandoAccion,
        variant: 'outlined',
        color: 'error',
        onClick: () => {
          confirmRef.current?.open({
            title: 'Rechazar solicitud de asociación',
            message: '',
            formEnabled: true,
            formLabel: 'Motivo',
            formRequired: true,
            acceptLabel: 'Continuar',
            onAccept: async ({ mensaje }) => {
              if (!mensaje) return
              const success = await accionObservarDocumento(
                documento.id,
                mensaje
              )
              if (success) {
                if (accionRechazarAsociacionCompletada) {
                  accionRechazarAsociacionCompletada()
                }
                cerrarPanelDerecho()
                abrirPanelIzquierdo()
              }
            },
          })
        },
      })
    }

    if (
      documento.accionesPermitidas?.visor?.includes(
        AccionPermitida.VOLVER_A_ENVIAR
      )
    ) {
      acciones.push({
        name: 'volver_enviar',
        icono: 'send',
        label: 'Enviar',
        tipoAccion: 'boton',
        variant: 'contained',
        disabled: procesandoAccion,
        onClick: handleAccionEnviar,
      })
    }

    if (
      documento.accionesPermitidas?.visor?.includes(
        AccionPermitida.ASOCIAR_OTRA_HOJA_RUTA
      ) ||
      documento.accionesPermitidas?.visor?.includes(
        AccionPermitida.ASOCIAR_NUEVA_HOJA_RUTA
      )
    ) {
      acciones.push({
        name: 'solicitar_asociacion',
        label: 'Solicitar asociación',
        icono: 'folder',
        tipoAccion: 'boton',
        variant: 'outlined',
        disabled: procesandoAccion,
        onClick() {
          nuevaAsociacionRef.current?.open({
            onComplete: async (datos) => {
              if (datos.hojaRuta) {
                const success = await accionAsociarOtraHojaRuta(
                  datos.hojaRuta.id,
                  documento.id
                )
                if (success) {
                  cambiarDeRuta('/admin/hojas-ruta?tabBandejaHR=1') // TODO - ver si todavía funciona
                }
                return success
              } else if (datos.asuntoHR) {
                const success = await accionAsociarNuevaHojaRuta(
                  datos.asuntoHR,
                  documento.id
                )
                if (success) {
                  cambiarDeRuta('/admin/hojas-ruta')
                }
                return success
              }
              return false
            },
          })
        },
      })
    }

    if (
      documento.accionesPermitidas?.visor?.includes(AccionPermitida.DUPLICAR) &&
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
      })
    }

    if (
      documento.accionesPermitidas?.visor?.some((accion) =>
        [
          AccionPermitida.ENVIAR_DOCUMENTO_EXTERNO,
          AccionPermitida.REENVIAR_DOCUMENTO_EXTERNO,
        ].includes(accion)
      )
    ) {
      acciones.push({
        name: 'send',
        icono: 'forward_to_inbox',
        label: documento.accionesPermitidas?.visor?.includes(
          AccionPermitida.REENVIAR_DOCUMENTO_EXTERNO
        )
          ? 'Reenviar'
          : 'Enviar',
        tipoAccion: 'boton',
        title_tooltip: 'Enviar documento a otra institución',
        variant: 'outlined',
        color: 'success',
        disabled: procesandoAccion,
        onClick: () => {
          const documento = obtenerDocumentoFORM()
          if (!documento) return

          const destinatarios = obtenerValorDeObjeto<{
            items: Array<ListaDestinatarioType>
          }>({
            values: documento.valores,
            attributeName: 'listaContactos_',
          })

          if (documento.id !== '0') {
            confirmRef.current?.open({
              title: 'Confirmar envío de documento externo',
              message: (
                <Typography>
                  ¿Estás seguro de enviar el documento a la entidad{' '}
                  <strong>
                    {destinatarios?.items?.[0].nombreEntidad ??
                      '"No se logró obtener el nombre de la entidad"'}
                  </strong>
                  ?
                </Typography>
              ),

              onAccept: async () => {
                const success = await accionEnviarDocumentoExterno(
                  documento.id,
                  documento.hojaRuta.id
                )
                if (success && accionEnviarSolicitudExternaCompletada) {
                  accionEnviarSolicitudExternaCompletada()
                }
              },
              onCancel: () => {},
              acceptLabel: 'Si, enviar',
              cancelLabel: 'No, cancelar',
            })
          }
        },
      })
    }

    return acciones
  }

  const renderSeccionObservaciones = (detalleObs: { general: string }) => {
    return (
      <>
        <AlertCustomV2 mensaje={detalleObs.general} variant="info" />
      </>
    )
  }

  const renderSeccionSolicitudAsociacion = (
    usuarioSolicitud: {
      nombre: string
      titulo: string
    },
    citeHojaRuta: string
  ) => {
    return (
      <Alert
        icon={<Icono color="inherit">info</Icono>}
        severity="info"
        variant="outlined"
        color="info"
      >
        <Grid container width={'100%'}>
          <Grid item xs={12} sm={12} md={12}>
            <Typography variant="body1">
              Cuando el flujo del documento concluya, se solicitará una
              asociación del documento a:
            </Typography>
          </Grid>
          <Grid
            item
            xs={12}
            sm={12}
            md={6}
            sx={{
              marginTop: '5px',
            }}
          >
            <Typography variant="body1"> {usuarioSolicitud.nombre} </Typography>
            <Typography variant="body1"> {usuarioSolicitud.titulo} </Typography>
          </Grid>
          <Grid
            item
            xs={12}
            sm={12}
            md={6}
            sx={{
              marginTop: '5px',
            }}
          >
            En la hoja de ruta con cite:
            <Typography variant="body1"> {citeHojaRuta} </Typography>
          </Grid>
        </Grid>
      </Alert>
    )
  }

  const renderEstadoSolicitudExterna = () => {
    const doc = obtenerDocumentoFORM()
    if (!doc) return <></>
    if (!doc.solicitudExterna) return <></>

    const colorEstadoEnvio =
      doc.solicitudExterna.datosOrigen.estado ===
      SolicitudesExternasSalidaEstado.ENVIADO
        ? 'info'
        : undefined

    const datosEnvioExternoOrigen: CardEnvioExternoProps = {
      titulo: 'Origen',
      estado: {
        label: armarLabelEstadoEnvio(doc.solicitudExterna.datosOrigen.estado),
        icono: 'send',
        color: colorEstadoEnvio,
      },
      entidad: {
        sigla: doc.solicitudExterna.datosOrigen.entidad.sigla,
        nombre: doc.solicitudExterna.datosOrigen.entidad.nombre,
      },
      labelEntidad: 'ORIGEN',
      fecha: doc.solicitudExterna.datosOrigen.fecha,
      acciones:
        doc.solicitudExterna.datosOrigen.estado === 'PENDIENTE'
          ? []
          : [
              {
                name: 'seguimiento-externo',
                label: 'Seguimiento externo',
                icon: 'timeline_icon',
                onClick: () => {
                  consultaCargarSeguimiento(doc.id)
                  mostrarOcultarSeguimiento()
                },
              },
            ],
    }

    const colorEstadoEntrega =
      doc.solicitudExterna.datosDestino.estado ===
      SolicitudesExternasSalidaEstado.PENDIENTE
        ? undefined
        : doc.solicitudExterna.datosDestino.estado ===
            SolicitudesExternasSalidaEstado.ACEPTADO
          ? 'success'
          : doc.solicitudExterna.datosDestino.estado ===
              SolicitudesExternasSalidaEstado.RECHAZADO
            ? 'error'
            : undefined

    const mensajeServicioNido:
      | {
          mensaje: string
          color: 'success' | 'error'
        }
      | undefined =
      doc.solicitudExterna.datosDestino.estado ===
        SolicitudesExternasSalidaEstado.PENDIENTE &&
      doc.solicitudExterna.datosDestino.estadoServicio
        ? doc.solicitudExterna.datosDestino.estadoServicio.activo
          ? {
              mensaje: doc.solicitudExterna.datosDestino.estadoServicio.mensaje,
              color: 'success',
            }
          : {
              mensaje: doc.solicitudExterna.datosDestino.estadoServicio.mensaje,
              color: 'error',
            }
        : undefined

    const datosEnvioExternoDestino: CardEnvioExternoProps = {
      titulo: 'Destino',
      estado: {
        label: armarLabelEstadoEnvio(doc.solicitudExterna.datosDestino.estado),
        icono: 'apartment',
        color: colorEstadoEntrega,
      },
      entidad: {
        sigla: doc.solicitudExterna.datosDestino.entidad.sigla,
        nombre: doc.solicitudExterna.datosDestino.entidad.nombre,
      },
      labelEntidad: 'DESTINO',
      fecha: doc.solicitudExterna.datosDestino.fecha,
      observacion: doc.solicitudExterna.datosDestino.observacion
        ? {
            mensaje: doc.solicitudExterna.datosDestino.observacion,
            color: colorEstadoEntrega || 'info',
          }
        : mensajeServicioNido
          ? {
              mensaje: mensajeServicioNido.mensaje,
              color: mensajeServicioNido.color,
            }
          : undefined,
    }

    return (
      <>
        {doc?.solicitudExterna && (
          <Box
            display={'flex'}
            width={'100%'}
            flexDirection={'row'}
            alignContent={'center'}
            justifyContent={'center'}
          >
            <Grid
              container
              width={'100%'}
              sx={{ marginTop: 1, marginBottom: 1, maxWidth: '11in' }}
              columnSpacing={1}
            >
              <Grid
                item
                xs={12}
                sm={12}
                md={6}
                sx={{
                  mb: { xs: 1, sm: 1, md: 0 },
                }}
              >
                <CardEnvioExterno {...datosEnvioExternoOrigen} />
              </Grid>
              <Grid item xs={12} sm={12} md={6}>
                <CardEnvioExterno {...datosEnvioExternoDestino} />
              </Grid>
            </Grid>
          </Box>
        )}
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
          minWidth: '300px',
          overflow: 'auto',
          p:
            xs || sm
              ? '0px 10px 10px 10px'
              : doblePanel
                ? '5px 15px 15px 15px'
                : '10px 30px 30px 30px',
          height: abrirEnPantallaCompleta
            ? `calc(100vh - ${xs ? '160px' : '145px'})`
            : '100%',
        }}
      >
        {rolUsuario?.idRol !== IdRolEnum.GESTOR_SALIDA && renderEstado()}
        {rolUsuario?.idRol === IdRolEnum.GESTOR_SALIDA &&
          renderEstadoSolicitudExterna()}
        <Hoja
          orientation={
            documento?.plantilla?.configPagina?.orientacion ??
            OrientacionPaginaEnum.LANDSCAPE
          }
        >
          <>
            {documento?.hojaRuta.usuarioAsociacion && (
              <Box mb={2}>
                {renderSeccionSolicitudAsociacion(
                  documento.hojaRuta.usuarioAsociacion,
                  documento.hojaRuta.cite
                )}
              </Box>
            )}
            {documento?.observacion && (
              <Box mb={2}>
                {renderSeccionObservaciones(documento.observacion)}
              </Box>
            )}
            <Box dangerouslySetInnerHTML={{ __html: html }} />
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
          height: `calc(100vh - ${abrirEnPantallaCompleta ? (xs || sm ? '150px' : '145px') : xs || sm ? '270px' : '230px'})`,
          width: '100%',
          // p: 1,
        }}
      >
        {base64 ? (
          <PdfPreviewReact fileBase64={{ base64 }} />
        ) : (
          <RecursoNoDisponible
            mensaje="No tienes permisos para visualizar el documento."
            centrar
          />
        )}
      </Box>
    )
  }

  const renderVistaPreviaDocumento = () => {
    return (
      <Box>
        {!cargandoDocumento && (
          <>
            {vistaHTML && renderVistaHTML()}
            {vistaPDF && renderVistaPDF()}
          </>
        )}
      </Box>
    )
  }

  const renderEstado = () => {
    const doc = obtenerDocumentoFORM()
    if (!doc) return <></>
    return (
      <Box p={1} display={'flex'}>
        <SelectorEstados estadoActual={doc.estado} />
        {doc.resumen.clasificacion === ParamClasificacion.SECRETO &&
          (doc.estado === EstadoDocumento.REVISADO ||
            doc.estado === EstadoDocumento.FIRMADO ||
            doc.estado === EstadoDocumento.ANULADO) && (
            <DocSecreto mensaje="Documento secreto" />
          )}
      </Box>
    )
  }

  const renderContenidoPrincipal = () => {
    return (
      <>
        {cargandoDocumento && skeletonPanelPrincipal()}

        {!cargandoDocumento &&
          obtenerDocumentoFORM() &&
          renderVistaPreviaDocumento()}

        {!cargandoDocumento && !obtenerDocumentoFORM() && (
          <RecursoNoDisponible />
        )}
      </>
    )
  }

  const containerRef = React.useRef<HTMLDivElement>(null)

  return (
    <>
      <Box
        ref={containerRef}
        sx={{
          height: `calc(100vh - ${abrirEnPantallaCompleta ? (xs || sm ? '70px' : '70px') : xs || sm ? '185px' : '155px'})`,
          overflow: vistaPDF || abrirEnPantallaCompleta ? 'hidden' : 'auto',
          position: 'relative',
          width: '100%',
          overscrollBehavior: 'none',
        }}
      >
        <HideNavBarCustom
          childrenNavbar={
            <TituloTabla
              tituloPrincipal={`Documentos - ${obtenerDocumentoFORM()?.plantilla?.nombre || obtenerDocumentoFORM()?.asunto || 'Documento'}`}
              tituloSecundario={
                xs ? undefined : obtenerDocumentoFORM()?.cite || ''
              }
              mostrarVolverAtras={abrirEnPantallaCompleta}
              loading={cargandoDocumento || procesandoAccion}
              acciones={armarAccionesDocumento()}
              mostrarSiempreTituloSecundario={true}
              AccionesAutomatico
              flexWrap
            />
          }
          disableHide={abrirEnPantallaCompleta}
          target={containerRef}
        />

        {renderContenidoPrincipal()}
      </Box>

      <FormNuevoDocumento ref={nuevoDocRef} ocultarTipoDocumento={true} />
      <ConfirmDialog ref={confirmRef} />
      <FormNuevaAsociacion ref={nuevaAsociacionRef} />
      <CardDetalleDocumentoExterno
        cerrarDetalle={mostrarOcultarSeguimiento}
        mostrar={mostrarSeguimiento}
        datosDocumentoExterno={datosSeguimiento?.datosSeguimientoExterno || []}
      />
    </>
  )
}
