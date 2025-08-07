import { Icono } from '@/components/Icono'
import {
  Box,
  Card,
  Chip,
  Collapse,
  Divider,
  Grid,
  IconButton,
  Typography,
  useTheme,
} from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { Constantes, IdRolEnum } from '@/config/Constantes'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { removeUnderscore } from '@/utils'
import { useEstado } from '@/hooks/useEstado'
import {
  AccionItem,
  AccionPermitida,
  EstadoHojaRuta,
  HojaRutaInfo,
} from '@/types/hojaRutaTypes'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { FormInputText } from '@/components/form'
import { useForm } from 'react-hook-form'
import 'dayjs/locale/es'
import { useSession } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { imprimir } from '@/utils/imprimir'
import { ParamTipoParticipanteHR } from '@/app/inicio/types/loginTypes'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { EtiquetaLabel } from '../../(funcionario)/hojas-ruta/ui/EtiquetaLabel'
import { useEtiquetas } from '@/context/EtiquetasProvider'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import {
  AsignarEtiquetaRef,
  FormAsignarEtiqueta,
} from '../../(funcionario)/hojas-ruta/ui/FormAsignarEtiqueta'
import { obtenerFecha } from '@/utils/fechas'
import { TiposOpcionesShow, useHojaRuta } from '@/context/HojaRutaProvider'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'

type Props = {
  datos: HojaRutaInfo
  mostrarVolverAtras?: boolean
  accionAbrirHojaRuta?: (id: string) => void
  esDoblePanel?: boolean
  mostrarTitulo?: boolean
  accionRemoverEtiquetaCompletado?: (idEtiqueta: string) => void
  accionAgregarEtiquetasCompletado?: (idEtiqueta: string) => void
}
export type PropsRef = {
  mostrarOpciones: () => void
  ocultarOpciones: () => void
  estadoExpandir: () => boolean
}

