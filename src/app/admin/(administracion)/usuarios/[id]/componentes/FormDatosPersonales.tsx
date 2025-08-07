'use client'
import { Icono } from '@/components/Icono'
import {
  Box,
  Button,
  Card,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import dayjs from 'dayjs'
import { FormInputDropdown } from '@/components/form'
import { LoadingButton } from '@mui/lab'
import FormVerificarUsuario, {
  TIPO_DOCUMENTO_LABEL,
} from './FormVerificarUsuario'
import { DatosUsuarioCiudadania } from '../../types/datosCiudadaniaTypes'
import { useUsuario } from '@/context/UsuarioProvider'
import { AlertCustom } from '@/components/alerts/AlertCustom'
import { useForm } from 'react-hook-form'
import { useEffect } from 'react'
import { EtiquetaResponsiveGrid } from '@/components/etiquetaContenido/EtiquetaResponsiveGrid'

export type FormModel = {
  idUsuario?: string
  nroDocumento: string
  tipoDocumento: string
  fechaNacimiento: string | null
  genero: string
  nombres: string
  primerApellido: string
  segundoApellido: string

  // Info para controlar el modo edición
  _modoEdicion: boolean
}

type Props = {
  idUsuario?: string
  paraPerfil?: boolean
  onChange?: (id: string) => void
}

export const FormDatosPersonales = ({
  idUsuario,
  onChange,
  paraPerfil,
}: Props) => {
  const {
    editando,
    procesandoAccion,
    copiaDatosPersonales,
    accionCrearUsuario,
    accionModificarUsuario,
    activarEdicion,
    desactivarEdicion,
  } = useUsuario()

  const { control, setValue, formState, watch, reset, handleSubmit } =
    useForm<FormModel>({
      mode: 'onChange',
    })

  const modoEdicionWatch = watch('_modoEdicion')
  const tipoDocumentoWatch = watch('tipoDocumento')
  const nroDocumentoWatch = watch('nroDocumento')
  const fechaNacimientoWatch = watch('fechaNacimiento')
  const nombresWatch = watch('nombres')
  const primerApellidoWatch = watch('primerApellido')
  const segundoApellidoWatch = watch('segundoApellido')
  const generoWatch = watch('genero')

  const generos = [
    { name: 'Femenino', value: 'F' },
    { name: 'Masculino', value: 'M' },
  ]
  const generoOptions = generos.map((x) => ({
    key: x.name,
    label: x.name,
    value: x.value,
  }))

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const getOptionLabel = (value: string) => {
    return generoOptions.find((opt) => opt.value === value)?.label || ''
  }

  const getFechaFormato = (value: string | null) => {
    return value ? dayjs(value, 'YYYY-MM-DD').format('DD/MM/YYYY') : ''
  }

  const handleSubmitGuardar = async (datosPersonales: FormModel) => {
    if (!idUsuario && onChange) {
      const resultado = await accionCrearUsuario(datosPersonales)
      if (resultado.success && resultado.id) {
        onChange(resultado.id)
      }
    }
    if (idUsuario && onChange) {
      const resultado = await accionModificarUsuario(datosPersonales)
      if (resultado.success) {
        onChange(idUsuario)
      }
    }
  }

  const datosUsuarioCiudadania = (datosCiudadania: DatosUsuarioCiudadania) => {
    if (datosCiudadania.nroDocumento) {
      setValue('nroDocumento', datosCiudadania.nroDocumento)
      setValue('tipoDocumento', datosCiudadania.tipoDocumento)
      setValue('fechaNacimiento', datosCiudadania.fechaNacimiento)
      setValue('nombres', datosCiudadania.nombres)
      setValue('primerApellido', datosCiudadania.primerApellido)
      setValue('segundoApellido', datosCiudadania.segundoApellido ?? '')
      setValue('genero', '')
    } else {
      setValue('nroDocumento', '')
      setValue('tipoDocumento', '')
      setValue('fechaNacimiento', '')
      setValue('nombres', '')
      setValue('primerApellido', '')
      setValue('segundoApellido', '')
      setValue('genero', '')
    }
  }

  useEffect(() => {
    reset({ ...copiaDatosPersonales })
    desactivarEdicion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copiaDatosPersonales])

  if (!copiaDatosPersonales) return <></>

  return (
    <form>
      <Card
        sx={{
          borderRadius: xs ? 2 : 0,
          border: `solid 1px ${theme.palette.divider}`,
          p: xs ? 1 : 2,
          bgcolor: theme.palette.background.paper,
        }}
      >
        <Box>
          {modoEdicionWatch && !idUsuario && (
            <>
              <Grid item xs={12}>
                <AlertCustom
                  mensaje={
                    <Typography>
                      Ingresa los datos solicitados y presione guardar.
                      <br />
                      Si el <strong>Nro. documento</strong> tiene complemento
                      entonces añada el mismo precedido por un guión.{' '}
                      <strong>Ej. 6177879-1K</strong>.
                      <br />
                      Los campos marcados con (*) son de llenado obligatorio.
                    </Typography>
                  }
                />
              </Grid>
            </>
          )}

          <Box m={1}>
            <Typography variant="h6">Datos personales</Typography>
          </Box>

          {modoEdicionWatch && !idUsuario && (
            <FormVerificarUsuario enviarDatos={datosUsuarioCiudadania} />
          )}

          <Grid container>
            <EtiquetaResponsiveGrid
              mostrar={!modoEdicionWatch || idUsuario}
              label={'Nro. documento'}
              texto={nroDocumentoWatch || ''}
            />

            <EtiquetaResponsiveGrid
              mostrar={!modoEdicionWatch || idUsuario}
              label={'Tipo de documento'}
              texto={
                tipoDocumentoWatch
                  ? TIPO_DOCUMENTO_LABEL[tipoDocumentoWatch]
                  : ''
              }
            />

            <EtiquetaResponsiveGrid
              mostrar={!modoEdicionWatch || idUsuario}
              label={'Fecha de nacimiento'}
              texto={
                fechaNacimientoWatch
                  ? getFechaFormato(fechaNacimientoWatch)
                  : ''
              }
            />

            <EtiquetaResponsiveGrid
              mostrar={!modoEdicionWatch || idUsuario}
              label={'Nombre(s)'}
              texto={nombresWatch}
              capitalize
            />

            <EtiquetaResponsiveGrid
              mostrar={!modoEdicionWatch || idUsuario}
              label={'Primer Apellido'}
              texto={primerApellidoWatch}
              capitalize
            />

            <EtiquetaResponsiveGrid
              mostrar={!modoEdicionWatch || idUsuario}
              label={'Segundo Apellido'}
              texto={segundoApellidoWatch}
              capitalize
            />

            <EtiquetaResponsiveGrid
              mostrar={!modoEdicionWatch && generoWatch}
              label={'Género'}
              texto={generoWatch ? getOptionLabel(generoWatch) : ''}
            />

            {(nombresWatch || primerApellidoWatch || segundoApellidoWatch) &&
              modoEdicionWatch && (
                <Grid item xs={12} sm={6} md={4} p={1}>
                  <FormInputDropdown
                    id={'genero'}
                    name="genero"
                    control={control}
                    label="Género"
                    placeholder="Elija una opción"
                    variant="standard"
                    disabled={!nroDocumentoWatch || procesandoAccion}
                    options={generoOptions}
                    rules={{ required: 'Este campo es requerido' }}
                  />
                </Grid>
              )}
          </Grid>

          <Box display={'flex'} justifyContent={'right'} p={1}>
            <Box ml={2}>
              {modoEdicionWatch && idUsuario && (
                <Button
                  variant="outlined"
                  disabled={procesandoAccion}
                  onClick={() => {
                    reset({ ...copiaDatosPersonales })
                    desactivarEdicion()
                  }}
                  startIcon={<Icono color="inherit">close</Icono>}
                  sx={{ mr: 1 }}
                >
                  Cancelar
                </Button>
              )}
              {modoEdicionWatch && nroDocumentoWatch && (
                <>
                  <LoadingButton
                    variant="contained"
                    type="button"
                    onClick={handleSubmit(handleSubmitGuardar)}
                    loading={procesandoAccion}
                    loadingPosition="start"
                    disabled={!formState.isValid}
                    startIcon={<Icono color="inherit">save</Icono>}
                  >
                    {procesandoAccion ? 'Guardando...' : 'Guardar'}
                  </LoadingButton>
                </>
              )}
              {!modoEdicionWatch && !paraPerfil && (
                <Button
                  variant="contained"
                  type="button"
                  onClick={() => {
                    setValue('_modoEdicion', true)
                    activarEdicion()
                  }}
                  startIcon={<Icono color="inherit">edit</Icono>}
                  disabled={editando}
                >
                  Editar
                </Button>
              )}
            </Box>
          </Box>
        </Box>
      </Card>
    </form>
  )
}
