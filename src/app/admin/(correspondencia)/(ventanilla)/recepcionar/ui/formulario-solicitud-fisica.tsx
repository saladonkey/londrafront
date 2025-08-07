import { optionTypeEntidad } from '@/app/iniciar/page'
import { EntidadOptionType } from '@/app/iniciar/types/entidadesTypes'
import { Icono } from '@/components/Icono'
import {
  FormInputDropdown,
  FormInputText,
  optionType,
  FormInputDropzone,
} from '@/components/form'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { Constantes } from '@/config/Constantes'
import { useSession } from '@/hooks'
import { Servicios } from '@/services'
import { convertirUnidadNumber } from '@/utils/conversor'
import { imprimir } from '@/utils/imprimir'
import { isValidEmail } from '@/utils/validations'
import {
  Box,
  Button,
  Grid,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'

export enum TipoPersonaEnum {
  PERSONA_NATURAL = 'PERSONA_NATURAL',
  ENTIDAD_PUBLICA = 'ENTIDAD_PUBLICA',
  ENTIDAD_PRIVADA = 'ENTIDAD_PRIVADA',
}

export enum TipoInstitucionEnum {
  PUBLICA = 'PUBLICA',
  PRIVADA = 'PRIVADA',
}

type configArchivoAdjuntoProps = {
  cantidad: number
  tamanioMaximoBytes: number
}

export type CrearEditarSolicitudType = {
  tipoPersona: TipoPersonaEnum | ''
  tipoInstitucion?: TipoInstitucionEnum
  nombreInstitucion?: string
  remitente?: string
  cargo?: string
  citeReferencial?: string
  idGobBo?: string
  entidadGobBo?: optionTypeEntidad | undefined
  asunto: string
  correo?: string
  observaciones?: string
  idVentanilla?: string
  archivos?: string // JSON.stringify(DropzoneFile[])
}

export enum ParamTipoParticipanteHR {
  GESTOR_CORRESPONDENCIA = 'GESTOR_CORRESPONDENCIA',
  VENTANILLA = 'VENTANILLA',
  CARGO = 'CARGO',
  USUARIO = 'USUARIO',
  ENTIDAD = 'ENTIDAD',
  UNIDAD = 'UNIDAD',
}

export type FormParams = {
  tipoPersonaList: Array<optionType>
}

type Props = {
  parametros: FormParams
  solicitud?: CrearEditarSolicitudType
  loading?: boolean
  accionCancelar?: () => void
  accionRecepcionar?: (solicitud: CrearEditarSolicitudType) => void
  accionRecepcionarDerivar?: (solicitud: CrearEditarSolicitudType) => void
  accionSiguiente?: (solicitud: CrearEditarSolicitudType) => void
}

export const FormularioSolicitudFisica = ({
  loading,
  parametros,
  solicitud,
  accionCancelar,
  accionRecepcionar,
  accionRecepcionarDerivar,
  accionSiguiente,
}: Props) => {
  const { handleSubmit, watch, control, reset, setValue, clearErrors } =
    useForm<CrearEditarSolicitudType>({
      defaultValues: {
        asunto: '',
        tipoPersona: '',
        correo: '',
        nombreInstitucion: '',
        remitente: '',
        idGobBo: '',
        cargo: '',
        citeReferencial: '',
        observaciones: '',
        archivos: '[]',
      },
    })

  const tipoPersona = watch('tipoPersona')
  const { sesionPeticion } = useSession()
  const [entidadesData, setEntidadesData] = useState<EntidadOptionType[]>([])
  const [loadingAutoComplete, setLoadingAutoComplete] = useState<boolean>(false)
  const [archivosConError, setArchivosConError] = useState<number | undefined>()
  const [loadingAdjunto, setLoadingAdjunto] = useState<boolean>(false)
  const [configAdjunto, seConfigAdjunto] = useState<configArchivoAdjuntoProps>({
    cantidad: 30,
    tamanioMaximoBytes: convertirUnidadNumber(10, 'MB a bytes'),
  })
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))

  const anioActual = dayjs().year()

  const [esRequerido, setEsRequerido] = useState<boolean>(false)

  const obtenerEntidades = async () => {
    try {
      setLoadingAutoComplete(true)
      const respuesta = await Servicios.get({
        url: `${Constantes.baseUrl}/admin/configuracion-inicial/entidades-publicas`,
      })
      setEntidadesData(respuesta?.datos)
    } catch (e) {
      imprimir(`Error al obtener entidades: ${e}`)
    } finally {
      setLoadingAutoComplete(false)
    }
  }

  const obtenerConfigPlantillaExterno = async () => {
    try {
      setLoadingAdjunto(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/solicitudes/obtener-plantilla-fisico`,
        tipo: 'GET',
      })
      //si el maximo de archivos adjuntos es mayor que del .env se envia la cantidad maxima del env
      seConfigAdjunto(respuesta.datos)
    } catch (e) {
      imprimir('Error al obtener permisos de derivación', e)
    } finally {
      setLoadingAdjunto(false)
    }
  }

  const handleRecepcionar = (data: CrearEditarSolicitudType) => {
    if (accionRecepcionar) {
      accionRecepcionar(data)
    }
  }
  const handleRecepcionarDerivar = (data: CrearEditarSolicitudType) => {
    if (accionRecepcionarDerivar) {
      accionRecepcionarDerivar(data)
    }
  }

  const handleValidacion = (accion: 'recepcionar' | 'derivar') => {
    if (accion === 'derivar') {
      setEsRequerido(true)
    } else {
      setEsRequerido(false)
    }
    handleSubmit(
      accion === 'derivar' ? handleRecepcionarDerivar : handleRecepcionar
    )()
  }

  const cantidadAdjuntosError = () => {
    if (archivosConError) return archivosConError > 0 ? true : false
    return false
  }

  useEffect(() => {
    obtenerEntidades().finally()
    obtenerConfigPlantillaExterno().finally()
    reset({
      asunto: solicitud?.asunto || '',
      tipoPersona: solicitud?.tipoPersona || '',
      tipoInstitucion: solicitud?.tipoInstitucion,
      correo: solicitud?.correo,
      idGobBo: solicitud?.idGobBo,
      nombreInstitucion: solicitud?.nombreInstitucion,
      entidadGobBo: {
        key: solicitud?.idGobBo,
        value: solicitud?.idGobBo,
        label: solicitud?.nombreInstitucion,
      },
      remitente: solicitud?.remitente,
      cargo: solicitud?.cargo,
      citeReferencial: solicitud?.citeReferencial,
      observaciones: solicitud?.observaciones,
      idVentanilla: solicitud?.idVentanilla,
      archivos: solicitud?.archivos || '[]',
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solicitud, reset])

  return (
    <Paper sx={{ p: 4 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} sm={6}>
          <Grid container>
            <Grid item xs={12} mb={2}>
              <FormInputText
                control={control}
                name="asunto"
                id="asunto"
                label="Asunto"
                disabled={loading}
                placeholder="Ej.: Solicitud de Certificado de trabajo"
                variant="outlined"
                rules={{ required: 'este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12} mb={2}>
              <FormInputText
                id={'correo'}
                control={control}
                name="correo"
                type={'email'}
                label="Correo"
                size={'small'}
                variant="outlined"
                placeholder="Ej.: juan.perez@gmail.com"
                disabled={loading}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (typeof value === 'string' && !isValidEmail(value))
                      return 'No es un correo válido'
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} mb={2}>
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
                    message: 'El campo debe tener mínimo 3 caracteres',
                  },
                  maxLength: {
                    value: 150,
                    message: 'El campo debe tener máximo 150 caracteres',
                  },
                }}
                placeholder="Ej.: Es de atención urgente"
              />
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={6}>
          <Grid container xs={12}>
            <Grid item xs={12} mb={2}>
              <FormInputDropdown
                control={control}
                name="tipoPersona"
                id={'tipoPersona'}
                label="Solicitante"
                disabled={loading}
                variant="outlined"
                options={parametros.tipoPersonaList}
                rules={{ required: 'Este campo es requerido' }}
                onChange={() => {
                  setValue('idGobBo', undefined)
                  setValue('nombreInstitucion', '')
                  setValue('entidadGobBo', {
                    key: '',
                    value: '',
                    label: '',
                    metadata: { nombre: '', sigla: '' },
                  })
                }}
              />
            </Grid>
            <Grid item xs={12} mb={2}>
              <FormInputText
                control={control}
                name="remitente"
                id="remitente"
                label="Remitente"
                variant="outlined"
                placeholder="Ej.: Juan Perez"
                disabled={loading}
                rules={{
                  required: 'Este campo es requerido',
                  maxLength: {
                    value: 100,
                    message: 'El campo debe tener máximo 100 caracteres',
                  },
                  minLength: {
                    value: 3,
                    message: 'El campo debe tener mínimo 3 caracteres',
                  },
                }}
              />
            </Grid>
            {(tipoPersona === TipoPersonaEnum.ENTIDAD_PUBLICA ||
              tipoPersona === TipoPersonaEnum.ENTIDAD_PRIVADA) && (
              <>
                <Grid item xs={12} mb={2}>
                  {tipoPersona === TipoPersonaEnum.ENTIDAD_PUBLICA ? (
                    <FormInputAutocomplete
                      id={'entidadGobBo'}
                      control={control}
                      name="entidadGobBo"
                      label="Entidad Gob.bo"
                      placeholder="Elija una opción"
                      loading={loadingAutoComplete}
                      variant="outlined"
                      searchIcon
                      selectOnFocus
                      newValues
                      forcePopupIcon
                      options={entidadesData.map((entidad) => ({
                        key: `${entidad.id}`,
                        value: `${entidad.id}`,
                        label: `${entidad.nombre} - ${entidad.sigla}`,
                        metadata: {
                          nombre: entidad.nombre,
                          sigla: entidad.sigla,
                        },
                      }))}
                      isOptionEqualToValue={(option, value) =>
                        option.value === value.value
                      }
                      getOptionLabel={(option) => option.label}
                      renderOption={(option) => (
                        <Typography noWrap>{option.label}</Typography>
                      )}
                      onChange={(keys: any) => {
                        if (keys) {
                          const current = entidadesData.find(
                            (entidad) => `${entidad.id}` === keys.key
                          )
                          if (!current) return
                          setValue('idGobBo', current.id ?? '')
                          setValue('nombreInstitucion', current.nombre ?? '')
                          clearErrors('idGobBo')
                        } else {
                          setValue('idGobBo', '')
                          setValue('nombreInstitucion', '')
                        }
                      }}
                      rules={{
                        required: 'Este campo es requerido',
                      }}
                    />
                  ) : (
                    <FormInputText
                      control={control}
                      name="nombreInstitucion"
                      id="nombreInstitucion"
                      label="Institución"
                      variant="outlined"
                      placeholder="Ej.: Banco Central de Bolivia"
                      disabled={loading}
                      rules={{ required: 'Este campo es requerido' }}
                    />
                  )}
                </Grid>
                <Grid item xs={12} mb={2}>
                  <FormInputText
                    control={control}
                    name="cargo"
                    id="cargo"
                    label="Cargo"
                    variant="outlined"
                    placeholder="Ej.: Gerente General"
                    disabled={loading}
                  />
                </Grid>

                <Grid item xs={12} mb={2}>
                  <FormInputText
                    control={control}
                    name="citeReferencial"
                    id="citeReferencial"
                    label="CITE"
                    variant="outlined"
                    placeholder={`Ej.: DOC-001-${anioActual}`}
                    disabled={loading}
                    rules={{ required: 'Este campo es requerido' }}
                  />
                </Grid>
              </>
            )}
            <Grid item xs={12} mb={2}>
              <FormInputDropzone
                control={control}
                id="archivos"
                name="archivos"
                origen="ventanilla"
                multiple
                label="Archivos adjuntos"
                variant="outlined"
                tipoPermitido={'pdf'}
                tamanioMaximoBytes={configAdjunto.tamanioMaximoBytes}
                maxFiles={configAdjunto.cantidad}
                disabled={loadingAdjunto}
                archivosConError={setArchivosConError}
                rules={{
                  required: esRequerido ? 'Este campo es requerido' : false,
                  validate: (value) => {
                    if (esRequerido && (!value?.trim() || value === '[]')) {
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
          </Grid>
        </Grid>
      </Grid>

      <Box
        display={'flex'}
        justifyContent={'right'}
        mt={4}
        flexDirection={sm || xs ? 'column' : 'row'}
        gap={1.5}
      >
        {accionCancelar && (
          <Box order={xs || sm ? 4 : 'inherit'}>
            <Button
              disabled={loading}
              variant="outlined"
              onClick={accionCancelar}
              startIcon={<Icono color="inherit">close</Icono>}
              fullWidth={xs || sm ? true : false}
            >
              Cancelar
            </Button>
          </Box>
        )}
        {accionRecepcionar && !solicitud && (
          <Box order={xs || sm ? 2 : 'inherit'}>
            <Button
              disabled={loading || cantidadAdjuntosError()}
              onClick={() => handleValidacion('recepcionar')}
              variant="contained"
              startIcon={<Icono color="inherit">check</Icono>}
              fullWidth={xs || sm ? true : false}
            >
              Recepcionar
            </Button>
          </Box>
        )}
        {accionRecepcionarDerivar && !solicitud && (
          <Box order={xs || sm ? 1 : 'inherit'}>
            <Button
              disabled={loading || cantidadAdjuntosError()}
              onClick={() => handleValidacion('derivar')}
              variant="outlined"
              startIcon={<Icono color="inherit">send</Icono>}
              fullWidth={xs || sm ? true : false}
            >
              Recepcionar y Derivar
            </Button>
          </Box>
        )}
        {accionSiguiente && solicitud && (
          <Box order={xs || sm ? 3 : 'inherit'}>
            <Button
              disabled={loading}
              onClick={handleSubmit(accionSiguiente)}
              variant="contained"
              startIcon={<Icono color="inherit">arrow_forward</Icono>}
              fullWidth={xs || sm ? true : false}
            >
              Siguiente
            </Button>
          </Box>
        )}
      </Box>
    </Paper>
  )
}
