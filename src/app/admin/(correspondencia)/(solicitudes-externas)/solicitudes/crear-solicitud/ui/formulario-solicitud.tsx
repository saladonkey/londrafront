import { useForm } from 'react-hook-form'
import {
  Box,
  Button,
  DialogActions,
  Divider,
  Grid,
  Skeleton,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { IdRolEnum } from '@/app/admin/(administracion)/usuarios/types/rol.enum'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import React, { useEffect, useState } from 'react'
import { FormInputRadio, FormInputText } from '@/components/form'
import { isValidEmail } from '@/utils/validations'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { Icono } from '@/components/Icono'
import { Constantes } from '@/config/Constantes'
import { delay, InterpreteMensajes } from '@/utils'
import { useAlerts, useSession } from '@/hooks'
import { imprimir } from '@/utils/imprimir'
import { useThemeContext } from '@/themes/ThemeRegistry'
import {
  CrearEditarSolicitudType,
  TipoSolicitandeEnum,
} from '../types/solicitudesCRUDTypes'
import { permisoDerivacionType } from '@/app/admin/(correspondencia)/(solicitudes-externas)/solicitudes/crear-solicitud/types/permisosDerivacionTypes'
import TituloFormulario from '@/app/admin/(correspondencia)/(solicitudes-externas)/solicitudes/crear-solicitud/ui/titulo-formulario'
import { useAuth } from '@/context/AuthProvider'
import { DropzoneFile } from '@/components/archivos/Dropzone'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { FormInputDropzoneCustom } from '@/components/form/FormInputDropzoneCustom'
import { convertirUnidadNumber } from '@/utils/conversor'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

interface FormularioSolicitudProps {
  idSolicitud?: string
  tituloFormulario: string
  rutaBotonAtras: string
}

type configArchivoAdjuntoProps = {
  cantidad: number
  tamanioMaximoBytes: number
}

const tipoCargo = [
  {
    key: TipoSolicitandeEnum.PERSONA_NATURAL,
    label: 'Persona Natural',
  },
  {
    key: TipoSolicitandeEnum.ENTIDAD_PRIVADA,
    label: 'Privada/Otro',
  },
  {
    key: TipoSolicitandeEnum.ENTIDAD_PUBLICA,
    label: 'Entidad Pública',
  },
]

export default function FormularioSolicitud({
  idSolicitud,
  tituloFormulario,
  rutaBotonAtras,
}: FormularioSolicitudProps) {
  const methodsUseForm = useForm<CrearEditarSolicitudType>({
    defaultValues: {
      solicitante: TipoSolicitandeEnum.PERSONA_NATURAL,
      asunto: '',
      observaciones: undefined,
      institucion: undefined,
      remitente: undefined,
      cargo: undefined,
      citeReferencial: undefined,
      correo: undefined,
      archivos: '[]',
    },
    mode: 'all',
  })

  const { setValue, formState, getValues, control, watch, trigger } =
    methodsUseForm

  const { themeMode } = useThemeContext()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [configAdjunto, seConfigAdjunto] = useState<configArchivoAdjuntoProps>({
    cantidad: 30,
    tamanioMaximoBytes: convertirUnidadNumber(10, 'MB a bytes'),
  })

  const [loading, setLoading] = useState<boolean>(false)
  const [loadingAdjuntos, setLoadingAdjuntos] = useState<boolean>(false)
  const [archivosConError, setArchivosConError] = useState<number | undefined>()

  const [loadingConfiguracion, setLoadingConfiguracion] =
    useState<boolean>(false)

  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const { rolUsuario } = useAuth()
  const idRolUsuario = rolUsuario?.idRol
  const tipoCargoValue = watch('solicitante')

  const [listaPermisosDerivacion, setListaPermisosDerivacion] = useState<
    permisoDerivacionType[]
  >([])

  const [sw, setSw] = useState<boolean>(false)

  const { cambiarDeRuta, loadingPagina } = useProgresoLinealPagina()

  const valorPorDefectoTipoCargo = async () => {
    await delay(200)
    if (idRolUsuario === IdRolEnum.ENTIDAD_PUBLICA) {
      setValue('solicitante', TipoSolicitandeEnum.ENTIDAD_PUBLICA)
    } else {
      setValue('solicitante', TipoSolicitandeEnum.PERSONA_NATURAL)
    }
  }

  const guardarSolicitud = async (data: CrearEditarSolicitudType) => {
    if (JSON.parse(data.archivos).length === 0) {
      Alerta({
        mensaje: 'Debe adjuntar al menos un documento',
        variant: 'error',
      })
      return
    }

    await guardarSolicitudPeticion(data)
  }

  const guardarSolicitudPeticion = async (data: CrearEditarSolicitudType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/solicitudes-ciudadano${idSolicitud ? `/${idSolicitud}` : ''}`,
        tipo: idSolicitud ? 'PUT' : 'POST',
        body: {
          ...data,
          archivos: data.archivos
            ? JSON.parse(data.archivos).map((arch: DropzoneFile) => ({
                uuid: arch.nombreUUID,
                nombre: arch.nombreOriginal,
              }))
            : [],
          ...(listaPermisosDerivacion.length === 0
            ? {}
            : {
                derivacion: {
                  idTipo:
                    listaPermisosDerivacion.length === 1
                      ? listaPermisosDerivacion[0]?.idTipo
                      : data.idDerivacion?.value.split('-')[0],
                  tipo:
                    listaPermisosDerivacion.length === 1
                      ? listaPermisosDerivacion[0]?.tipo
                      : data.idDerivacion?.value.split('-')[1],
                  idUsuario:
                    listaPermisosDerivacion.length === 1
                      ? listaPermisosDerivacion[0]?.idUsuario
                      : data.idDerivacion?.value.split('-')[2] === 'null'
                        ? null
                        : data.idDerivacion?.value.split('-')[2] || null,
                  cargoInterino:
                    listaPermisosDerivacion.length === 1
                      ? listaPermisosDerivacion[0]?.cargoInterino
                      : data.idDerivacion?.value.split('-')[3] === 'null'
                        ? null
                        : data.idDerivacion?.value.split('-')[3] || null,
                },
              }),
        },
      })
      imprimir('respuesta', respuesta)
      loadingPagina(
        `/admin/solicitudes/revisar/${respuesta?.datos?.id}`,
        'Guardando solicitud...'
      )
      await delay(1000)
      cambiarDeRuta(`/admin/solicitudes/revisar/${respuesta?.datos?.id}`)
    } catch (e) {
      imprimir('Error al guardar la solicitud', e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const obtenerDatosSolicitud = async () => {
    try {
      setLoadingConfiguracion(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/solicitudes-ciudadano/${idSolicitud}`,
        tipo: 'GET',
      })

      if (respuesta?.datos?.citeDocumento || respuesta?.datos?.citeHojaRuta) {
        Alerta({
          mensaje: `La solicitud ya fue derivada, no es posible modificarla`,
          variant: 'error',
        })
        cambiarDeRuta('/admin/solicitudes')
      }
      setValue('asunto', respuesta.datos.asunto)
      setValue('observaciones', respuesta.datos.observaciones)
      setValue('archivos', JSON.stringify(respuesta.datos.adjuntos))
      setValue('idDerivacion', {
        key: respuesta?.datos?.derivacion?.idTipo,
        value: `${respuesta?.datos?.derivacion?.idTipo}-${respuesta.datos.derivacion?.tipo}-${respuesta.datos.derivacion?.idUsuario}`,
        label: respuesta?.datos?.derivacion?.nombre,
      })
      if (
        respuesta?.datos.solicitante === TipoSolicitandeEnum.ENTIDAD_PUBLICA ||
        respuesta?.datos.solicitante === TipoSolicitandeEnum.ENTIDAD_PRIVADA
      ) {
        setValue('solicitante', respuesta.datos.solicitante)
        setValue('institucion', respuesta.datos.institucion)
        setValue('remitente', respuesta.datos.remitente)
        setValue('cargo', respuesta.datos.cargo)
        setValue('citeReferencial', respuesta.datos.citeReferencial)
        setValue('correo', respuesta.datos.correo)
      }
      setSw(!sw)
      trigger()
    } catch (e) {
      imprimir('error solicitud revisar', e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      cambiarDeRuta('/admin/solicitudes')
    } finally {
      setLoadingConfiguracion(false)
    }
  }

  const obtenerConfigPlantillaExterno = async () => {
    try {
      setLoadingConfiguracion(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/solicitudes-ciudadano/obtener-plantilla`,
      })
      seConfigAdjunto(respuesta.datos)
    } catch (e) {
      imprimir('Error al obtener permisos de derivación', e)
    }
  }

  const obtenerPermisosDerivacionPeticion = async () => {
    try {
      setLoadingConfiguracion(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/permisos-derivacion/permisos-ventanilla-digital`,
      })
      imprimir('respuesta permisos derivacion', respuesta)
      setListaPermisosDerivacion(respuesta.datos)
    } catch (e) {
      imprimir('Error al obtener permisos de derivación', e)
    }
  }

  const valorPorDefectoEntidad = () => {
    const entidad =
      rolUsuario?.datosAcceso.participante?.datosParticipante[0].nombreTipo
    if (entidad && rolUsuario?.idRol === IdRolEnum.ENTIDAD_PUBLICA) {
      setValue('institucion', entidad)
    }
  }

  useEffect(() => {
    const init = () => {
      obtenerConfigPlantillaExterno().finally()
      obtenerPermisosDerivacionPeticion().then(() => {
        if (!idSolicitud) {
          valorPorDefectoTipoCargo().finally(() => {
            setLoadingConfiguracion(false)
          })
        } else {
          obtenerDatosSolicitud().finally()
        }
      })
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idSolicitud])

  useEffect(() => {
    if (idRolUsuario) {
      valorPorDefectoEntidad()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idRolUsuario])

  return (
    <>
      <Box
        sx={{
          justifyContent: 'center',
          alignItems: 'center',
          display: 'flex',
        }}
      >
        <Grid
          container
          justifyContent="center"
          alignItems="center"
          sx={{ maxWidth: '1600px' }}
        >
          <TituloFormulario
            tituloPrincipal={`${tituloFormulario}`}
            rutaBtnAtras={`${rutaBotonAtras}`}
          />
          <Box
            sx={{
              padding: `${xs ? '0.2rem' : '0.5rem 2rem 0.5rem 2rem'}`,
              width: '100%',
              height: 'auto',
              borderRadius: '0 0 20px 20px',
              border: themeMode === 'light' ? '1px solid' : 'none',
              borderColor: theme.palette.grey[300],
              borderTop: '0px',
              background: theme.palette.background.paper,
            }}
          >
            <Grid container direction={'row'}>
              <Grid item xs={12} md={6}>
                <Box
                  sx={{
                    padding: `${xs ? '1rem' : '0.5rem 2rem 0.5rem 2rem'}`,
                  }}
                >
                  {loadingConfiguracion ? (
                    <>
                      <Skeleton key={`skeleton-1`} height={'120px'} />
                      <Skeleton key={`skeleton-2`} height={'320px'} />
                    </>
                  ) : (
                    <Grid
                      container
                      direction={'column'}
                      justifyContent="space-evenly"
                    >
                      <Grid item xs={12} md={12}>
                        <Typography variant="subtitle1">
                          Registro de datos
                        </Typography>
                        <Divider />

                        <Box height={'15px'} />
                        <AlertCustomV2
                          mensaje={
                            'Todos los campos marcados con  *  son de llenado obligatorio.'
                          }
                          variant="info"
                        />
                      </Grid>
                      <Box height={'10px'} />
                      <Grid item xs={12} sm={12} md={12}>
                        <FormInputRadio
                          id="solicitante"
                          name="solicitante"
                          control={control}
                          label=""
                          options={tipoCargo
                            .filter((tipoCargo) => {
                              if (idRolUsuario === IdRolEnum.ENTIDAD_PUBLICA) {
                                return (
                                  tipoCargo.key ===
                                  TipoSolicitandeEnum.ENTIDAD_PUBLICA
                                )
                              } else {
                                return (
                                  tipoCargo.key !==
                                  TipoSolicitandeEnum.ENTIDAD_PUBLICA
                                )
                              }
                            })
                            .map((tipo) => ({
                              key: tipo.key,
                              value: tipo.key,
                              label: tipo.label,
                              disabled:
                                idRolUsuario === IdRolEnum.ENTIDAD_PUBLICA &&
                                tipo.key !== TipoSolicitandeEnum.ENTIDAD_PUBLICA
                                  ? true
                                  : idRolUsuario !==
                                      IdRolEnum.ENTIDAD_PUBLICA &&
                                    tipo.key ===
                                      TipoSolicitandeEnum.ENTIDAD_PUBLICA,
                            }))}
                          rules={{
                            required: 'Este campo es requerido',
                          }}
                          disabled={loading}
                          horizontal
                          onChange={(value) => {
                            if (value === null) return
                            if (value === TipoSolicitandeEnum.PERSONA_NATURAL) {
                              setValue('correo', undefined)
                              setValue('remitente', undefined)
                              setValue('cargo', undefined)
                              setValue('institucion', undefined)
                              setValue('citeReferencial', undefined)
                            }
                          }}
                        />
                      </Grid>
                      {(tipoCargoValue ===
                        TipoSolicitandeEnum.ENTIDAD_PRIVADA ||
                        idRolUsuario === IdRolEnum.ENTIDAD_PUBLICA) && (
                        <>
                          <Grid item xs={12} sm={12} md={12}>
                            <FormInputText
                              id={'institucion'}
                              control={control}
                              name="institucion"
                              label="Institución"
                              variant={'outlined'}
                              rules={{
                                required: 'Este campo es requerido',
                                minLength: {
                                  value: 3,
                                  message:
                                    'El campo debe tener mínimo 3 caracteres',
                                },
                                maxLength: {
                                  value: 100,
                                  message:
                                    'El campo debe tener máximo 100 caracteres',
                                },
                              }}
                              disabled={
                                idRolUsuario === IdRolEnum.ENTIDAD_PUBLICA ||
                                loading
                              }
                              placeholder="Ej: Banco Nacional de Bolivia"
                            />
                          </Grid>
                          <Box height={'15px'} />
                          <Grid
                            container
                            direction={'row'}
                            spacing={{
                              md: 1,
                            }}
                          >
                            <Grid item xs={12} md={6}>
                              <FormInputText
                                id={'remitente'}
                                control={control}
                                name="remitente"
                                label="Remitente"
                                disabled={loading}
                                variant={'outlined'}
                                rules={{
                                  minLength: {
                                    value: 3,
                                    message:
                                      'El campo debe tener mínimo 3 caracteres',
                                  },
                                  required: 'Este campo es requerido',
                                  maxLength: {
                                    value: 100,
                                    message:
                                      'El campo debe tener máximo 100 caracteres',
                                  },
                                }}
                                placeholder="Ej: Juan Perez"
                              />
                            </Grid>

                            <Grid item xs={12} sm={12} md={6}>
                              <FormInputText
                                id={'cargo'}
                                control={control}
                                name="cargo"
                                variant={'outlined'}
                                disabled={loading}
                                label="Cargo"
                                rules={{
                                  minLength: {
                                    value: 3,
                                    message:
                                      'El campo debe tener mínimo 3 caracteres',
                                  },
                                  required: 'Este campo es requerido',
                                  maxLength: {
                                    value: 100,
                                    message:
                                      'El campo debe tener máximo 100 caracteres',
                                  },
                                }}
                                placeholder="Ej: Gerente General"
                              />
                            </Grid>
                          </Grid>
                          <Box height={'15px'} />
                          <Box height={'15px'} />
                          <Grid item xs={12} sm={12} md={12}>
                            <FormInputText
                              id={'citeReferencial'}
                              control={control}
                              name="citeReferencial"
                              label="Cite del documento"
                              disabled={loading}
                              variant={'outlined'}
                              rules={{
                                minLength: {
                                  value: 3,
                                  message:
                                    'El campo debe tener mínimo 3 caracteres',
                                },
                                maxLength: {
                                  value: 70,
                                  message:
                                    'El campo debe tener máximo 70 caracteres',
                                },
                              }}
                              placeholder="Ej: DOC/0001"
                            />
                          </Grid>
                          <Box height={'15px'} />
                          <Grid item xs={12} sm={12} md={12}>
                            <FormInputText
                              id={'correo'}
                              control={control}
                              name="correo"
                              label="Correo electrónico al que desea ser notificado"
                              variant={'outlined'}
                              disabled={loading}
                              rules={{
                                minLength: {
                                  value: 4,
                                  message:
                                    'El campo debe tener mínimo 4 caracteres',
                                },
                                validate: (value) => {
                                  if (
                                    typeof value === 'string' &&
                                    !isValidEmail(value)
                                  )
                                    return 'No es un correo válido'
                                },
                                required: 'Este campo es requerido',
                                maxLength: {
                                  value: 70,
                                  message:
                                    'El campo debe tener máximo 70 caracteres',
                                },
                              }}
                              placeholder="Ej: juanperez@ejemplo.com"
                            />
                          </Grid>
                        </>
                      )}
                      <Box height={'15px'} />
                      <Grid item xs={12} sm={12} md={12}>
                        <FormInputText
                          id={'asunto'}
                          control={control}
                          name="asunto"
                          multiline={true}
                          rows={5}
                          variant={'outlined'}
                          label="Asunto"
                          disabled={loading}
                          rules={{
                            required: 'Este campo es requerido',
                            minLength: {
                              value: 3,
                              message:
                                'El campo debe tener mínimo 3 caracteres',
                            },
                            maxLength: {
                              value: 150,
                              message:
                                'El campo debe tener máximo 150 caracteres',
                            },
                          }}
                          placeholder="Ej: Solicitud de certificado de trabajo"
                        />
                      </Grid>
                      <Box height={'15px'} />
                      <Grid item xs={12} sm={12} md={12}>
                        <FormInputText
                          id={'observaciones'}
                          control={control}
                          name="observaciones"
                          label="Observaciones"
                          disabled={loading}
                          multiline={true}
                          variant={'outlined'}
                          rows={5}
                          rules={{
                            minLength: {
                              value: 3,
                              message:
                                'El campo debe tener mínimo 3 caracteres',
                            },
                            maxLength: {
                              value: 150,
                              message:
                                'El campo debe tener máximo 150 caracteres',
                            },
                          }}
                          placeholder="Ej: Es de atención urgente"
                        />
                      </Grid>
                      <Box height={'20px'} />
                    </Grid>
                  )}
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Box
                  sx={{
                    padding: `${xs ? '1rem' : '0.5rem 2rem 0.5rem 2rem'}`,
                  }}
                >
                  {loadingConfiguracion ? (
                    <Skeleton key={`skeleton-derivacion`} height={'180px'} />
                  ) : (
                    <>
                      {listaPermisosDerivacion.length > 1 && (
                        <>
                          <Grid item xs={12} md={12}>
                            <Typography variant="subtitle1">
                              Derivación de documento
                            </Typography>
                            <Divider />
                            <Box height={'15px'} />
                          </Grid>
                          <Grid item xs={12} sm={12} md={12}>
                            <FormInputAutocomplete
                              id={'id-derivacion'}
                              name={'idDerivacion'}
                              control={control}
                              label={'Seleccione un destino'}
                              freeSolo
                              newValues
                              forcePopupIcon
                              disabled={loading}
                              placeholder={'Ej: Ventanilla Sucursal La Paz'}
                              variant={'outlined'}
                              options={listaPermisosDerivacion?.map(
                                (option) => ({
                                  key: option.idTipo,
                                  value: `${option.idTipo}-${option.tipo}-${option.idUsuario || ''}-${option.cargoInterino}`,
                                  label: option.nombre,
                                })
                              )}
                              rules={{
                                required: 'Este campo es requerido',
                              }}
                              getOptionLabel={(option) => option.label}
                              renderOption={(option) => <>{option.label} </>}
                              searchIcon
                            />
                          </Grid>
                          <Box height={'25px'} />
                        </>
                      )}
                    </>
                  )}

                  <Grid item xs={12} md={12}>
                    <Typography variant="subtitle1">
                      Documentos adjuntos
                    </Typography>
                    <Divider />
                    <Box height={'15px'} />
                  </Grid>
                  <Grid item xs={12} sm={12} md={12}>
                    <FormInputDropzoneCustom
                      origen="ventanilla-digital"
                      control={control}
                      id="archivos"
                      name="archivos"
                      label="Archivos adjuntos"
                      multiple
                      variant="outlined"
                      tipoPermitido={'pdf'}
                      tamanioMaximoBytes={configAdjunto.tamanioMaximoBytes}
                      maxFiles={configAdjunto.cantidad}
                      disabled={loading}
                      setLoading={setLoadingAdjuntos}
                      archivosConError={setArchivosConError}
                      rules={{
                        required: 'Este campo es requerido',
                        validate: (value) => {
                          if (!value.trim() || value === '[]') {
                            return 'Este campo es requerido'
                          }
                          return true
                        },
                      }}
                    />
                    {archivosConError !== undefined && archivosConError > 0 && (
                      <Typography color="error" variant="caption">
                        {archivosConError === 1
                          ? 'Limpie el archivo erróneo antes de guardar el documento.'
                          : `Limpie los ${archivosConError} archivos erróneos antes de guardar el documento.`}
                      </Typography>
                    )}
                  </Grid>
                </Box>
              </Grid>
            </Grid>
            <ProgresoLineal mostrar={loading} />
            {!loadingConfiguracion && (
              <DialogActions
                sx={{
                  justifyContent: 'flex-end',
                }}
              >
                <Button
                  id="btn-guardar-stepper"
                  type={'button'}
                  disabled={
                    loading ||
                    loadingAdjuntos ||
                    !formState.isValid ||
                    (archivosConError && archivosConError > 0)
                      ? true
                      : false
                  }
                  variant="contained"
                  startIcon={<Icono color="inherit">fast_forward</Icono>}
                  onClick={async () => {
                    imprimir('Enviando formulario ciudadano')
                    await guardarSolicitud(getValues())
                  }}
                >
                  Continuar
                </Button>
              </DialogActions>
            )}
          </Box>
        </Grid>
      </Box>
    </>
  )
}