const CardResumenHojaRuta = ({
  datos,
  mostrarVolverAtras,
  accionAbrirHojaRuta,
  esDoblePanel,
  mostrarTitulo,
  accionRemoverEtiquetaCompletado,
  accionAgregarEtiquetasCompletado,
}: Props) => {
  const theme = useTheme()
  const {
    actualizarAsunto,
    showOptions,
    setShowOptions,
    sincronizarAdjuntosPeticion,
  } = useHojaRuta()
  const {
    validacionCite, //
    participanteSeleccionado,
    cargoSeleccionado,
    rolUsuario,
  } = useAuth()
  const { accionRemoverEtiqueta, accionAgregarEtiqueta } = useEtiquetas()
  const { cambiarDeRuta, setLoadingPagina } = useProgresoLinealPagina()
  const asignarEtiquetaRef = useRef<AsignarEtiquetaRef>(null)
  const estadoHR = useEstado().getEstadoHojaRuta(datos.estado || '')
  const [loadingAsunto, setLoadingAsunto] = useState<boolean>(false)
  const [editarAsunto, setEditarAsunto] = useState<boolean>(false)
  const { control, getValues, formState, reset, watch } = useForm<{
    asunto: string
  }>({
    defaultValues: {
      asunto: datos.asunto,
    },
    mode: 'all',
  })

  const { sesionPeticionDatos } = useSession()

  const tipoHR = datos.cite.startsWith('HRD-')
    ? 'Hoja de ruta Externa Digital'
    : datos.cite.startsWith('HRF-')
      ? 'Hoja de ruta Externa Física'
      : 'Hoja de ruta'

  const armarAccionesHojaRuta = (datos: HojaRutaInfo) => {
    const acciones: AccionItem[] = []

    if (datos.esCopia) {
      acciones.push({
        tipoAccion: 'chip',
        name: 'copia',
        label: 'COPIA',
        chipColor: 'success',
      })
    }

    if (datos.estado === EstadoHojaRuta.NUEVO) {
      acciones.push({
        tipoAccion: 'chip',
        name: 'estado',
        label: removeUnderscore(datos.estado),
        chipColor: 'info',
      })
    }

    return acciones
  }

  const actualizarAsuntoHR = async () => {
    await guardarActualizarAsuntoPeticion({
      id: datos.id,
      asunto: getValues('asunto'),
    })
  }

  const guardarActualizarAsuntoPeticion = async (datos: {
    id: string
    asunto: string
  }) => {
    setLoadingAsunto(true)

    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/hojas-ruta/${datos.id}/modificar-asunto`,
      tipo: 'patch',
      body: {
        asunto: datos.asunto,
        realizarAccionComo: cargoSeleccionado,
      },
      mostrarMensajeError: true,
      mostrarMensajeExito: true,
    })
    actualizarAsunto(datos.asunto)
    setLoadingAsunto(false)
    if (!esCorrecto) {
      return
    } else {
      setEditarAsunto(false)
    }
  }

  useEffect(() => {
    if (!setShowOptions) return
    let actualizado: {
      [key: string]: boolean
    } = showOptions || {}
    actualizado[TiposOpcionesShow.expandidoDatosGenerales] = true
    if (rolUsuario?.idRol === IdRolEnum.FUNCIONARIO) {
      actualizado[TiposOpcionesShow.expandidoEtiquetas] = true
    }
    if (datos.datosSolicitante) {
      actualizado[TiposOpcionesShow.expanderDatosRemitente] = true
    }
    if (datos.referencias && datos.referencias.length > 0)
      actualizado[TiposOpcionesShow.expandidoReferencias] = false

    if (datos.hojasRutaAgrupadas && datos.hojasRutaAgrupadas.length > 0)
      actualizado[TiposOpcionesShow.expandidoHRagrupadas] = false
    setShowOptions(actualizado)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datos, rolUsuario, setShowOptions])

  const negarShowOptions = (tipo: string) => {
    if (!(showOptions && setShowOptions)) return
    const actualizado = {
      ...showOptions,
      [tipo]: !showOptions[tipo],
    }
    setShowOptions(actualizado)
  }

  useEffect(() => {
    if (datos.sincronizarAdjuntos) {
      async function init() {
        setLoadingPagina(true, 'Verificando información de archivos externos')
        await sincronizarAdjuntosPeticion(datos.id)
        setLoadingPagina(false)
      }
      init()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      {mostrarTitulo && (
        <TituloTabla
          variant="text"
          tituloPrincipal={`Bandeja hoja de ruta`}
          tituloSecundario={validacionCite(datos.cite)}
          acciones={armarAccionesHojaRuta(datos)}
          mostrarVolverAtras={mostrarVolverAtras}
        />
      )}
      <Card
        sx={{
          border: `solid ${theme.palette.divider} 1px`,
          mb: 2,
          width: '100%',
        }}
      >
        <Box width={'100%'}>
          {/* ETIQUETAS */}
          {rolUsuario?.idRol === IdRolEnum.FUNCIONARIO && (
            <>
              <Grid
                container
                sx={{
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Box
                  display={'flex'}
                  alignItems={'center'}
                  sx={{
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    negarShowOptions(TiposOpcionesShow.expandidoEtiquetas)
                  }}
                >
                  <Icono fontSize={'large'}>
                    {showOptions?.[TiposOpcionesShow.expandidoEtiquetas]
                      ? 'expand_more'
                      : 'expand_less'}
                  </Icono>
                  <Typography fontWeight={500} fontSize={'1rem'}>
                    Etiquetas
                  </Typography>
                </Box>
                <Box sx={{ ml: 0.5 }} display={'flex'}>
                  <TooltipCustom title={'Adicionar nueva etiqueta'}>
                    <IconButton
                      sx={{ ml: 'auto' }}
                      size="small"
                      key={'nueva-etiqueta'}
                      id={'nueva-etiqueta'}
                      onClick={() => {
                        asignarEtiquetaRef.current?.open({
                          title: 'Asignar etiqueta',
                          onComplete: async (result) => {
                            if (!result.etiqueta) return
                            const idEtiqueta = result.etiqueta.value
                            const success = await accionAgregarEtiqueta(
                              datos.id,
                              idEtiqueta,
                              cargoSeleccionado
                            )
                            if (!success) return
                            if (accionAgregarEtiquetasCompletado) {
                              accionAgregarEtiquetasCompletado(idEtiqueta)
                            }
                          },
                        })
                      }}
                    >
                      <Icono>add</Icono>
                    </IconButton>
                  </TooltipCustom>
                </Box>
              </Grid>
              {datos.etiquetas.length > 0 && (
                <Collapse
                  in={showOptions?.[TiposOpcionesShow.expandidoEtiquetas]}
                >
                  <Grid container p={'0px 10px 10px 10px'}>
                    {datos.etiquetas.map((idEtiqueta, refIndex) => (
                      <Box
                        key={`Ref-${refIndex}`}
                        sx={{ borderRadio: 1, p: 0.5, maxWidth: '400px' }}
                      >
                        <EtiquetaLabel
                          idEtiqueta={idEtiqueta}
                          accionSeleccionar={() => {
                            cambiarDeRuta(`/admin/etiquetas/${idEtiqueta}`)
                          }}
                          accionEliminar={async () => {
                            const success = await accionRemoverEtiqueta(
                              datos.id,
                              idEtiqueta,
                              cargoSeleccionado
                            )
                            if (!success) return

                            if (accionRemoverEtiquetaCompletado) {
                              accionRemoverEtiquetaCompletado(idEtiqueta)
                            }
                          }}
                        />
                      </Box>
                    ))}
                  </Grid>
                </Collapse>
              )}
              <Divider />
            </>
          )}

          {/* DATOS GENERALES */}
          <Grid
            container
            color={'primary'}
            sx={{
              cursor: 'pointer',
              p: 1,
              display: 'flex',
              alignItems: 'center',
            }}
            onClick={() =>
              negarShowOptions(TiposOpcionesShow.expandidoDatosGenerales)
            }
          >
            <Icono fontSize={'large'}>
              {showOptions?.[TiposOpcionesShow.expandidoDatosGenerales]
                ? 'expand_more'
                : 'expand_less'}
            </Icono>
            <Typography fontWeight={500} fontSize={'1rem'}>
              Datos generales
            </Typography>
            <Box ml="auto" display={'flex'}>
              {estadoHR.label && (
                <Box sx={{ color: theme.palette.grey[200] }} pl={1}>
                  <Chip
                    variant="filled"
                    size="small"
                    color={'default'}
                    label={estadoHR.label}
                  />
                </Box>
              )}
            </Box>
          </Grid>

          <Collapse
            in={showOptions?.[TiposOpcionesShow.expandidoDatosGenerales]}
          >
            <Grid container sx={{ p: '0px 16px 0px 16px' }}>
              {datos.accionesPermitidas?.visor?.includes(
                AccionPermitida.MODIFICAR_ASUNTO_HR
              ) ? (
                <>
                  <Box
                    sx={{
                      color: theme.palette.text.primary,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                    }}
                  >
                    <Typography color={'primary'}>Asunto: </Typography>
                    <Box
                      sx={{
                        flexGrow: editarAsunto ? 1 : undefined,
                        flexDirection: 'column',
                      }}
                    >
                      {editarAsunto ? (
                        <FormInputText
                          id="asunto"
                          control={control}
                          name="asunto"
                          type="text"
                          label=""
                          disabled={!editarAsunto}
                          rules={{
                            required: 'Este campo es requerido',
                            minLength: {
                              value: 3,
                              message: 'Mínimo 3 caracteres',
                            },
                            maxLength: {
                              value: 100,
                              message: 'Máximo 100 caracteres',
                            },
                          }}
                        />
                      ) : (
                        <Typography>{watch('asunto')} </Typography>
                      )}
                    </Box>
                    {participanteSeleccionado &&
                      participanteSeleccionado.tipo ===
                        ParamTipoParticipanteHR.CARGO && (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1px',
                          }}
                        >
                          {editarAsunto ? (
                            <>
                              <IconoTooltip
                                id="editar-asunto-hr"
                                titulo="Cancelar"
                                color="primary"
                                fontSize="small"
                                accion={() => {
                                  setEditarAsunto(false)
                                  reset({ asunto: datos.asunto })
                                }}
                                desactivado={false}
                                icono="cancel"
                                name="Cancelar"
                              />
                              <IconoTooltip
                                id="actualizar-asunto-hr"
                                titulo="Actualizar"
                                color="primary"
                                fontSize="small"
                                accion={async () => {
                                  await actualizarAsuntoHR()
                                }}
                                desactivado={
                                  !formState.isValid || loadingAsunto
                                }
                                icono="save"
                                name="Actualizar asunto"
                              />
                            </>
                          ) : (
                            <IconoTooltip
                              id="editar-asunto-hr"
                              titulo="Editar asunto"
                              color="primary"
                              fontSize="small"
                              accion={() => setEditarAsunto(!editarAsunto)}
                              desactivado={false}
                              icono="edit"
                              name="Editar asunto"
                            />
                          )}
                        </Box>
                      )}
                  </Box>
                  <ProgresoLineal mostrar={loadingAsunto} />
                </>
              ) : (
                <>
                  {esDoblePanel && datos.cite && (
                    <Grid
                      item
                      xs={12}
                      sm={esDoblePanel ? 12 : 6}
                      md={esDoblePanel ? 12 : 4}
                      lg={esDoblePanel ? 12 : 4}
                      p={'0px 0px 10px 0px'}
                    >
                      <Typography color={'primary'}>{tipoHR}</Typography>
                      <Typography>{validacionCite(datos.cite)}</Typography>
                    </Grid>
                  )}

                  {datos.asunto && (
                    <>
                      {esDoblePanel ? (
                        <Grid
                          item
                          xs={12}
                          sm={esDoblePanel ? 12 : 6}
                          md={esDoblePanel ? 12 : 4}
                          lg={esDoblePanel ? 12 : 4}
                          p={'10px 0px 0px 0px'}
                        >
                          <Typography color={'primary'}>Asunto</Typography>
                          <Typography>{datos.asunto}</Typography>
                        </Grid>
                      ) : (
                        <Grid
                          item
                          xs={12}
                          display={'flex'}
                          p={'10px 0px 0px 0px'}
                        >
                          <Typography color={'primary'}>Asunto:</Typography>
                          <Typography ml={'5px'}>{datos.asunto}</Typography>
                        </Grid>
                      )}
                    </>
                  )}
                </>
              )}
            </Grid>

            <Grid container>
              <Grid
                item
                xs={12}
                sm={esDoblePanel ? 12 : 6}
                md={esDoblePanel ? 12 : 4}
                lg={esDoblePanel ? 12 : 4}
                p={1}
                ml={1}
              >
                <Box
                  gap={1}
                  sx={{
                    display: 'flex',
                  }}
                >
                  <Typography color={'primary'}>Tipo: </Typography>
                  {datos.origenHojaRuta}
                </Box>
              </Grid>

              {datos.ventanillaRecepcion && (
                <Grid container sx={{ p: 1 }}>
                  <>
                    <Grid
                      item
                      xs={12}
                      sm={esDoblePanel ? 12 : 6}
                      md={esDoblePanel ? 12 : 4}
                      lg={esDoblePanel ? 12 : 4}
                      p={1}
                    >
                      <Typography color={'primary'}>
                        Recepcionado por
                      </Typography>
                      <Typography>
                        {datos.ventanillaRecepcion.usuario}
                      </Typography>
                      <Typography variant="caption">
                        {datos.ventanillaRecepcion.nombre}
                      </Typography>
                    </Grid>

                    <Grid
                      item
                      xs={12}
                      sm={esDoblePanel ? 12 : 6}
                      md={esDoblePanel ? 12 : 4}
                      lg={esDoblePanel ? 12 : 4}
                      p={1}
                    >
                      <Typography color={'primary'}>
                        Fecha y hora de recepción
                      </Typography>
                      <Typography>
                        {obtenerFecha(
                          datos.ventanillaRecepcion.fecha,
                          'D [de] MMMM [de] YYYY [a las] HH:mm'
                        )}
                      </Typography>
                    </Grid>
                  </>
                </Grid>
              )}

              <Grid container sx={{ p: 1 }}>
                {datos.derivadoPor && (
                  <>
                    <Grid
                      item
                      xs={12}
                      sm={esDoblePanel ? 12 : 6}
                      md={esDoblePanel ? 12 : 4}
                      lg={esDoblePanel ? 12 : 4}
                      p={'0px 10px 10px 10px'}
                    >
                      <UsuarioCustomV2
                        label={'Derivado por'}
                        id={`user-selected-${datos.derivadoPor.nombreParticipante}`}
                        titulo={datos.derivadoPor.nombrePersona || ''}
                        variantTitulo2={'subtitle2'}
                        titulo2={datos.derivadoPor.nombreParticipante}
                        titulo3={obtenerFecha(
                          datos.derivadoPor.fechaDerivacion,
                          'D [de] MMMM [de] YYYY'
                        )}
                        genero={datos.derivadoPor.genero}
                        srcFotoPerfil={datos.derivadoPor.srcFoto}
                        tipoIcono={datos.derivadoPor.tipoParticipante}
                        textoAyuda={
                          datos.accionesPermitidas?.visor?.includes(
                            AccionPermitida.DERIVAR
                          ) && datos.derivadoA
                            ? `Última tarea delegada`
                            : null
                        }
                      />
                    </Grid>
                    <Grid
                      item
                      xs={12}
                      sm={esDoblePanel ? 12 : 6}
                      md={esDoblePanel ? 12 : 4}
                      lg={esDoblePanel ? 12 : 4}
                      p={1}
                    >
                      <Typography color={'primary'}>Proveído</Typography>
                      <Typography>{datos.derivadoPor.proveido}</Typography>
                    </Grid>

                    {datos.derivadoPor?.tiempoAtencion && (
                      <Grid
                        item
                        xs={12}
                        sm={esDoblePanel ? 12 : 6}
                        md={esDoblePanel ? 12 : 4}
                        lg={esDoblePanel ? 12 : 4}
                        p={1}
                      >
                        <Typography color={'primary'}>
                          Tiempo atención
                        </Typography>
                        <Box>
                          <Typography>
                            {datos.derivadoPor.tiempoAtencion.titulo}
                          </Typography>
                        </Box>
                      </Grid>
                    )}
                    {datos.derivadoPor?.prioridad &&
                      datos.derivadoPor?.prioridad.color && (
                        <Grid
                          item
                          xs={12}
                          sm={esDoblePanel ? 12 : 6}
                          md={esDoblePanel ? 12 : 4}
                          lg={esDoblePanel ? 12 : 4}
                          p={1}
                        >
                          <Typography color={'primary'}>Prioridad</Typography>
                          <Box
                            sx={{
                              display: 'inline-block',
                              flexDirection: 'column',
                              alignItems: 'flex-start',
                              textAlign: 'left',
                              border: `solid ${theme.palette.divider} 1px`,
                              borderRadius: 2,
                              p: 0.2,
                              textDecoration: 'none',
                              bgcolor: datos.derivadoPor.prioridad.color,
                              color: '#fff',
                            }}
                          >
                            <Typography variant={'subtitle2'} ml={1} mr={1}>
                              {datos.derivadoPor.prioridad.codigo}
                            </Typography>
                          </Box>
                        </Grid>
                      )}
                  </>
                )}

                {datos.derivadoA && (
                  <>
                    <Grid
                      item
                      xs={12}
                      sm={esDoblePanel ? 12 : 6}
                      md={esDoblePanel ? 12 : 4}
                      lg={esDoblePanel ? 12 : 4}
                      p={1}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      <UsuarioCustomV2
                        label={'Derivado a'}
                        id={`user-selected-${datos.derivadoA.nombreParticipante}`}
                        titulo={datos.derivadoA.nombrePersona || ''}
                        variantTitulo2={'subtitle2'}
                        titulo2={datos.derivadoA.nombreParticipante}
                        titulo3={obtenerFecha(
                          datos.derivadoA.fechaDerivacion,
                          'D [de] MMMM [de] YYYY'
                        )}
                        textoAyuda={
                          datos.accionesPermitidas?.visor?.includes(
                            AccionPermitida.DERIVAR
                          ) && datos.derivadoPor
                            ? `Última acción realizada`
                            : null
                        }
                        genero={datos.derivadoA.genero}
                        srcFotoPerfil={datos.derivadoA.srcFoto}
                        tipoIcono={datos.derivadoA.tipoParticipante}
                      />
                    </Grid>
                    <Grid
                      item
                      xs={12}
                      sm={esDoblePanel ? 12 : 6}
                      md={esDoblePanel ? 12 : 4}
                      lg={esDoblePanel ? 12 : 4}
                      p={1}
                    >
                      <Typography color={'primary'}>
                        Proveído derivado
                      </Typography>
                      <Typography>{datos.derivadoA.proveido}</Typography>
                    </Grid>
                  </>
                )}

                {datos.cerradoPor && (
                  <>
                    <Grid
                      item
                      xs={12}
                      sm={esDoblePanel ? 12 : 6}
                      md={esDoblePanel ? 12 : 4}
                      lg={esDoblePanel ? 12 : 4}
                      p={1}
                    >
                      <UsuarioCustomV2
                        label={'Cerrado por'}
                        id={`user-selected-${datos.cerradoPor.nombreParticipante}`}
                        titulo={datos.cerradoPor.nombrePersona || ''}
                        variantTitulo2={'subtitle2'}
                        titulo2={datos.cerradoPor.nombreParticipante}
                        titulo3={obtenerFecha(
                          datos.cerradoPor.fecha,
                          'D [de] MMMM [de] YYYY'
                        )}
                        genero={datos.cerradoPor.genero}
                        srcFotoPerfil={datos.cerradoPor.srcFoto}
                        tipoIcono={datos.cerradoPor.tipoParticipante}
                      />
                    </Grid>
                  </>
                )}

                {datos.hojaRutaAgrupadaEn && (
                  <>
                    <Grid
                      item
                      xs={12}
                      sm={esDoblePanel ? 12 : 6}
                      md={esDoblePanel ? 12 : 4}
                      lg={esDoblePanel ? 12 : 4}
                      p={1}
                    >
                      <Typography color={'primary'}>
                        Se agrupó a la hoja de ruta:
                      </Typography>
                      <Box>
                        <Typography>{datos.hojaRutaAgrupadaEn.cite}</Typography>
                        <Typography variant="subtitle2">
                          {datos.hojaRutaAgrupadaEn.fechaAgrupacion}
                        </Typography>
                      </Box>
                    </Grid>
                  </>
                )}
              </Grid>
            </Grid>
          </Collapse>

          {datos.datosSolicitante && (
            <>
              <Divider />

              <Grid
                container
                color={'primary'}
                sx={{
                  cursor: 'pointer',
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                }}
                onClick={() =>
                  negarShowOptions(TiposOpcionesShow.expanderDatosRemitente)
                }
              >
                <Icono fontSize={'large'}>
                  {showOptions?.[TiposOpcionesShow.expanderDatosRemitente]
                    ? 'expand_more'
                    : 'expand_less'}
                </Icono>
                <Typography fontWeight={500} fontSize={'1rem'}>
                  Datos del solicitante
                </Typography>
              </Grid>

              <Collapse
                in={showOptions?.[TiposOpcionesShow.expanderDatosRemitente]}
              >
                <Box sx={{ p: '0px 20px 10px 20px' }}>
                  <Grid container spacing={1}>
                    <Grid item xs={12} md={esDoblePanel ? 12 : 4}>
                      <UsuarioCustomV2
                        label={datos.datosSolicitante.solicitante}
                        id={`user-solicitante-${datos.datosSolicitante.nombrePersona}`}
                        titulo={datos.datosSolicitante.nombrePersona}
                        variantTitulo2={'subtitle2'}
                        titulo2={datos.datosSolicitante.titulo}
                        genero={datos.datosSolicitante.genero}
                        srcFotoPerfil={datos.datosSolicitante.srcFoto}
                        tipoIcono={
                          datos.datosSolicitante.tipoPersona ===
                          'Persona juridica'
                            ? 'ENTIDAD'
                            : datos.datosSolicitante.tipoParticipante
                        }
                      />
                    </Grid>

                    <Grid item xs={12} md={esDoblePanel ? 12 : 4}>
                      <Typography color={'primary'}>Tipo</Typography>
                      <Typography variant="body2">
                        {datos.datosSolicitante.tipoPersona}
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={esDoblePanel ? 12 : 4}>
                      <Typography color={'primary'}>Fecha creación</Typography>
                      <Typography variant="body2">
                        {datos.datosSolicitante.fechaCreacion &&
                          obtenerFecha(
                            datos.datosSolicitante.fechaCreacion,
                            'D [de] MMMM [de] YYYY [a las] HH:mm'
                          )}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </Collapse>
            </>
          )}

          {/* DATOS REFERENCIAS */}
          {datos.referencias && datos.referencias.length > 0 && (
            <>
              <Divider />
              <Grid
                container
                color={'primary'}
                sx={{
                  cursor: 'pointer',
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                }}
                onClick={() => {
                  negarShowOptions(TiposOpcionesShow.expandidoReferencias)
                }}
              >
                <Icono fontSize={'large'}>
                  {showOptions?.[TiposOpcionesShow.expandidoReferencias]
                    ? 'expand_more'
                    : 'expand_less'}
                </Icono>
                <Typography fontWeight={500} fontSize={'1rem'}>
                  Referencias
                </Typography>
              </Grid>
              <Collapse
                in={showOptions?.[TiposOpcionesShow.expandidoReferencias]}
              >
                <Grid container p={'0px 10px 10px 10px'}>
                  {datos.referencias.map((ref, refIndex) => (
                    <Box
                      key={`Ref-${refIndex}`}
                      sx={{ borderRadio: 1, p: 0.5, maxWidth: '400px' }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          textAlign: 'left',
                          width: '100%',
                          border: `solid ${theme.palette.divider} 1px`,
                          borderRadius: 3,
                          p: 1,
                          textDecoration: 'none',
                        }}
                      >
                        <Box
                          sx={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            alignContent: 'center',
                          }}
                        >
                          <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                            {ref.cite}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Grid>
              </Collapse>
            </>
          )}

          {/* HOJAS RUTA AGRUPADAS */}
          {datos.hojasRutaAgrupadas && datos.hojasRutaAgrupadas.length > 0 && (
            <>
              <Divider />
              <Grid
                container
                color={'primary'}
                sx={{
                  cursor: 'pointer',
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                }}
                onClick={() => {
                  negarShowOptions(TiposOpcionesShow.expandidoHRagrupadas)
                }}
              >
                <Icono fontSize={'large'}>
                  {showOptions?.[TiposOpcionesShow.expandidoHRagrupadas]
                    ? 'expand_more'
                    : 'expand_less'}
                </Icono>
                <Typography fontWeight={500} fontSize={'1rem'}>
                  Hojas de ruta agrupadas
                </Typography>
              </Grid>

              <Collapse
                in={showOptions?.[TiposOpcionesShow.expandidoHRagrupadas]}
              >
                <Grid container p={'0px 10px 10px 10px'}>
                  {datos.hojasRutaAgrupadas.map((hr, hrIndex) => (
                    <Box
                      key={`HR-agrupada-${hrIndex}`}
                      sx={{ borderRadio: 1, p: 0.5, maxWidth: '400px' }}
                    >
                      <TooltipCustom title={`Abrir hoja de ruta: ${hr.cite}`}>
                        <Box
                          onClick={() => {
                            imprimir('Accion Abrir hoja de ruta...')
                            if (accionAbrirHojaRuta) accionAbrirHojaRuta(hr.id)
                          }}
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            textAlign: 'left',
                            width: '100%',
                            border: `solid ${theme.palette.divider} 1px`,
                            borderRadius: 1,
                            p: 1,
                            cursor: 'pointer',
                            '&:hover': {
                              bgcolor: theme.palette.background.default,
                            },
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 450 }}
                          >
                            {hr.cite}
                          </Typography>
                          <Typography variant="subtitle2" color="textSecondary">
                            Agrupado el {hr.fechaAgrupacion}
                          </Typography>
                        </Box>
                      </TooltipCustom>
                    </Box>
                  ))}
                </Grid>
              </Collapse>
            </>
          )}
        </Box>
      </Card>
      <FormAsignarEtiqueta ref={asignarEtiquetaRef} />
    </>
  )
}

export default CardResumenHojaRuta
